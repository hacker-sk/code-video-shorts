# Asset library for code reels

Ready-made Indian characters, places, animals, objects and effects, drawn with code. `hacker-sk/stickman-renderer`
(`pipeline/code_library.py`) inlines every `*.js` here into each new reel page and lists the items in the model prompts.
Reels already made keep their own copy, so changing the library never changes an old video.

Use in scene code: `A.bg(name,opts)`, `A.who(type,x,feetY,scale,opts)`, `A.animal(name,x,y,scale,opts)`,
`A.thing(name,x,y,scale,opts)`, `A.fx(name,opts)`, `A.cam(move,p)`.

To add an item, add one entry to the matching file; it appears in the prompts by itself:

    T('pillow','soft pillow',(o,t)=>{box(-90,-60,180,60,o.color||'#fff',30)});

Origin is the bottom centre (say "(centre)" in the note if not). Draw about 200px tall at scale 1. Use `H.R(i)` for
random numbers, never `Math.random`. No text inside backgrounds. Each file runs on its own, so share things through `lib`.
