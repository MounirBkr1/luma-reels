# luma-reels

Public hosting for reel videos posted to Instagram @luma.ne.world.

- `reels/` — rendered MP4s (served at `https://raw.githubusercontent.com/MounirBkr1/luma-reels/main/reels/<file>`)
- `tools/render.py` — generator. `python3 tools/render.py spec <outdir> <spec.json>` (see `tools/example_spec.json`)
- `posted.json` — log of every published reel, to avoid repeating topics
