import sys, os, math, subprocess, wave
from json import dumps as json_dumps
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import numpy as np
from PIL import Image, ImageDraw, ImageFont, ImageFilter

W, H, FPS = 1080, 1920, 30
HW, HH = W // 2, H // 2
FONT_DIR = "/usr/share/fonts/opentype/inter/"
OUT = sys.argv[2] if len(sys.argv) > 2 else "."
rng = np.random.default_rng(7)


def font(weight, size):
    return ImageFont.truetype(FONT_DIR + f"InterDisplay-{weight}.otf", size)


# ---------- background ----------
yy, xx = np.mgrid[0:HH, 0:HW].astype(np.float32)
grad = np.zeros((HH, HW, 3), np.float32)
t = yy / HH
grad[..., 0] = 6 + 10 * t
grad[..., 1] = 8 + 6 * t
grad[..., 2] = 22 + 18 * (1 - t)

STARS = [(rng.uniform(0, W), rng.uniform(0, H), rng.uniform(0.8, 2.6), rng.uniform(0, 6.28), rng.uniform(0.5, 2.0)) for _ in range(170)]


def orb(cx, cy, r, color, strength):
    d2 = ((xx - cx / 2) ** 2 + (yy - cy / 2) ** 2) / (r / 2) ** 2
    g = np.exp(-d2)[..., None] * strength
    return g * np.array(color, np.float32)[None, None, :]


def background(sec, orbs):
    img = grad.copy()
    for o in orbs:
        img += orb(*o(sec))
    img = np.clip(img, 0, 255).astype(np.uint8)
    im = Image.fromarray(img).resize((W, H), Image.BILINEAR)
    d = ImageDraw.Draw(im)
    for x, y, s, ph, sp in STARS:
        y2 = (y - sec * 6 * sp) % H
        a = 0.45 + 0.55 * (0.5 + 0.5 * math.sin(sec * sp * 2 + ph))
        c = int(255 * a)
        d.ellipse([x - s, y2 - s, x + s, y2 + s], fill=(c, c, min(255, c + 20)))
    return im


# ---------- text ----------
def wrap(text, f, maxw):
    lines = []
    for para in text.split("\n"):
        words, cur = para.split(" "), ""
        for w_ in words:
            test = (cur + " " + w_).strip()
            if f.getlength(test) <= maxw:
                cur = test
            else:
                lines.append(cur)
                cur = w_
        lines.append(cur)
    return lines


def text_layer(blocks, cy):
    """blocks: list of (text, weight, size, color). Returns RGBA full-frame layer centered at cy."""
    layer = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    d = ImageDraw.Draw(layer)
    rendered = []
    total = 0
    for text, weight, size, color in blocks:
        f = font(weight, size)
        lines = wrap(text, f, W - 160)
        lh = int(size * 1.22)
        rendered.append((lines, f, lh, color))
        total += lh * len(lines) + int(size * 0.5)
    y = cy - total // 2
    for lines, f, lh, color in rendered:
        for ln in lines:
            d.text((W / 2, y), ln, font=f, fill=color, anchor="ma")
            y += lh
        y += int(lh * 0.4)
    glow = layer.filter(ImageFilter.GaussianBlur(18))
    ga = np.array(glow).astype(np.float32)
    ga[..., 3] *= 0.9
    ga[..., :3] = [255, 214, 150]
    shadow = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    sh = layer.filter(ImageFilter.GaussianBlur(6))
    sa = np.array(sh)
    sa[..., :3] = 0
    base = Image.alpha_composite(Image.fromarray(ga.astype(np.uint8)), Image.fromarray(sa))
    return Image.alpha_composite(base, layer)


def with_alpha(layer, a):
    if a >= 0.999:
        return layer
    arr = np.array(layer)
    arr[..., 3] = (arr[..., 3].astype(np.float32) * a).astype(np.uint8)
    return Image.fromarray(arr)


WATERMARK = None


def watermark():
    global WATERMARK
    if WATERMARK is None:
        WATERMARK = Image.new("RGBA", (W, H), (0, 0, 0, 0))
        ImageDraw.Draw(WATERMARK).text((W / 2, 1395), "@luma.ne.world", font=font("Medium", 34), fill=(255, 255, 255, 150), anchor="ma")
    return WATERMARK


def fade(sec, start, end, f=0.6):
    if sec < start or sec > end:
        return 0.0
    return max(0.0, min(1.0, (sec - start) / f, (end - sec) / f))


# ---------- audio ----------
def pad_audio(path, dur, chords, bpc=4.0):
    sr = 44100
    n = int(sr * dur)
    tt = np.arange(n) / sr
    out = np.zeros(n, np.float32)
    for i, chord in enumerate(chords * 50):
        s = i * bpc
        if s >= dur:
            break
        a, b = int(s * sr), min(n, int((s + bpc + 2) * sr))
        seg = tt[a:b] - s
        env = np.minimum(1, seg / 1.5) * np.exp(-np.maximum(0, seg - bpc) * 1.2)
        for fq in chord:
            for det in (-0.6, 0.6):
                out[a:b] += 0.05 * env * np.sin(2 * np.pi * (fq + det) * seg)
            out[a:b] += 0.012 * env * np.sin(2 * np.pi * fq * 2 * seg)
    # simple echo for space
    d = int(0.33 * sr)
    for k in range(1, 4):
        out[d * k:] += out[:-d * k] * (0.35 ** k)
    out *= np.minimum(1, tt / 1.5) * np.minimum(1, (dur - tt) / 1.5)
    out = out / (np.abs(out).max() + 1e-6) * 0.45
    pcm = (np.stack([out, out], 1) * 32767).astype(np.int16)
    with wave.open(path, "wb") as w:
        w.setnchannels(2); w.setsampwidth(2); w.setframerate(sr)
        w.writeframes(pcm.tobytes())


A3, C4, E4, F3, A4, G3, B3, D4, G4, C5 = 220, 261.63, 329.63, 174.61, 440, 196, 246.94, 293.66, 392, 523.25
CHORDS = [[A3, C4, E4], [F3, A3, C4, E4], [C4, E4, G4], [G3, B3, D4]]


MUSIC = None  # set by "spec" mode: dict from tools/music.py; None = old pad


def encode(name, dur, frame_fn):
    wav = f"{OUT}/{name}.wav"
    if MUSIC:
        import music
        print("MUSIC:", json_dumps(MUSIC), music.render(wav, dur, MUSIC), flush=True)
    else:
        pad_audio(wav, dur, CHORDS)
    p = subprocess.Popen(["ffmpeg", "-y", "-loglevel", "error", "-f", "rawvideo", "-pix_fmt", "rgb24", "-s", f"{W}x{H}", "-r", str(FPS), "-i", "-",
                          "-i", wav, "-c:v", "libx264", "-preset", "medium", "-crf", "19", "-pix_fmt", "yuv420p", "-profile:v", "high",
                          "-c:a", "aac", "-b:a", "128k", "-shortest", "-movflags", "+faststart", f"{OUT}/{name}.mp4"], stdin=subprocess.PIPE)
    for i in range(int(dur * FPS)):
        im = frame_fn(i / FPS).convert("RGB")
        p.stdin.write(im.tobytes())
    p.stdin.close(); p.wait()


def drifting_orbs(sec):
    return [
        lambda s: (W * 0.5 + 220 * math.sin(s * 0.25), H * 0.32 + 120 * math.cos(s * 0.2), 520, (255, 170, 80), 0.55),
        lambda s: (W * 0.3 + 160 * math.cos(s * 0.18), H * 0.75 + 140 * math.sin(s * 0.22), 600, (60, 120, 255), 0.45),
        lambda s: (W * 0.85 + 120 * math.sin(s * 0.3), H * 0.55, 380, (180, 90, 255), 0.30),
    ]


def scrim(cy, strength=0.5):
    """Soft dark band behind the text so it stays readable on bright backgrounds."""
    y = np.arange(H, dtype=np.float32)
    a = strength * np.exp(-((y - cy) / 430) ** 2)
    arr = np.zeros((H, W, 4), np.uint8)
    arr[..., 3] = (a * 255).astype(np.uint8)[:, None]
    return Image.fromarray(arr)


def shifted(layer, dy):
    if dy == 0:
        return layer
    out = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    out.paste(layer, (0, dy))
    return out


def slideshow(name, segments, dur, bg=None):
    """segments: list of (start, end, blocks, cy). bg: dict {style, palette} from tools/backgrounds.py, or None for the old orbs."""
    layers = [(s, e, text_layer(b, cy)) for s, e, b, cy in segments]
    orbs = drifting_orbs(0)
    anim = None
    if bg:
        import backgrounds
        anim = backgrounds.make(bg.get("style", "nebula"), bg.get("palette"), bg.get("seed"))
    SCRIM = scrim(segments[0][3] if segments else 760)

    def frame(sec):
        if anim:
            im = anim.frame(sec).convert("RGBA")
            im = Image.alpha_composite(im, SCRIM)
        else:
            im = background(sec, orbs).convert("RGBA")
        for s, e, L in layers:
            a = fade(sec, s, e)
            if a > 0:
                rise = 0
                if anim and sec - s < 0.6:  # text eases up into place as it fades in
                    k = 1 - (sec - s) / 0.6
                    rise = int(36 * k * k)
                im = Image.alpha_composite(im, with_alpha(shifted(L, rise), a))
        return Image.alpha_composite(im, watermark())
    encode(name, dur, frame)


GOLD, WHITE, SOFT = (255, 214, 150), (255, 255, 255), (220, 226, 255)

# polite follow/subscribe + like line for voiceover reels (rotated by reel name)
OUTROS = [
    {"say": "If you enjoyed this, please follow for more... and leave a like. It really helps. Thank you!", "screen": "*Follow* for more & *like*"},
    {"say": "Thanks for watching! If this was worth it, a like and a follow would mean a lot.", "screen": "A *like* & *follow* mean a lot"},
    {"say": "If you learned something new, please subscribe and give this video a like. Thank you!", "screen": "*Subscribe* & give it a *like*"},
    {"say": "Enjoyed it? Hit like and follow the channel for more like this. Thank you so much!", "screen": "Hit *like* & *follow*"},
]

if sys.argv[1] == "facts":
    slideshow("reel1_light_facts", [
        (0.0, 3.6, [("3 facts about light", "Bold", 92, WHITE), ("that sound fake", "Bold", 92, GOLD)], 760),
        (3.6, 9.4, [("1", "Bold", 150, GOLD), ("The sunlight on your skin right now left the Sun about 8 minutes ago.", "SemiBold", 70, WHITE)], 760),
        (9.4, 16.0, [("2", "Bold", 150, GOLD), ("Light could circle the Earth about 7.5 times in a single second.", "SemiBold", 70, WHITE)], 760),
        (16.0, 23.4, [("3", "Bold", 150, GOLD), ("Energy made in the Sun's core can take over 10,000 years just to reach its surface.", "SemiBold", 70, WHITE)], 760),
        (23.4, 28.0, [("Which one surprised you most?", "Bold", 80, WHITE), ("Follow for more light", "Medium", 54, GOLD)], 760),
    ], 28.0)

elif sys.argv[1] == "past":
    slideshow("reel2_looking_at_the_past", [
        (0.0, 3.6, [("Every time you look up,", "Bold", 86, WHITE), ("you're looking into the past", "Bold", 86, GOLD)], 760),
        (3.6, 7.6, [("The Moon", "Medium", 60, SOFT), ("1.3 seconds ago", "Bold", 110, GOLD)], 760),
        (7.6, 11.6, [("The Sun", "Medium", 60, SOFT), ("8 minutes ago", "Bold", 110, GOLD)], 760),
        (11.6, 15.6, [("Sirius, the brightest star", "Medium", 60, SOFT), ("8.6 years ago", "Bold", 110, GOLD)], 760),
        (15.6, 20.6, [("The Andromeda Galaxy", "Medium", 60, SOFT), ("2.5 million years ago", "Bold", 104, GOLD), ("before humans existed", "Medium", 52, SOFT)], 760),
        (20.6, 26.0, [("The night sky", "Bold", 90, WHITE), ("is a time machine.", "Bold", 90, GOLD), ("Send this to someone who needs to look up tonight", "Medium", 48, SOFT)], 760),
    ], 26.0)

elif sys.argv[1] == "breathe":
    intro, cycle, n = 4.0, 16.0, 3
    dur = intro + cycle * n + 4.0
    intro_L = text_layer([("Take 60 seconds", "Bold", 92, WHITE), ("and breathe with the light", "Bold", 80, GOLD)], 760)
    outro_L = text_layer([("Feel lighter?", "Bold", 96, WHITE), ("Save this for your next stressful moment", "Medium", 52, SOFT)], 760)
    phases = ["Breathe in", "Hold", "Breathe out", "Hold"]
    phase_L = {p: text_layer([(p, "Bold", 84, WHITE)], 1280) for p in phases}
    num_L = {k: text_layer([(str(k), "Bold", 120, (255, 255, 255))], 640) for k in range(1, 5)}
    base_orbs = [lambda s: (W * 0.3, H * 0.8, 600, (60, 120, 255), 0.35)]

    def frame(sec):
        r = 160
        cur = None
        if intro <= sec < intro + cycle * n:
            c = (sec - intro) % cycle
            ph = int(c // 4)
            within = c % 4
            k = int(within) + 1
            e = 0.5 - 0.5 * math.cos(math.pi * within / 4)
            r = [160 + 260 * e, 420, 420 - 260 * e, 160][ph]
            cur = (phases[ph], k, within)
        orbs = base_orbs + [lambda s, r=r: (W / 2, 660, r * 1.9, (255, 160, 70), 0.55),
                            lambda s, r=r: (W / 2, 660, r * 1.0, (255, 225, 180), 0.5)]
        im = background(sec * 0.5, orbs).convert("RGBA")
        a = fade(sec, 0, intro + 0.3)
        if a > 0:
            im = Image.alpha_composite(im, with_alpha(intro_L, a))
        if cur:
            p, k, within = cur
            fa = min(1.0, within / 0.35) if True else 1
            im = Image.alpha_composite(im, with_alpha(phase_L[p], min(1.0, fade(sec, intro - 0.3, intro + cycle * n, 0.5) * 1.0)))
            im = Image.alpha_composite(im, with_alpha(num_L[k], min(1.0, (within % 1) / 0.25 + 0.2)))
        a = fade(sec, intro + cycle * n, dur + 1)
        if a > 0:
            im = Image.alpha_composite(im, with_alpha(outro_L, a))
        return Image.alpha_composite(im, watermark())
    encode("reel3_breathe_with_the_light", dur, frame)

elif sys.argv[1] == "spec":
    # python3 render.py spec OUTDIR spec.json
    # spec: {"name": "reel_x", "segments": [{"start":0,"end":3.6,"blocks":[["text","Bold",92,"white|gold|soft"]]}], "duration": 28}
    import json
    spec = json.load(open(sys.argv[3]))
    cmap = {"white": WHITE, "gold": GOLD, "soft": SOFT}
    # Music: spec "music" = {"mood","key","prog","bpm","seed"} or {"theme": ...}; default = a fresh
    # track for spec "theme" that differs from every "music" entry in posted.json.
    import music as _music
    _m = spec.get("music") or {}
    if not all(k in _m for k in ("mood", "key", "prog", "bpm", "seed")):
        _root = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
        _m = _music.pick(_m.get("theme") or spec.get("theme"), _music.load_posted(_root))
    MUSIC = _m
    json.dump(_m, open(f"{OUT}/{spec['name']}.music.json", "w"))
    segs = [(s["start"], s["end"], [(t, wt, int(sz), cmap.get(c, WHITE)) for t, wt, sz, c in s["blocks"]], s.get("cy", 760)) for s in spec["segments"]]
    slideshow(spec["name"], segs, float(spec["duration"]), spec.get("background"))

elif sys.argv[1] == "voiceover":
    # python3 render.py voiceover OUTDIR spec.json   (faceless voiceover format, see README "Voiceover reels")
    import json
    import music as _music
    import tts
    spec = json.load(open(sys.argv[3]))
    name = spec["name"]
    _root = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
    _m = spec.get("music") or {}
    if not all(k in _m for k in ("mood", "key", "prog", "bpm", "seed")):
        _m = _music.pick(_m.get("theme") or spec.get("theme"), _music.load_posted(_root))
    json.dump(_m, open(f"{OUT}/{name}.music.json", "w"))
    voice, speed = spec.get("voice", "am_michael"), float(spec.get("speed", 1.05))

    # 1) voice: one clip per line -> exact caption timing
    lines = list(spec["lines"])
    # polite follow/subscribe + like line, always added just before the final loop line (Miir, 2026-12-08)
    _o = spec.get("outro", True)
    if _o:
        if not isinstance(_o, dict):
            _o = OUTROS[sum(map(ord, name)) % len(OUTROS)]
        lines.insert(max(1, len(lines) - 1), dict(_o))
    clips = tts.synth_lines([ln["say"] for ln in lines], voice, speed)
    sr = tts.SR
    t, timing = 0.12, []
    for i, (ln, c) in enumerate(zip(lines, clips)):
        d = len(c) / sr
        timing.append((t, t + d))
        t += d + float(ln.get("pause", 0.32 if i == 0 else 0.14))
    dur = round(timing[-1][1] + float(spec.get("tail", 0.7)), 2)
    vbuf = np.zeros(int(dur * sr) + sr, np.float32)
    for (s, _), c in zip(timing, clips):
        a = int(s * sr)
        vbuf[a:a + len(c)] += c
    vbuf = vbuf[: int(dur * sr)]
    vbuf = vbuf / (np.abs(vbuf).max() + 1e-6) * 0.92
    vwav, mwav = f"{OUT}/{name}.voice.wav", f"{OUT}/{name}.wav"
    tts.write_wav(vwav, vbuf, sr)
    print("MUSIC:", json_dumps(_m), _music.render(mwav, dur, _m), flush=True)
    print(f"VOICE: {voice} speed {speed}, duration {dur}s", flush=True)

    # 2) captions: short punchy on-screen text, *word* = highlighted
    HI = {"gold": GOLD, "white": WHITE, "red": (255, 92, 92), "cyan": (110, 230, 255), "green": (120, 255, 160)}
    hi_col = HI.get(spec.get("highlight", "gold"), GOLD)
    CW, CH = W, 760

    def caption(text, size):
        f = font("Black" if os.path.exists(FONT_DIR + "InterDisplay-Black.otf") else "Bold", size)
        words = [(w.strip("*"), w.startswith("*") or w.endswith("*")) for w in text.split()]
        rows, cur, cw = [], [], 0
        sp = f.getlength(" ")
        for w, h in words:
            wl = f.getlength(w)
            if cur and cw + sp + wl > CW - 140:
                rows.append(cur); cur, cw = [], 0
            cur.append((w, h, wl)); cw += (sp if len(cur) > 1 else 0) + wl
        rows.append(cur)
        lh = int(size * 1.12)
        L = Image.new("RGBA", (CW, CH), (0, 0, 0, 0))
        d = ImageDraw.Draw(L)
        y = CH // 2 - lh * len(rows) // 2
        for r in rows:
            x = CW / 2 - (sum(w[2] for w in r) + sp * (len(r) - 1)) / 2
            for w, h, wl in r:
                d.text((x, y), w, font=f, fill=hi_col if h else WHITE, stroke_width=max(4, size // 14), stroke_fill=(0, 0, 0))
                x += wl + sp
            y += lh
        sh = L.filter(ImageFilter.GaussianBlur(10))
        sa = np.array(sh); sa[..., :3] = 0; sa[..., 3] = (sa[..., 3] * 0.8).astype(np.uint8)
        return Image.alpha_composite(Image.fromarray(sa), L)

    caps = []
    for i, ((s, e), ln) in enumerate(zip(timing, lines)):
        nxt = timing[i + 1][0] if i + 1 < len(timing) else dur
        caps.append((s, nxt, caption(ln.get("screen") or ln["say"], int(ln.get("size", 118 if i == 0 else 96)))))
    CY = int(spec.get("caption_y", 900))

    import backgrounds
    bgs = spec.get("background", {"style": "flow", "palette": "ocean"})
    anim = backgrounds.make(bgs.get("style", "flow"), bgs.get("palette"), bgs.get("seed"))
    SCR = scrim(CY, 0.42)
    # thin progress bar at the top keeps people watching to the end
    def frame(sec):
        im = Image.alpha_composite(anim.frame(sec).convert("RGBA"), SCR)
        for s, e, L in caps:
            if s - 0.05 <= sec < e:
                k = min(1.0, (sec - s + 0.05) / 0.14)
                sc = 0.86 + 0.14 * (1 - (1 - k) ** 3)
                Ls = L if sc >= 0.999 else L.resize((int(CW * sc), int(CH * sc)), Image.BILINEAR)
                im.alpha_composite(with_alpha(Ls, min(1.0, k * 1.6)), (int((W - Ls.width) / 2), int(CY - Ls.height / 2)))
                break
        d = ImageDraw.Draw(im)
        d.rectangle([0, 0, int(W * min(1, sec / dur)), 9], fill=hi_col + (230,))
        return Image.alpha_composite(im, watermark())

    p = subprocess.Popen(["ffmpeg", "-y", "-loglevel", "error", "-f", "rawvideo", "-pix_fmt", "rgb24", "-s", f"{W}x{H}", "-r", str(FPS), "-i", "-",
                          "-i", vwav, "-i", mwav, "-filter_complex",
                          "[1:a]aresample=44100,pan=stereo|c0=c0|c1=c0,asplit=2[v1][v2];"
                          f"[2:a]volume={float(spec.get('music_volume', 0.2))}[m];"
                          "[m][v1]sidechaincompress=threshold=0.04:ratio=5:attack=15:release=350[md];"
                          "[md][v2]amix=inputs=2:normalize=0,loudnorm=I=-14:TP=-1.5:LRA=11,aresample=44100[a]",
                          "-map", "0:v", "-map", "[a]", "-c:v", "libx264", "-preset", "medium", "-crf", "20", "-pix_fmt", "yuv420p",
                          "-profile:v", "high", "-c:a", "aac", "-b:a", "160k", "-shortest", "-movflags", "+faststart", f"{OUT}/{name}.mp4"],
                         stdin=subprocess.PIPE)
    for i in range(int(dur * FPS)):
        p.stdin.write(frame(i / FPS).convert("RGB").tobytes())
    p.stdin.close(); p.wait()
    json.dump({"voice": voice, "speed": speed, "duration": dur, "timing": [[round(a, 2), round(b, 2)] for a, b in timing]},
              open(f"{OUT}/{name}.voice.json", "w"))
    print("DONE", f"{OUT}/{name}.mp4", dur, flush=True)
