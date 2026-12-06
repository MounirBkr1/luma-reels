# luma-reels

Public hosting for reel videos posted to Instagram @luma.ne.world.

- `reels/` — rendered MP4s (served at `https://raw.githubusercontent.com/MounirBkr1/luma-reels/main/reels/<file>`)
- `tools/render.py` — generator. `python3 tools/render.py spec <outdir> <spec.json>` (see `tools/example_spec.json`)
- `posted.json` — log of every published reel, to avoid repeating topics

## Animated backgrounds
Add `"background": {"style": "<style>", "palette": "<palette>"}` to a spec (see `tools/example_spec_animated.json`).
Styles and palettes (`tools/backgrounds.py`):
- `nebula` (violet, teal, fire, gold): drifting glowing gas clouds. Good for any space fact.
- `aurora` (green, pink, cyan): northern lights over mountains. Earth/sky/Sun-storm topics, calm reels too.
- `warp` (blue, gold, violet): stars streaming past. Light speed, distance, travel, missions.
- `galaxy` (classic, violet): rotating spiral galaxy. Galaxies, Milky Way, black holes, scale.
- `planet` (earth, mars, ice): sunrise over a planet from orbit. Earth, Moon, planets, missions, ISS.
- `flow` (dawn, ocean, lavender): silky light ribbons and rising bokeh. Calm/breathing reels.
Text slides up as it fades in, and a soft dark band keeps it readable. A 25 s reel renders in about 70 s.

## Music
Every spec render gets a new procedurally generated track (`tools/music.py`, royalty-free, no downloads).
Set `"theme"` in the spec; the renderer picks a mood for that theme (lofi, upbeat_pluck, acoustic, piano_arp, music_box,
synthwave, cinematic, dreamy_pad, ambient_space, warm_keys), never the same mood as the last 3 reels and never a
mood+key+progression combo already used, reading `"music"` entries in `posted.json`. It prints `MUSIC: {...}` and writes
`reels/<name>.music.json`; copy that object into the reel's posted.json entry as `"music"`.
