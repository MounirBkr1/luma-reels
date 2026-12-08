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

## Voiceover reels (faceless format, since 2026-12-08)
`python3 tools/render.py voiceover reels <spec.json>` makes a 30-45 s reel with an English AI voiceover (Kokoro-82M,
free, offline, Apache-2.0; `tools/tts.py` fetches the weights from npm on first use, ~120 MB, ~1 min), big punchy
captions synced line by line (wrap a word in `*stars*` to highlight it), a progress bar, an animated background and
a fresh soft music track ducked under the voice. Spec:
```json
{"name": "reel_YYYYMMDD_HHMM_slug", "theme": "psychology", "voice": "am_michael", "speed": 1.08,
 "highlight": "gold", "background": {"style": "flow", "palette": "ocean"},
 "lines": [{"say": "exact words spoken", "screen": "SHORT on-screen *text*", "pause": 0.3}, ...]}
```
- One line = one caption. Keep `screen` to 2-6 words; `say` is what the voice reads (punctuation drives intonation:
  `...` = pause, `?` = rising, short sentences = punch). No stage directions inside `say`.
- Line 1 is the hook (0-3 s). The last line should flow back into line 1 so the video loops.
- The renderer always inserts a polite "follow/subscribe + like" line (voice + caption, ~4-5 s, one of `OUTROS` in
  `tools/render.py`, rotated by reel name) just before the last line, so: payoff + comment CTA, then the follow/like
  line, then a short last line (3-8 words) that loops back into the hook. Keep the script itself to ~75-100 words so
  the total stays under 45 s. `"outro": {"say": ..., "screen": ...}` overrides the text; `"outro": false` disables it.
- Themes (music mood): psychology, story, mystery, stoic, tech + the older space/calm/science/money/love/birthday/newyear/trend.
- Voices: am_michael, am_onyx, am_puck, am_fenrir, af_heart, af_bella, af_nicole, bm_george, bm_fable, bf_emma.
- Outputs `<name>.mp4`, `.music.json` (copy to posted.json "music"), `.voice.json`; don't commit the `.wav` files.
- Rendering a 40 s reel takes about 5 minutes on the cloud CPU.
