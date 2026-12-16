# Cartoon engine (2D animated explainer reels, since 2026-12-13)

`python3 tools/cartoon.py specs/<name>.json` -> `reels/<name>.mp4` (+ `.music.json`, `.voice.json`, `.sheet.jpg`).
About 2 minutes for a 45 s reel. Voice = Kokoro TTS (tools/tts.py), music = tools/music.py (new track each reel),
word-by-word subtitles (1-2 words, Montserrat Black, white with black outline, `hot` words in yellow) at y≈1200.
Format and genre inspired by viral "why" cartoon Shorts; **characters, art and scripts are always our own**.

## Spec
See `example_spec.json` + `example.scenes.js` (the "why plane windows are round" sample). One line = one scene:
`{"say": "...", "scene": "<scene fn name>", "hot": ["exact", "words,"], "pause": 0.2, "sfx": [{"at": 0.5, "type": "pop|crack|ding"}]}`.
`hot` words are matched ignoring case/punctuation.
Cover: `"thumb": {"title": "Why these *rocks* move *alone*", "badge": "Death Valley mystery", "scene": "hook", "at": 0.6}`
-> `reels/<name>.thumb.jpg` + shown as the first 0.2 s of the mp4. Title 3-7 words, curiosity-driven, `*stars*` = yellow
words (1-2 of them); badge = 1-3 word pill (optional). The title sits centred on y≈1120 (`"cy"` to move it), so pick a
`scene`/`at` (0..1 of that line) whose main art is in the top half and fully on screen. Without `"thumb"` the hook line is used;
`"thumb": false` = no cover. A whoosh plays on every scene change automatically.
The engine inserts the polite follow/like line (scene `outro`, built in) before the last line.

## Look: a different art direction every reel (Miir 2026-12-16)
`python3 tools/cartoon/newlook.py` prints a `"look"` object (put it in the spec) that differs from the recent reels'
`look` entries in posted.json: art `style` (18 styles: flat-pastel, neon-night, retro-print, chalkboard, blueprint,
comic-pop, storybook, synthwave, papercut, mono-accent, jungle-bright, underwater, candy-3d, desert-sunset, winter-cozy,
space-cartoon, pixel-arcade, ink-sketch), `brief` (how to draw it), `pal` (colours), `ink`/`lw` (outline colour and
thickness, 0 = none), `texture` (none|grain|paper|halftone|scanlines|crt), `grade` (CSS filter on the picture),
`camera` (punch|push|pull|pan|dutch|handheld|pulse|still), `transition` (flash|wipe|iris|blinds|cut|fade|glitch),
`sub` (subtitle style classic|box|color|lower|serif|tilt), `shape` (default body: bean|blob|box|tall|pear|drop|bot), `eyes`
(normal|dots|sleepy). The engine applies ink/outline, grade, texture, camera, transitions, subtitles, shapes and the
outro colours by itself; optional `look.cast` = 1-3 CAST keys for the built-in outro (default: the reel's own cast should be set).
**The scenes must follow `look.brief` and use the palette `PAL.bg1 bg2 a b c d light dark`** (a global) for
backgrounds and props, and each reel invents its OWN new characters in that style (`CAST.x = {body, belly, hat, shape,
eyes, pattern: 'stripes'|'spots', glasses, hair, hatColor}`), not the Luma beans. Log the look in posted.json.

## Scenes file (`specs/<name>.scenes.js`)
```js
Object.assign(SCENES, {
  hook(u, k, d, t) {            // u = s into the line, k = 0..1 progress, d = line length, t = global time
    sky('#4dabf7', '#d0ebff'); clouds(t, 200, 1, 6);
    bean('pip', 540, 1795, 1.25, { t, eyes: 'wide', mouth: 'o', la: 160, ra: 160 });
  },
});
```
Canvas 1080x1920, `ctx` is the 2D context. Keep the subtitle band y≈1100-1300 clear of key art; put characters with
feet at y≈1795 (scale 1.0-1.35) and the main prop/illustration in y≈250-1050. Every scene must move
(use u/k/t): a camera punch-in, a whip-flash between scenes, vignette and watermark are added automatically.

Helpers: `clamp lerp ss(a,b,x) easeOut backOut rnd(seed)` · shapes `circle ell rrect line path(fill, stroke, lw) save(fn)
text(str,x,y,size,color,font='Fredoka',stroke,lw)` · backgrounds `sky(top,bottom) clouds(t,speed,seed,n) cloud(x,y,s)
sunburst(cx,cy,t,c1,c2,n) speedLines(t) ground(y,color) room(wall,floor,floorY)` · props `badge(str,x,y,color,size,rot)
sign(str,x,y,{size,fill,color,rot}) bubble(str,x,y,tailX,tailY,{size,think}) arrow(x1,y1,x2,y2,color) sparkle(x,y,r,t)
heart(x,y,s) ring(x,y,r,k,color) plane(x,y,s,{win:'square'|'round',crack,split,puff,trail,rot}) windowCloseup(...)`.

## Cast (original "Luma beans")
`bean(who, x, feetY, scale, opts)`; `who` = `'cap'` (Captain Bo, blue, pilot cap), `'pip'` (Pip, orange engineer,
hard hat + glasses), `'kid'` (Noor, green kid) or a custom object `{body, belly, hat, glasses, hair, hatColor}` with
hat `pilot|hard|crown|grad|beanie|chef|none`. Opts: `t` (always pass), `eyes normal|wide|happy`, `mouth
smile|grin|o|frown|flat`, `talk` (animated mouth), `brow` (-1..1), `worry`, `la`/`ra` arm angles in degrees
(0 = down, 90 = sideways, 180 = up), `look` (-1..1), `flip`, `tilt`, `hop`, `bounce`, `blink`, `prop: 'pointer'`, `seed`.
Add new cast members to `CAST` in the scenes file (`CAST.chef = {...}`) to keep them reusable.
