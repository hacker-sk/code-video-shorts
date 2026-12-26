#!/usr/bin/env node
// Posts a rendered reel through Zernio to every connected account, scheduled 1 minute ahead.
// One post per account, so a problem on one account never blocks the others.
// Usage: node publish_zernio.mjs <reel-name> <video.mp4>   (post.json is read from the video's folder)
// Env: ZERNIO_API_KEY; optional ZERNIO_DELAY_SECONDS (60), ZERNIO_SKIP (platforms, comma separated), ZERNIO_API_URL
import fs from 'node:fs';
import path from 'node:path';

const [name, file] = process.argv.slice(2);
const KEY = (process.env.ZERNIO_API_KEY || '').trim();
const API = process.env.ZERNIO_API_URL || 'https://zernio.com/api/v1';
if (!name || !file || !fs.existsSync(file)) { console.error('usage: publish_zernio.mjs <reel-name> <video.mp4>'); process.exit(1); }
if (!KEY) { console.error('ZERNIO_API_KEY secret is not set: nothing posted'); process.exit(1); }

const delay = +(process.env.ZERNIO_DELAY_SECONDS || 60);
const pj = path.join(path.dirname(file), 'post.json');
const post = fs.existsSync(pj) ? JSON.parse(fs.readFileSync(pj, 'utf8')) : {};
const title = (post.title || name.replace(/[-_]+/g, ' ')).slice(0, 100);
const text = post.description || title;
const caption = post.instagram || text;
const thumb = +(post.thumbnailOffset ?? 2000) || 0;
// these cannot take a video post
const skip = new Set(['googlebusiness', 'whatsapp', ...(process.env.ZERNIO_SKIP || '').toLowerCase().split(',').map(s => s.trim())]);
const limits = { twitter: 280, bluesky: 300, threads: 500, instagram: 2200, pinterest: 500, snapchat: 160, telegram: 1024 };
const sleep = ms => new Promise(r => setTimeout(r, ms));

async function api(route, body, headers = {}) {
  let last = '';
  for (let i = 1; i <= 3; i++) {
    let wait = 5 * i;
    try {
      const r = await fetch(API + route, {
        method: body ? 'POST' : 'GET',
        headers: { Authorization: `Bearer ${KEY}`, 'Content-Type': 'application/json', ...headers },
        body: body && JSON.stringify(body),
      });
      const t = await r.text();
      let j = {}; try { j = JSON.parse(t); } catch {}
      last = `${r.status} ${t.slice(0, 300)}`;
      if (r.ok) return { status: r.status, j };
      const busy = r.status === 409 && j.code === 'idempotency_conflict';
      if (r.status < 500 && !busy) break;
      wait = Math.min(+r.headers.get('retry-after') || wait, 60);
    } catch (e) { last = e.message; }
    if (i < 3) await sleep(wait * 1000);
  }
  throw new Error(last);
}

function extras(platform) {
  if (platform === 'youtube') return { title, visibility: 'public', categoryId: '24' };
  if (platform === 'instagram') return { thumbOffset: thumb };
  if (platform === 'facebook') return { contentType: 'reel' };
  if (platform === 'snapchat') return { contentType: 'spotlight' };
  return undefined;
}

const { j: list } = await api('/accounts');
const accounts = (list.accounts || []).filter(a => {
  const p = String(a.platform).toLowerCase();
  const ok = a.isActive !== false && a.enabled !== false && !skip.has(p) && !p.endsWith('ads');
  if (!ok) console.log(`skipping ${p} ${a.username || a._id}`);
  return ok;
});
if (!accounts.length) { console.error('no usable account connected in Zernio'); process.exit(1); }

const { j: slot } = await api('/media/presign', { filename: `${name}.mp4`, contentType: 'video/mp4' });
const up = await fetch(slot.uploadUrl, { method: 'PUT', headers: { 'Content-Type': 'video/mp4' }, body: await fs.openAsBlob(file, { type: 'video/mp4' }) });
if (!up.ok) { console.error(`video upload failed: ${up.status} ${(await up.text()).slice(0, 200)}`); process.exit(1); }

let failed = 0;
for (const a of accounts) {
  const platform = String(a.platform).toLowerCase();
  const label = `${platform} ${a.username || a._id}`;
  const content = (platform === 'instagram' ? caption : text).slice(0, limits[platform] || 5000);
  const target = { platform, accountId: a._id, customContent: content };
  const data = extras(platform);
  if (data) target.platformSpecificData = data;
  const body = {
    content,
    mediaItems: [{ type: 'video', url: slot.publicUrl }],
    platforms: [target],
    scheduledFor: new Date(Date.now() + delay * 1000).toISOString(),
  };
  if (platform === 'tiktok') body.tiktokSettings = {
    privacyLevel: 'PUBLIC_TO_EVERYONE', allowComment: true, allowDuet: true, allowStitch: true,
    contentPreviewConfirmed: true, expressConsentGiven: true, videoMadeWithAi: true,
  };
  try {
    const { status } = await api('/posts', body, { 'Idempotency-Key': `${name}-${a._id}`.slice(0, 255) });
    if (status === 207) throw new Error('Zernio reports the publish did not fully succeed (207)');
    console.log(`scheduled on ${label} for ${body.scheduledFor}`);
  } catch (e) { failed++; console.error(`::error::${label} failed: ${e.message}`); }
}
console.log(`${accounts.length - failed} of ${accounts.length} accounts scheduled`);
if (failed) process.exit(1);
