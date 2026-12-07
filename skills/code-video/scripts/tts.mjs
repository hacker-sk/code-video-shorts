#!/usr/bin/env node
// Gemini 3.8 TTS voice-over that is locked to the video's caption timing, using only a few API calls.
// Reads the caption lines (TXT) from the page, speaks them, then writes:
//   voice.wav    one audio track; line i starts exactly where its caption starts
//   timing.json  {"d":[seconds per line],"total":seconds}; render.mjs feeds it to the page as window.__TIMING
// Because the audio decides how long each line lasts, voice and captions/animation can't drift apart.
//
// Few calls: lines are sent to Gemini in batches (about 600 characters / 12 lines per call, so a 32-line reel is
// about 4 calls instead of 32). Each batch comes back as one audio file, which is cut back into lines at the
// pauses between them: the cuts are chosen where the silences are, guided by how long each line's text is.
// If a batch can't be cut reliably (too few pauses, or a line comes out an implausible length) it is redone as
// two smaller calls, down to one line per call, so sync never silently breaks.
// Every cut line is kept in TTS_CACHE_DIR, so a re-render only generates lines that changed.
//
// Voice for this repo: an engaging young male social-media reels narrator (voice "Puck", upbeat style) on every reel.
// Models: gemini-3.8-flash-tts first (same as the working Hindi Shorts pipeline in stickman-renderer), then
// gemini-3.1-flash-tts-preview as the fallback. The 3.8 model takes the voice as voiceConfig.voice and the style in
// speech_metadata; the 3.1 model takes a prebuilt voice name and the style as a sentence in front of the text.
// Language: video.json may hold {"tts":{"language":"hi-IN"}} (or env GEMINI_TTS_LANGUAGE): the style then asks for natural
// Hindi, and the 3.1 request also gets speechConfig.languageCode.
//
// The page is opened over a local web server (like render.mjs does), not file://, so reels that import ES modules
// from node_modules (e.g. Three.js) load too. TXT is read from the page; if it is module-scoped, from the HTML source.
//
// Usage (inside the reel folder): node <skill>/scripts/tts.mjs index.html [voice.wav] [timing.json]
// Needs: GEMINI_API_KEY (Google AI Studio key), playwright in this folder.
// Optional env: GEMINI_API_KEY_2 .. GEMINI_API_KEY_5 (extra keys; keys in the SAME Google project share one quota),
//               GEMINI_TTS_MODEL (tried first; default gemini-3.8-flash-tts), GEMINI_VOICE (default Puck), GEMINI_TTS_STYLE,
//               GEMINI_TTS_LANGUAGE, TTS_BATCH_CHARS (default 600), TTS_BATCH_LINES (default 12), TTS_MIN_PAUSE_MS (default 120),
//               TTS_MIN_INTERVAL (seconds between calls on one key, default 7), TTS_CACHE_DIR
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { createRequire } from 'node:module';

const ROOT = process.cwd();
const KEYS = [process.env.GEMINI_API_KEY, ...[2, 3, 4, 5].map(i => process.env['GEMINI_API_KEY_' + i])]
  .map(k => (k || '').trim()).filter(Boolean);
if (!KEYS.length) { console.error('GEMINI_API_KEY is not set'); process.exit(1); }
// readyAt: earliest time this key may be used again; dead: models for which this key's daily quota is used up
const ks = KEYS.map((key, i) => ({ key, n: i + 1, readyAt: 0, dead: new Set() }));
console.log(`Gemini keys in use: ${ks.length}`);
const MODELS = [...new Set([process.env.GEMINI_TTS_MODEL, 'gemini-3.8-flash-tts', 'gemini-3.1-flash-tts-preview']
  .map(m => (m || '').trim()).filter(Boolean))];
const MODEL = MODELS[0]; // first choice; also part of the per-line cache key
console.log(`Gemini TTS models: ${MODELS.join(' -> ')}`);
const VOICE = process.env.GEMINI_VOICE || 'Puck';
let vcfg = {};
try { vcfg = JSON.parse(fs.readFileSync(path.join(ROOT, 'video.json'), 'utf8')); } catch {}
const LANG = String(process.env.GEMINI_TTS_LANGUAGE || (vcfg.tts && vcfg.tts.language) || '').trim();
const STYLE0 = process.env.GEMINI_TTS_STYLE || 'an engaging young guy narrating a viral social media reel: upbeat, fast-paced, hyped and curious, friendly, with a punchy hook';
const STYLE = STYLE0 + (LANG ? `; speaking natural, conversational Hindi (${LANG}) like an Indian creator, with English words such as Instagram, Reels, Animation, Telegram pronounced the Indian way` : '');
if (LANG) console.log(`TTS language: ${LANG}`);
const BATCH_STYLE = STYLE + '; leave a clear pause of about half a second between paragraphs';
const CACHE = process.env.TTS_CACHE_DIR || '';
const MIN_GAP = Math.max(0, Number(process.env.TTS_MIN_INTERVAL ?? 7)) * 1000;
const MAX_CHARS = Math.max(50, Number(process.env.TTS_BATCH_CHARS || 600));
const MAX_LINES = Math.max(1, Number(process.env.TTS_BATCH_LINES || 12));
const [page = 'index.html', wavOut = 'voice.wav', timingOut = 'timing.json'] = process.argv.slice(2);
const LEAD = 0.5, GAP = 0.3, TAIL = 0.8; // LEAD must match the page's start offset (cs=.5)
let RATE = 24000;                          // replaced by the sample rate Gemini's WAV reports

// 1) caption lines come from the page itself, so voice and captions can't differ.
// The folder is served over local HTTP (same as render.mjs): ES module imports do not work from file://.
const MIME = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.mjs': 'text/javascript', '.css': 'text/css',
  '.png': 'image/png', '.svg': 'image/svg+xml', '.json': 'application/json', '.woff2': 'font/woff2', '.ttf': 'font/ttf',
  '.otf': 'font/otf', '.woff': 'font/woff', '.wasm': 'application/wasm', '.wav': 'audio/wav', '.mp3': 'audio/mpeg', '.ogg': 'audio/ogg',
  '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.webp': 'image/webp', '.gif': 'image/gif', '.mp4': 'video/mp4', '.webm': 'video/webm',
  '.glb': 'model/gltf-binary', '.gltf': 'model/gltf+json', '.txt': 'text/plain; charset=utf-8' };
const server = http.createServer((req, res) => {
  const f = path.join(ROOT, decodeURIComponent(new URL(req.url, 'http://x').pathname));
  if (!f.startsWith(ROOT)) { res.writeHead(403); return res.end(); }
  fs.readFile(f, (e, d) => { if (e) { res.writeHead(404); return res.end(); }
    res.writeHead(200, { 'Content-Type': MIME[path.extname(f)] || 'application/octet-stream' }); res.end(d); });
});
await new Promise(r => server.listen(0, '127.0.0.1', r));
const { chromium } = createRequire(path.join(ROOT, 'package.json'))('playwright');
// same browser flags as render.mjs, so WebGL pages (Three.js) can start on a runner without a GPU
const gpu = process.platform === 'darwin' ? ['--use-angle=metal'] : ['--enable-unsafe-swiftshader'];
const browser = await chromium.launch({ args: [...gpu, '--enable-gpu', '--ignore-gpu-blocklist', '--force-color-profile=srgb', '--hide-scrollbars'] });
const tab = await browser.newPage();
tab.on('pageerror', e => console.error('[page error]', e.message));
tab.on('response', r => { if (r.status() >= 400) console.error('[failed to load]', r.url()); });
await tab.goto(`http://127.0.0.1:${server.address().port}/${page}`);
await tab.waitForFunction(() => window.__ready === true, null, { timeout: 60000 });
let lines = await tab.evaluate(() => (typeof TXT !== 'undefined' ? TXT : window.TXT));
await browser.close(); server.close();
if (!Array.isArray(lines) || !lines.length) {
  // TXT is module-scoped (not reachable from outside the page): read the array literal from the HTML source
  const m = fs.readFileSync(path.resolve(page), 'utf8').match(/\b(?:const|let|var)\s+TXT\s*=\s*(\[[\s\S]*?\])\s*;/);
  if (m) { try { lines = new Function('return ' + m[1])(); } catch (e) { console.error('could not read TXT from the HTML source: ' + e.message); } }
}
if (!Array.isArray(lines) || !lines.length) { console.error('no TXT array of caption lines found in ' + page); process.exit(1); }

// 2) one Gemini TTS call (for one line or a batch).
// Each call goes to the key that is ready soonest, so several keys share the work and each stays under its
// per-minute limit. A key that reports its daily quota is used up is dropped (for that model) for the rest of the run; on a
// per-minute 429 that key rests for the time Google asks (Retry-After / retryDelay) while another key carries on.
// If a model is not usable (unknown model, rejected request, every key out of daily quota) the next model in MODELS is used.
// The speaking style goes in speech_metadata (3.8 model) or as a sentence before the text (3.1 model).
const sleep = ms => new Promise(res => setTimeout(res, ms));

function requestBody(model, text, style) {
  if (model.startsWith('gemini-3.8')) {
    const part = { text };
    if (style) part.speech_metadata = { style };
    return {
      contents: [{ parts: [part] }],
      generationConfig: { responseModalities: ['AUDIO'], speechConfig: { voiceConfig: { voice: VOICE } } }
    };
  }
  // 3.1 (and older 2.5) TTS models: prebuilt voice name, style as a sentence in front of the script
  const s = (style || '').replace(/^(a|an)\s+/i, '');
  const speechConfig = { voiceConfig: { prebuiltVoiceConfig: { voiceName: VOICE } } };
  if (LANG) speechConfig.languageCode = LANG;
  return {
    contents: [{ parts: [{ text: s ? `Say this in a ${s} voice: ${text}` : text }] }],
    generationConfig: { responseModalities: ['AUDIO'], speechConfig }
  };
}

const deadModels = new Set();
async function tts(text, style) {
  let last;
  for (const model of MODELS) {
    if (deadModels.has(model)) continue;
    try { return await ttsWith(model, text, style); }
    catch (e) {
      if (!e.nextModel) throw e;
      last = e; deadModels.add(model);
      console.error(`  model ${model} is not usable (${String(e.message).slice(0, 220)}), switching to the next model`);
    }
  }
  throw last || new Error('Gemini TTS: no usable model');
}

async function ttsWith(model, text, style) {
  const url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`;
  const body = JSON.stringify(requestBody(model, text, style));
  const fail = (msg, nextModel) => Object.assign(new Error(msg), { nextModel });
  const TRIES = 8 * ks.length;
  for (let a = 0; a < TRIES; a++) {
    const live = ks.filter(k => !k.dead.has(model));
    if (!live.length) throw fail(`Gemini TTS (${model}): every key has used up its daily quota`, true);
    const k = live.reduce((x, y) => (y.readyAt < x.readyAt ? y : x));
    const wait = k.readyAt - Date.now();
    if (wait > 0) { if (wait > 5000) console.error(`  all keys busy, waiting ${Math.round(wait / 1000)}s`); await sleep(wait); }
    k.readyAt = Date.now() + MIN_GAP;
    const r = await fetch(url, { method: 'POST', headers: { 'Content-Type': 'application/json', 'x-goog-api-key': k.key }, body });
    if (r.ok) {
      const parts = (await r.json()).candidates?.[0]?.content?.parts || [];
      const b64 = parts.map(p => (p.inlineData || p.inline_data)?.data).find(Boolean);
      if (b64) return Buffer.from(b64, 'base64');
      console.error(`  key ${k.n} (${model}): no audio in response (try ${a + 1}/${TRIES}), retrying`);
      k.readyAt = Date.now() + 5000;
      continue;
    }
    const t = await r.text();
    if (r.status !== 429 && r.status < 500) throw fail(`Gemini TTS ${model} ${r.status} (key ${k.n}): ${t.slice(0, 300)}`, [400, 403, 404].includes(r.status));
    console.error(`  key ${k.n} (${model}): Gemini ${r.status} (try ${a + 1}/${TRIES}): ${t.replace(/\s+/g, ' ').slice(0, 250)}`);
    if (/PerDay|per day|daily/i.test(t)) {
      k.dead.add(model);
      console.error(`  key ${k.n}: daily quota used up for ${model}, ${ks.filter(x => !x.dead.has(model)).length} key(s) left`);
      continue;
    }
    let delay = Math.min(90000, 15000 + a * 5000);
    const ra = Number(r.headers.get('retry-after'));
    const m = t.match(/"retryDelay":\s*"(\d+(?:\.\d+)?)s"/);
    if (ra > 0) delay = ra * 1000 + 1000;
    else if (m) delay = Math.ceil(Number(m[1]) * 1000) + 1000;
    k.readyAt = Date.now() + Math.min(delay, 120000);
  }
  throw fail(`Gemini TTS (${model}) failed after retries`, true);
}

// Gemini 3.8 returns a complete WAV file: pull out the 16-bit mono samples and the sample rate
// (a bare PCM buffer, as the 3.1 and 2.5 models send, is still accepted as 24 kHz)
function pcmOf(buf) {
  let pcm = buf;
  if (buf.length > 44 && buf.toString('ascii', 0, 4) === 'RIFF') {
    let p = 12, found = false;
    while (p + 8 <= buf.length) {
      const id = buf.toString('ascii', p, p + 4), size = buf.readUInt32LE(p + 4);
      if (id === 'fmt ') {
        const ch = buf.readUInt16LE(p + 10), bits = buf.readUInt16LE(p + 22);
        if (ch !== 1 || bits !== 16) throw new Error(`expected 16-bit mono WAV, got ${ch} ch / ${bits} bit`);
        RATE = buf.readUInt32LE(p + 12);
      } else if (id === 'data') { pcm = buf.subarray(p + 8, Math.min(buf.length, p + 8 + size)); found = true; break; }
      p += 8 + size + (size & 1);
    }
    if (!found) throw new Error('WAV from Gemini has no data chunk');
  }
  return new Int16Array(pcm.buffer.slice(pcm.byteOffset, pcm.byteOffset + (pcm.length & ~1)));
}

// cut silence at both ends of a clip (keeps 50 ms) so lines sit tight against their captions
function trim(s) {
  const TH = 500, pad = Math.round(0.05 * RATE);
  let a = 0, b = s.length;
  while (a < b && Math.abs(s[a]) < TH) a++;
  while (b > a && Math.abs(s[b - 1]) < TH) b--;
  if (b <= a) return s;
  return s.slice(Math.max(0, a - pad), Math.min(s.length, b + pad));
}

// Cut one batch's audio back into its lines. Finds the silent gaps (10 ms frames below an adaptive threshold),
// then picks N-1 of them in order: a long gap is preferred, and so is one near where the text length says the
// boundary should be. Returns null if the cut doesn't look trustworthy, so the caller can redo the batch smaller.
function splitBatch(pcm, texts) {
  const N = texts.length;
  if (N === 1) return [pcm];
  const F = Math.round(RATE / 100);
  const nf = Math.floor(pcm.length / F);
  const rms = new Float64Array(nf);
  for (let f = 0; f < nf; f++) { let s = 0; for (let i = f * F; i < (f + 1) * F; i++) s += pcm[i] * pcm[i]; rms[f] = Math.sqrt(s / F); }
  const sorted = Array.from(rms).sort((a, b) => a - b);
  const thr = Math.max(150, sorted[Math.floor(nf * 0.95)] * 0.06);
  const MINSIL = Math.max(2, Math.round(Number(process.env.TTS_MIN_PAUSE_MS ?? 120) / 10));
  let first = 0; while (first < nf && rms[first] < thr) first++;
  let last = nf - 1; while (last > first && rms[last] < thr) last--;
  if (last - first < N) return null;
  const cands = []; // silent gaps strictly inside the speech
  for (let f = first; f <= last;) {
    if (rms[f] < thr) { let g = f; while (g <= last && rms[g] < thr) g++; if (g - f >= MINSIL) cands.push({ c: (f + g) / 2, len: g - f }); f = g; } else f++;
  }
  const K = N - 1, M = cands.length;
  if (M < K) return null;
  const w = texts.map(t => t.replace(/\s/g, '').length || 1), tot = w.reduce((a, b) => a + b, 0);
  const span = last - first, exp = []; let cum = 0;
  for (let k = 0; k < K; k++) { cum += w[k]; exp.push(first + (cum / tot) * span); }
  const cost = (k, j) => 4 * Math.abs(cands[j].c - exp[k]) / span - 3 * Math.min(cands[j].len, 70) / 70;
  const INF = 1e9;
  const dp = Array.from({ length: K }, () => new Float64Array(M).fill(INF));
  const from = Array.from({ length: K }, () => new Int32Array(M).fill(-1));
  for (let j = 0; j < M; j++) dp[0][j] = cost(0, j);
  for (let k = 1; k < K; k++) {
    let best = INF, bi = -1;
    for (let j = 0; j < M; j++) {
      if (j > 0 && dp[k - 1][j - 1] < best) { best = dp[k - 1][j - 1]; bi = j - 1; }
      if (best < INF) { dp[k][j] = best + cost(k, j); from[k][j] = bi; }
    }
  }
  let bj = -1, bv = INF;
  for (let j = 0; j < M; j++) if (dp[K - 1][j] < bv) { bv = dp[K - 1][j]; bj = j; }
  if (bj < 0) return null;
  const pick = new Array(K);
  for (let k = K - 1, j = bj; k >= 0; k--) { pick[k] = j; j = from[k][j]; }
  const cuts = [0, ...pick.map(j => Math.round(cands[j].c * F)), pcm.length];
  const parts = [];
  for (let k = 0; k < N; k++) parts.push(pcm.slice(cuts[k], cuts[k + 1]));
  // sanity: every line's speech length per character must be close to the typical one
  const per = parts.map((p, k) => trim(p).length / w[k]);
  const med = [...per].sort((a, b) => a - b)[N >> 1];
  if (!(med > 0) || per.some(r => r < 0.4 * med || r > 2.5 * med)) return null;
  return parts;
}

function wav(pcm) {
  const h = Buffer.alloc(44);
  h.write('RIFF', 0); h.writeUInt32LE(36 + pcm.length, 4); h.write('WAVEfmt ', 8); h.writeUInt32LE(16, 16);
  h.writeUInt16LE(1, 20); h.writeUInt16LE(1, 22); h.writeUInt32LE(RATE, 24); h.writeUInt32LE(RATE * 2, 28);
  h.writeUInt16LE(2, 32); h.writeUInt16LE(16, 34); h.write('data', 36); h.writeUInt32LE(pcm.length, 40);
  return Buffer.concat([h, pcm]);
}

// per-line cache: same model + voice + style + text -> same clip (older per-line clips from earlier runs still count)
const memo = new Map();
const lineFile = text => path.join(CACHE, crypto.createHash('sha1').update([MODEL, VOICE, STYLE, text].join('\u0000')).digest('hex') + '.wav');
function getLine(text) {
  if (memo.has(text)) return memo.get(text);
  if (CACHE) { const f = lineFile(text); if (fs.existsSync(f)) { const c = pcmOf(fs.readFileSync(f)); memo.set(text, c); return c; } }
  return null;
}
function putLine(text, pcm) {
  memo.set(text, pcm);
  if (CACHE) { fs.mkdirSync(CACHE, { recursive: true }); fs.writeFileSync(lineFile(text), wav(Buffer.from(pcm.buffer, pcm.byteOffset, pcm.byteLength))); }
}

// 3) generate what the cache doesn't have, in batches
const n = lines.length, clips = new Array(n);
const need = [];
for (let i = 0; i < n; i++) { const c = getLine(lines[i]); if (c) clips[i] = c; else need.push(i); }
console.log(`${n - need.length} of ${n} lines from cache, ${need.length} to generate`);

const batches = []; let cur = [], chars = 0;
for (const i of need) {
  if (cur.length && (cur.length >= MAX_LINES || chars + lines[i].length > MAX_CHARS)) { batches.push(cur); cur = []; chars = 0; }
  cur.push(i); chars += lines[i].length;
}
if (cur.length) batches.push(cur);

async function speak(idx) {
  const texts = idx.map(i => lines[i]);
  console.log(`TTS call: ${idx.length} line(s) [${idx.map(i => i + 1).join(',')}]`);
  const pcm = pcmOf(await tts(idx.length === 1 ? texts[0] : texts.join('\n\n'), idx.length === 1 ? STYLE : BATCH_STYLE));
  const parts = splitBatch(pcm, texts);
  if (!parts) {
    console.error(`  could not cut lines [${idx.map(i => i + 1).join(',')}] apart reliably; redoing as two smaller calls`);
    const h = idx.length >> 1;
    await speak(idx.slice(0, h));
    await speak(idx.slice(h));
    return;
  }
  idx.forEach((i, k) => { putLine(lines[i], parts[k]); clips[i] = parts[k]; });
}
for (const b of batches) await speak(b);
for (let i = 0; i < n; i++) clips[i] = trim(clips[i]);

// 4) lay clips on one timeline; each line's slot = clip length + gap, so slots are the caption durations
const leadS = Math.round(LEAD * RATE), gapS = Math.round(GAP * RATE), tailS = Math.round(TAIL * RATE);
const slots = clips.map((c, i) => c.length + (i === n - 1 ? tailS : gapS));
const out = new Int16Array(leadS + slots.reduce((x, y) => x + y, 0));
let pos = leadS;
clips.forEach((c, i) => { out.set(c, pos); pos += slots[i]; });

fs.writeFileSync(wavOut, wav(Buffer.from(out.buffer)));
fs.writeFileSync(timingOut, JSON.stringify({ d: slots.map(s => s / RATE), total: out.length / RATE }));
console.log(`wrote ${wavOut} and ${timingOut} (${(out.length / RATE).toFixed(2)}s, ${n} lines)`);
