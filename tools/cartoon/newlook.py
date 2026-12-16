"""Pick a fresh art direction ("look") for the next cartoon reel, different from the recent ones.

    python3 tools/cartoon/newlook.py [posted.json] [--seed N]

Prints one JSON object to paste into the spec as "look" (the engine reads it, see tools/cartoon/README.md).
Rules (Miir 2026-12-16: every video must look completely different from the previous ones):
- the art style, palette, camera, transition, subtitle style, body shape and texture each differ from the last
  reel's, and the art style is not one of the last 6 reels' styles;
- the whole combination is never one already used.
"look.brief" tells the script writer how to draw the scenes (backgrounds, characters, colours, zoom),
and the reel must invent its own new characters in that style (CAST.<id> in the scenes file).
"""
import json, os, random, sys

STYLES = {  # name: (brief, palette, ink, lw, texture options, eyes, grade options)
    "flat-pastel": ("soft flat pastel shapes, rounded hills and sky, gentle smiles",
                    {"bg1": "#ffd6e8", "bg2": "#d0f4ff", "a": "#ff8fab", "b": "#8bd3c7", "c": "#ffe066", "d": "#b197fc", "light": "#fffaf0", "dark": "#3d2c4e"},
                    "#3d2c4e", 1.0, ["none", "paper"], "normal", ["none"]),
    "neon-night": ("dark night city/space backgrounds, glowing neon outlines and signs, characters lit by colored light",
                   {"bg1": "#0b0f2a", "bg2": "#1b1050", "a": "#ff2e88", "b": "#00e5ff", "c": "#f9f871", "d": "#9b5de5", "light": "#e0fbfc", "dark": "#05050f"},
                   "#05050f", 0.8, ["scanlines", "grain"], "dots", ["saturate(1.25) contrast(1.1)"]),
    "retro-print": ("1960s print poster look: limited 4-colour palette, big simple shapes, halftone shading, sunburst rays",
                    {"bg1": "#f2e3c6", "bg2": "#e9c46a", "a": "#e76f51", "b": "#2a9d8f", "c": "#f4a261", "d": "#264653", "light": "#fdf6e3", "dark": "#264653"},
                    "#264653", 1.2, ["halftone", "paper"], "dots", ["sepia(0.25) saturate(0.9)"]),
    "chalkboard": ("dark green chalkboard backgrounds, white and pastel chalk-like lines, hand-written labels, doodle arrows",
                   {"bg1": "#1f3b2d", "bg2": "#2d5a3f", "a": "#ffadad", "b": "#a0c4ff", "c": "#fdffb6", "d": "#caffbf", "light": "#f8f9fa", "dark": "#10201a"},
                   "#f1f3f5", 0.7, ["grain"], "normal", ["none", "contrast(1.05)"]),
    "blueprint": ("engineering blueprint: blue grid paper, white line drawings, measurement arrows, technical labels",
                  {"bg1": "#0d3b66", "bg2": "#1d5fa0", "a": "#faf0ca", "b": "#7fd1ff", "c": "#ffd166", "d": "#ef476f", "light": "#ffffff", "dark": "#082640"},
                  "#ffffff", 0.75, ["none", "grain"], "dots", ["none"]),
    "comic-pop": ("bold comic book panels, thick black outlines, action bursts (POW!), speed lines, bright primaries",
                  {"bg1": "#ffd60a", "bg2": "#ff595e", "a": "#1982c4", "b": "#8ac926", "c": "#ffca3a", "d": "#ff595e", "light": "#ffffff", "dark": "#111111"},
                  "#111111", 1.45, ["halftone"], "normal", ["saturate(1.2)"]),
    "storybook": ("warm storybook illustration: soft watercolor-like gradients, trees and cottages, cozy lamp light, round friendly characters",
                  {"bg1": "#fde2c1", "bg2": "#b8d8ba", "a": "#d4a373", "b": "#6a994e", "c": "#f6bd60", "d": "#bc4749", "light": "#fefae0", "dark": "#4a3728"},
                  "#4a3728", 0.85, ["paper"], "sleepy", ["sepia(0.15)", "none"]),
    "synthwave": ("80s synthwave: purple-orange sunset gradient, grid floor to the horizon, chrome text, palm silhouettes",
                  {"bg1": "#2b1055", "bg2": "#ff6f61", "a": "#ff2079", "b": "#00f0ff", "c": "#ffd319", "d": "#7c3aed", "light": "#fff1f8", "dark": "#14062b"},
                  "#14062b", 0.9, ["scanlines", "crt"], "dots", ["saturate(1.3)"]),
    "papercut": ("layered paper cut-out: stacked flat layers with drop shadows, torn edges, craft colours",
                 {"bg1": "#f7ede2", "bg2": "#f5cac3", "a": "#84a59d", "b": "#f28482", "c": "#f6bd60", "d": "#5e548e", "light": "#ffffff", "dark": "#3d405b"},
                 "#3d405b", 0, ["paper"], "dots", ["none"]),
    "mono-accent": ("minimal black-and-white scenes with ONE strong accent colour for the key object, lots of empty space",
                    {"bg1": "#f8f9fa", "bg2": "#dee2e6", "a": "#ff3d00", "b": "#212529", "c": "#ff3d00", "d": "#ff3d00", "light": "#ffffff", "dark": "#111111"},
                    "#111111", 1.1, ["none", "grain"], "dots", ["grayscale(0.2)"]),
    "jungle-bright": ("lush tropical jungle/outdoor scenes, big leaves, vivid greens and fruit colours, sunny light",
                      {"bg1": "#80ed99", "bg2": "#38a3a5", "a": "#ff9f1c", "b": "#57cc99", "c": "#ffe66d", "d": "#ef476f", "light": "#f1faee", "dark": "#1b3a2f"},
                      "#1b3a2f", 1.0, ["none"], "normal", ["saturate(1.15)"]),
    "underwater": ("underwater world: blue-teal depth gradient, bubbles rising, light rays, sea creatures as characters",
                   {"bg1": "#03045e", "bg2": "#00b4d8", "a": "#ff9e00", "b": "#90e0ef", "c": "#ffea00", "d": "#ff5d8f", "light": "#caf0f8", "dark": "#021235"},
                   "#021235", 0.9, ["none", "grain"], "normal", ["none"]),
    "candy-3d": ("glossy candy-like shapes with highlights and soft shadows, pink/mint/lilac, playful toy world",
                 {"bg1": "#ffc8dd", "bg2": "#bde0fe", "a": "#ff70a6", "b": "#70d6ff", "c": "#ffd670", "d": "#e9ff70", "light": "#ffffff", "dark": "#5a189a"},
                 "#5a189a", 0.6, ["none"], "normal", ["saturate(1.1) brightness(1.03)"]),
    "desert-sunset": ("warm desert landscapes at sunset: dunes, cacti, big low sun, long shadows, terracotta tones",
                      {"bg1": "#ff9e6d", "bg2": "#ffd29d", "a": "#c8553d", "b": "#588b8b", "c": "#ffd166", "d": "#8c2f39", "light": "#fff4e6", "dark": "#3b1f2b"},
                      "#3b1f2b", 1.0, ["grain", "none"], "sleepy", ["sepia(0.1) saturate(1.1)"]),
    "winter-cozy": ("snowy winter scenes, falling snow, warm windows, scarves and mugs, cool blues with warm orange accents",
                    {"bg1": "#a9def9", "bg2": "#e4f1fe", "a": "#ff8c42", "b": "#4a6fa5", "c": "#ffd23f", "d": "#d7263d", "light": "#ffffff", "dark": "#1d3557"},
                    "#1d3557", 1.0, ["none", "paper"], "normal", ["none"]),
    "space-cartoon": ("outer space: starfield, ringed planets, rockets and astronauts-style characters, purple-blue cosmos",
                      {"bg1": "#10002b", "bg2": "#3c096c", "a": "#ff9e00", "b": "#4cc9f0", "c": "#fee440", "d": "#f15bb5", "light": "#f8f9fa", "dark": "#0b0014"},
                      "#0b0014", 1.0, ["grain", "none"], "normal", ["none"]),
    "pixel-arcade": ("retro arcade: chunky pixel-like blocks, score counters, 8-bit icons, black background with bright primaries",
                     {"bg1": "#000000", "bg2": "#1a1a2e", "a": "#ff004d", "b": "#29adff", "c": "#ffec27", "d": "#00e436", "light": "#fff1e8", "dark": "#000000"},
                     "#000000", 1.2, ["scanlines", "crt"], "dots", ["contrast(1.1)"]),
    "ink-sketch": ("hand-drawn ink sketch on cream paper: loose black lines, cross-hatching, a single watercolor wash colour",
                   {"bg1": "#fbf8ef", "bg2": "#efe6d2", "a": "#e07a5f", "b": "#81b29a", "c": "#f2cc8f", "d": "#3d405b", "light": "#ffffff", "dark": "#1a1a1a"},
                   "#1a1a1a", 0.65, ["paper"], "dots", ["none"]),
}
CAMERAS = ["punch", "push", "pull", "pan", "dutch", "handheld", "pulse", "still"]
TRANSITIONS = ["flash", "wipe", "iris", "blinds", "cut", "fade", "glitch"]
SUBS = ["classic", "box", "color", "lower", "serif", "tilt"]
SHAPES = ["bean", "blob", "box", "tall", "pear", "drop", "bot"]


def recent_looks(posted):
    try:
        P = json.load(open(posted))
    except Exception:
        return []
    return [e["look"] for e in P if isinstance(e, dict) and isinstance(e.get("look"), dict)]


def main():
    args = [a for a in sys.argv[1:] if not a.startswith("--")]
    posted = args[0] if args else os.path.join(os.path.dirname(__file__), "..", "..", "posted.json")
    seed = int(sys.argv[sys.argv.index("--seed") + 1]) if "--seed" in sys.argv else None
    rng = random.Random(seed)
    past = recent_looks(posted); last = past[-1] if past else {}
    used = {json.dumps([l.get(k) for k in ("style", "camera", "transition", "sub", "shape")]) for l in past}
    recent_styles = [l.get("style") for l in past[-6:]]
    # least-used styles first, never one of the last 6
    count = {s: sum(1 for l in past if l.get("style") == s) for s in STYLES}
    styles = sorted((s for s in STYLES if s not in recent_styles), key=lambda s: (count[s], rng.random())) or list(STYLES)
    for _ in range(500):
        st = styles[0] if rng.random() < 0.7 else rng.choice(styles[:4])
        pick = lambda opts, key: rng.choice([o for o in opts if o != last.get(key)] or opts)
        look = {"style": st, "camera": pick(CAMERAS, "camera"), "transition": pick(TRANSITIONS, "transition"),
                "sub": pick(SUBS, "sub"), "shape": pick(SHAPES, "shape")}
        if json.dumps([look[k] for k in ("style", "camera", "transition", "sub", "shape")]) not in used:
            break
    brief, pal, ink, lw, tex, eyes, grade = STYLES[st]
    look.update({"brief": brief, "pal": pal, "ink": ink, "lw": lw,
                 "texture": rng.choice([x for x in tex if x != last.get("texture")] or tex),
                 "eyes": eyes, "grade": rng.choice(grade), "vignette": round(rng.uniform(0.12, 0.35), 2)})
    print(json.dumps(look, ensure_ascii=False))


if __name__ == "__main__":
    main()
