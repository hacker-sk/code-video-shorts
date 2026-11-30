# STATE: ret-aur-patthar

- status: in-progress
- format: reel (vertical, up to 3 min)
- created: 2026-11-30
- last updated: 2026-11-30
- topic / idea: Hindi story reel "रेत और पत्थर" (sand and stone): a friend's slap is written in sand, his rescue is carved in stone. Theme = forgiveness, the topic of the account's best reel so far
- look: Free Rein (flat dusk-desert storybook, canvas)
- size / fps / length: 1080x1920, 30 fps, about 45 s (voice timing replaces the estimate)
- voice: Gemini TTS, Puck (Hindi lines)
- music / effects: automatic (mix.mjs), warm/hopeful mood, low density

## User instructions for this job
- "Analyze insta reels and create one through GitHub which can go viral this time make story based"
- "Analyze through buffer" (use the Buffer analytics of the Instagram channel ekminute.tv)
- Standing rules: commit the finished reel right away without waiting for approval; one reel per commit; _instructions key at the top of video.json

## Checklist
- [x] 1. Plan saved (01_plan.md)
- [x] 2. Caption / voice lines saved (02_lines.md)
- [ ] 3. Scene design saved (03_design.md)
- [ ] 4. Audio plan saved (04_audio.md)
- [ ] 5. Finished files written once into reels/ret-aur-patthar/ in one commit (starts the run)
- [ ] 6. Verified started, marked done

## Decisions made
- Buffer analysis done on 2026-11-30 (details in 01_plan.md); story format with a twist chosen from it
- Hindi captions need a Devanagari font: the reel folder gets a package.json with @fontsource/noto-sans-devanagari (the workflow keeps an existing package.json and runs npm i), loaded by @font-face from node_modules, with system-font fallback

## Next step
Save 03_design.md and 04_audio.md, then write the reel files (index.html, video.json, audio.json, post.json, package.json) in ONE push_files commit.
