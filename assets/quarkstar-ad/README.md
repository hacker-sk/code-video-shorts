# Quark Star Studio ad — sample video / asset folder

Put your own finished samples and assets here. The file NAME says what the asset is, so Claude can pick the right one during final assembly of `reels/quarkstar-ad-instagram-reels-hindi/` (and the later B and C ad variants). Pushing files here does NOT start a render (only `reels/*/index.html|video.json|audio.json` do).

## Folders

- `videos/`: finished sample animations, screen recordings, presenter footage
- `audio/`: voice-over takes, music, sound effects
- `images/`: logo, thumbnails, stills

## Naming rule

`<type>_<style-or-subject>_<short-description>_<seconds>s.<ext>`, lowercase, words joined with `-`.

Types: `sample` (finished animation to sell), `screen` (screen recording), `presenter`, `broll`, `logo`, `vo`, `music`, `sfx`.
Styles: `stickman`, `pixel8bit`, `facts`, `cinematic2d`, `kahani`, `motivation`.

### Examples

- `videos/sample_stickman_chase-in-city_08s.mp4`
- `videos/sample_pixel8bit_hero-jump-forest_06s.mp4`
- `videos/sample_facts_black-hole-explainer_07s.mp4`
- `videos/sample_cinematic2d_sunset-mountains_06s.mp4`
- `videos/sample_kahani_village-boy-story_10s.mp4`
- `videos/screen_telegram-bot_full-order-flow_30s.mp4`
- `videos/broll_phone-instagram-scroll_08s.mp4`
- `videos/presenter_creator-talking_10s.mp4`
- `images/logo_quarkstar_transparent.png`
- `audio/vo_hindi_ad-a-full_45s.mp3`

Tell Claude which files to use (or just say "use everything in assets/quarkstar-ad") and it will read the names.

## Fixed facts for the ad

- Bot: @QuarkStar_animation_bot, https://t.me/QuarkStar_animation_bot
- Packages (up to 60 sec, script + AI voice-over included): Stickman ₹129, 8-bit Pixel Art ₹149, 2D Animation ₹149, Custom Requirement ₹299
- Audience: ordinary Hindi-speaking Instagram users and aspiring creators, not companies
- Never promise views or growth; never imply every length or complexity costs the same
- The in-video Telegram screens in the first version are a code replica of the real bot texts; replace them with the real screen recording (`screen_telegram-bot_*`) when it is added
- Ad B hook: "बिना खुद Animation बनाए अपनी Reels बनवाओ!"; Ad C hook: "₹150 से भी कम में Animated Reel?"
