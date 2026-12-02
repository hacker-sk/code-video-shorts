# The Road to Doomsday - Day 1: Incursion
Timestamp-deterministic Three.js reel (1080x1920, 30 fps). window.render(t) is the only source of animation state.
- Narration lives in the `const TXT=[...]` array of index.html (each line = one voiced clip). Scene start/end follow the measured voice (window.__TIMING). Scene-to-line mapping and nominal choreography lengths are the `SCENES` table.
- Captions are chunked from the measured line timing; titles, flashes and the end card are drawn on a 2D overlay canvas.
- Source is modular (math / narration / models / overlay / main) in the author's local project; scripts/bundle.mjs inlines it into this single index.html.
- Limits: characters are refined procedural stylized models (no licensed rigged GLB); music/SFX come from the repo sound library; Incursion explanation text kept exactly as written (the MCU line allows one OR both universes to be destroyed).
