"""2D animated explainer reels with word-by-word subtitles (format since 2026-12-13).

    python3 tools/cartoon.py <spec.json> [outdir=reels]

Spec (specs/<name>.json) + scenes (specs/<name>.scenes.js, path in "scenes"):
  {"name": "reel_YYYYMMDD_HHMM_slug", "theme": "story", "voice": "am_michael", "speed": 1.12,
   "scenes": "specs/<name>.scenes.js", "hot_color": "#ffe066", "music": {"theme": "calm"} (optional),
   "lines": [{"say": "exact words spoken", "scene": "hook", "hot": ["word"], "pause": 0.2}, ...]}
"thumb": {"title": "WHY 3 A.M. *CLOCKS* LIE", "badge": "SLEEP HACK", "scene": "hook", "at": 0.6} = the cover
(see tools/cartoon/thumb.js); written to <outdir>/<name>.thumb.jpg and also shown as the reel's first 0.2 s
(LEAD_FRAMES frames) so YouTube/Facebook pick it as the thumbnail too. "thumb": false = no cover.
A polite follow/like line (scene "outro", built into the engine) is inserted before the last line
unless "outro": false; "outro": {"say": ...} overrides the words.
Writes <outdir>/<name>.mp4, .music.json, .voice.json and .sheet.jpg (contact sheet to check the scenes).
"""
import json, os, re, subprocess, sys, tempfile, wave
import numpy as np

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
import tts, music  # noqa: E402

FPS, SR = 30, 44100
LEAD_FRAMES = 6  # cover shown for the first 0.2 s


def default_thumb(spec):
    """Cover title when the spec has no "thumb": the hook line, hot words highlighted."""
    hook = spec["lines"][0]; hot = {norm(h) for h in hook.get("hot", [])}
    words = [f"*{w}*" if norm(w) in hot else w for w in hook["say"].replace("...", " ").split()]
    return {"title": " ".join(words[:9]), "scene": hook["scene"]}


def make_thumb(spec, data_json, scenes, out_jpg):
    th = spec.get("thumb")
    th = dict(default_thumb(spec), **(th if isinstance(th, dict) else {}))
    tp = data_json.replace("data.json", "thumb.json"); json.dump(th, open(tp, "w"))
    subprocess.run(["node", os.path.join(HERE, "cartoon", "thumb.js"), data_json, scenes, out_jpg, tp], check=True)
    return th
OUTROS = [  # same wording as tools/render.py OUTROS, rotated by reel name
    "If you enjoyed this, please follow for more... and leave a like. It really helps. Thank you!",
    "Thanks for watching! If this was worth it, a like and a follow would mean a lot.",
    "If you learned something new, please subscribe and give this video a like. Thank you!",
    "Enjoyed it? Hit like and follow the channel for more like this. Thank you so much!",
]
OUTRO_HOT = {"follow", "like", "subscribe", "like.", "follow.", "like!", "subscribe!"}


def syl(w):
    w = re.sub(r"[^a-z]", "", w.lower())
    return max(1, len(re.findall(r"[aeiouy]+", w)) - (1 if w.endswith("e") and len(w) > 3 else 0))


def norm(w):
    return re.sub(r"[^a-z0-9']", "", w.lower())


def chunks_for(line):
    """Estimate word times inside one TTS clip (syllables + punctuation pauses), group into 1-2 word chunks."""
    ws = line["say"].split()
    wt = [(syl(w) + 0.4, 1.6 if re.search(r"(\.\.\.|[.!?])$", w) else 0.7 if re.search(r"[,;:]$", w) else 0) for w in ws]
    sc = line["dur"] / sum(a + b for a, b in wt)
    t, timed = line["start"], []
    for w, (a, b) in zip(ws, wt):
        timed.append((w, t, t + a * sc)); t += (a + b) * sc
    hot = {norm(h) for h in line.get("hot", [])} | ({norm(h) for h in OUTRO_HOT} if line.get("scene") == "outro" else set())
    out, cur = [], []
    for item in timed:
        cur.append(item)
        if len(cur) >= 2 or len(" ".join(x[0] for x in cur)) >= 9 or re.search(r"[.,!?;:]$", item[0]):
            out.append(cur); cur = []
    if cur:
        out.append(cur)
    return [{"text": " ".join(x[0] for x in c).rstrip(",;:").replace("...", "…"), "t0": c[0][1], "t1": c[-1][2],
             "hot": any(norm(x[0]) in hot for x in c)} for c in out]


def read_mono(path):
    w = wave.open(path); sr, ch = w.getframerate(), w.getnchannels()
    a = np.frombuffer(w.readframes(w.getnframes()), np.int16).astype(np.float32).reshape(-1, ch).mean(1) / 32768
    if sr != SR:
        a = np.interp(np.arange(int(len(a) * SR / sr)) * sr / SR, np.arange(len(a)), a).astype(np.float32)
    return a


def sfx_track(data, n):
    rng = np.random.default_rng(7); out = np.zeros(n, np.float32)

    def add(i, y):
        i = max(0, int(i)); k = min(len(y), n - i)
        if k > 0: out[i:i + k] += y[:k]
    for i, l in enumerate(data["lines"]):
        if i:  # soft whoosh on every scene change
            k = int(0.35 * SR); x = np.convolve(rng.standard_normal(k), np.ones(12) / 12, "same")
            add((l["start"] - 0.12) * SR, x * np.sin(np.linspace(0, np.pi, k)) ** 2 * 0.25)
        for e in l.get("sfx", []):  # optional per-line cues: {"at": 0..1 of the line, "type": pop|crack|ding}
            at = (l["start"] + e.get("at", 0) * l["span"]) * SR; tt = np.arange(int(0.5 * SR)) / SR
            if e.get("type") == "crack":
                add(at, rng.standard_normal(len(tt)) * np.exp(-tt * 9) * 0.4)
            elif e.get("type") == "ding":
                add(at, (np.sin(2 * np.pi * 1320 * tt) + 0.5 * np.sin(2 * np.pi * 1980 * tt)) * np.exp(-tt * 7) * 0.18)
            else:
                add(at, np.sin(2 * np.pi * 700 * tt * (1 + 2 * tt)) * np.exp(-tt * 30) * 0.3)
    return out


def main():
    spec_path = sys.argv[1]; outdir = sys.argv[2] if len(sys.argv) > 2 else "reels"
    spec = json.load(open(spec_path)); name = spec["name"]
    root = os.path.dirname(HERE)
    scenes = spec.get("scenes") or os.path.splitext(spec_path)[0] + ".scenes.js"
    lines = [dict(l) for l in spec["lines"]]
    outro = spec.get("outro", True)
    if outro is not False:
        say = outro["say"] if isinstance(outro, dict) else OUTROS[sum(map(ord, name)) % len(OUTROS)]
        lines.insert(len(lines) - 1, {"say": say, "scene": "outro"})
    tmp = tempfile.mkdtemp(prefix="cartoon_")
    # 1. voice
    voice, speed, clips, t = spec.get("voice", "am_michael"), spec.get("speed", 1.12), [], 0.0
    for l in lines:
        a, sr = tts.synth(l["say"], voice, speed)
        l["start"], l["dur"] = t, len(a) / sr
        gap = l.get("pause", 0.2)
        clips += [a, np.zeros(int(gap * sr), np.float32)]; t += l["dur"] + gap
    v = np.concatenate(clips); v = v / (np.abs(v).max() + 1e-6) * 0.9
    tts.write_wav(f"{tmp}/voice.wav", v, tts.SR)
    total = lines[-1]["start"] + lines[-1]["dur"] + 0.8
    for i, l in enumerate(lines):
        l["span"] = (lines[i + 1]["start"] if i + 1 < len(lines) else total) - l["start"]
    chunks = [c for l in lines for c in chunks_for(l)]
    for a, b in zip(chunks, chunks[1:]):
        a["t1"] = min(max(a["t1"], b["t0"] - 0.25), b["t0"])
    look = spec.get("look") or {}
    data = {"lines": lines, "chunks": chunks, "total": total, "look": look,
            "hotColor": spec.get("hot_color") or (look.get("pal") or {}).get("c") or "#ffe066"}
    json.dump(data, open(f"{tmp}/data.json", "w"))
    print(f"VOICE: {voice} {speed}x, {len(lines)} lines, {total:.1f} s", flush=True)
    print("LOOK:", json.dumps(look), flush=True)
    # 2. picture (+ contact sheet of mid-line stills)
    node = ["node", os.path.join(HERE, "cartoon", "render.js"), f"{tmp}/data.json", scenes]
    mids = ",".join(f"{l['start'] + l['span'] * 0.6:.2f}" for l in lines)
    subprocess.run(node + [f"{tmp}/stills", mids], check=True)
    from PIL import Image
    fs = sorted(os.listdir(f"{tmp}/stills")); cols = 6; rows = (len(fs) + cols - 1) // cols
    sheet = Image.new("RGB", (270 * cols, 480 * rows))
    for i, f in enumerate(fs):
        sheet.paste(Image.open(f"{tmp}/stills/{f}").resize((270, 480)), ((i % cols) * 270, (i // cols) * 480))
    os.makedirs(outdir, exist_ok=True); sheet.save(f"{outdir}/{name}.sheet.jpg", quality=85)
    lead = 0
    if spec.get("thumb", True) is not False:
        th = make_thumb(spec, f"{tmp}/data.json", scenes, f"{outdir}/{name}.thumb.jpg")
        print("THUMB:", json.dumps(th), f"{outdir}/{name}.thumb.jpg", flush=True)
        lead = LEAD_FRAMES
    subprocess.run(node + [f"{tmp}/video.mp4"], check=True, env=dict(os.environ, LEAD_JPG=f"{outdir}/{name}.thumb.jpg", LEAD_FRAMES=str(lead)))
    # 3. music (new track every reel) + sfx, music ~-15 dB under the voice
    posted = music.load_posted(root)
    m = spec["music"] if isinstance(spec.get("music"), dict) and "mood" in spec["music"] else \
        music.pick((spec.get("music") or {}).get("theme") or spec.get("theme"), posted)
    print("MUSIC:", json.dumps(m), music.render(f"{tmp}/music.wav", total, m), flush=True)
    n, pad = int(total * SR), int(lead / FPS * SR)
    vv = read_mono(f"{tmp}/voice.wav"); vv = np.pad(vv, (0, max(0, n - len(vv))))[:n]
    mm = read_mono(f"{tmp}/music.wav"); mm = np.pad(mm, (0, max(0, n - len(mm))))[:n]
    rms = lambda a: np.sqrt(np.mean(a[np.abs(a) > 0.01] ** 2)) + 1e-9
    mm *= rms(vv) * spec.get("music_level", 0.17) / rms(mm)
    fade = np.minimum(1, np.arange(n) / (0.5 * SR)) * np.minimum(1, (n - np.arange(n)) / (1.0 * SR))
    mix = vv + mm * fade + sfx_track(data, n) * 0.6
    mix = mix / np.abs(mix).max() * 0.95
    mix = np.concatenate([np.zeros(pad, np.float32), mix])  # silence under the cover frames
    with wave.open(f"{tmp}/mix.wav", "wb") as w:
        w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR)
        w.writeframes((np.repeat(mix[:, None], 2, 1) * 32767).astype(np.int16).tobytes())
    subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", f"{tmp}/video.mp4", "-i", f"{tmp}/mix.wav", "-c:v", "copy",
                    "-c:a", "aac", "-b:a", "160k", "-shortest", "-movflags", "+faststart", f"{outdir}/{name}.mp4"], check=True)
    json.dump(m, open(f"{outdir}/{name}.music.json", "w"))
    json.dump([{"say": l["say"], "scene": l["scene"], "start": round(l["start"], 2), "dur": round(l["dur"], 2)} for l in lines],
              open(f"{outdir}/{name}.voice.json", "w"), indent=1)
    print(f"DONE {outdir}/{name}.mp4 ({total:.1f} s), sheet {outdir}/{name}.sheet.jpg")


if __name__ == "__main__":
    main()
