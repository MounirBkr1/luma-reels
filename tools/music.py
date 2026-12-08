"""Procedural background music: a new, royalty-free track for every reel.

Each track is built from a mood (instruments + rhythm), a key, a chord
progression, a tempo and a random seed (melody, voicings, fills), so no two
reels share the same music. Pure numpy, no downloads, no licences.

    pick(theme, posted)      -> dict  choose a music spec not used before
    render(path, dur, spec)  -> str   write a stereo 44.1 kHz WAV, return its id
"""
import json, os, wave
import numpy as np

SR = 44100
NOTE = {n: i for i, n in enumerate(["C", "C#", "D", "D#", "E", "F", "F#", "G", "G#", "A", "A#", "B"])}
MAJOR, MINOR = [0, 2, 4, 5, 7, 9, 11], [0, 2, 3, 5, 7, 8, 10]

# progressions as scale degrees (0 = I/i)
PROGS = {
    "major": {"pop": [0, 4, 5, 3], "axis": [5, 3, 0, 4], "doo": [0, 5, 3, 4], "lift": [3, 0, 4, 5],
              "float": [0, 3, 0, 4], "dream": [0, 2, 3, 3], "climb": [3, 4, 5, 4]},
    "minor": {"epic": [0, 5, 2, 6], "drift": [0, 3, 5, 4], "noir": [0, 6, 5, 6], "night": [0, 5, 3, 4],
              "pulse": [0, 2, 6, 5], "deep": [0, 3, 0, 6]},
}

# mood: scale, tempo range, layers
MOODS = {
    "dreamy_pad":    dict(scale="major", bpm=(60, 72),  layers=["pad", "bells_sparse"]),
    "ambient_space": dict(scale="minor", bpm=(56, 68),  layers=["drone", "pad", "shimmer"]),
    "piano_arp":     dict(scale="major", bpm=(70, 88),  layers=["piano_arp", "pad_soft", "bass_soft"]),
    "music_box":     dict(scale="major", bpm=(72, 92),  layers=["musicbox", "pad_soft"]),
    "lofi":          dict(scale="minor", bpm=(72, 86),  layers=["epiano", "bass", "lofi_drums", "vinyl"]),
    "upbeat_pluck":  dict(scale="major", bpm=(102, 118), layers=["pluck_arp", "bass", "four_floor", "pad_soft"]),
    "cinematic":     dict(scale="minor", bpm=(64, 80),  layers=["pad", "strings_pulse", "toms", "bass_soft"]),
    "acoustic":      dict(scale="major", bpm=(84, 100), layers=["guitar_strum", "bass_soft", "shaker"]),
    "synthwave":     dict(scale="minor", bpm=(88, 104), layers=["saw_arp", "pad", "bass", "retro_drums"]),
    "warm_keys":     dict(scale="major", bpm=(66, 80),  layers=["epiano", "pad_soft", "bells_sparse"]),
}

THEME_MOODS = {
    "space":    ["ambient_space", "dreamy_pad", "cinematic", "synthwave"],
    "calm":     ["dreamy_pad", "piano_arp", "music_box", "ambient_space", "warm_keys"],
    "love":     ["piano_arp", "acoustic", "music_box", "warm_keys", "lofi"],
    "birthday": ["upbeat_pluck", "music_box", "acoustic"],
    "newyear":  ["upbeat_pluck", "synthwave", "cinematic"],
    "science":  ["lofi", "synthwave", "piano_arp", "ambient_space", "upbeat_pluck"],
    "money":    ["lofi", "upbeat_pluck", "cinematic", "warm_keys"],
    "psychology": ["lofi", "piano_arp", "warm_keys", "dreamy_pad"],
    "story":    ["cinematic", "ambient_space", "lofi", "piano_arp"],
    "mystery":  ["cinematic", "ambient_space", "synthwave", "dreamy_pad"],
    "stoic":    ["cinematic", "piano_arp", "dreamy_pad", "ambient_space"],
    "tech":     ["synthwave", "upbeat_pluck", "lofi", "piano_arp"],
    "trend":    ["lofi", "upbeat_pluck", "synthwave", "acoustic", "piano_arp", "warm_keys"],
}


# ---------------------------------------------------------------- choose
def _used(posted):
    out = []
    for e in posted:
        m = e.get("music")
        if isinstance(m, dict):
            out.append(m)
    return out


def pick(theme=None, posted=None, rng=None):
    """Pick a music spec that differs from every past reel: never the same
    mood as the last 3 reels, never a mood+key+progression combo used before,
    and always a fresh seed (so the melody is new)."""
    rng = rng or np.random.default_rng()
    used = _used(posted or [])
    recent = {m.get("mood") for m in used[-3:]}
    combos = {(m.get("mood"), m.get("key"), m.get("prog")) for m in used}
    seeds = {m.get("seed") for m in used}
    moods = [m for m in THEME_MOODS.get(theme or "trend", THEME_MOODS["trend"]) if m not in recent]
    if not moods:
        moods = [m for m in MOODS if m not in recent] or list(MOODS)
    # prefer moods used least overall
    count = {m: sum(1 for u in used if u.get("mood") == m) for m in moods}
    low = min(count.values())
    mood = str(rng.choice([m for m in moods if count[m] == low]))
    cfg = MOODS[mood]
    for _ in range(500):
        key = str(rng.choice(list(NOTE)))
        prog = str(rng.choice(list(PROGS[cfg["scale"]])))
        if (mood, key, prog) not in combos:
            break
    seed = int(rng.integers(1, 2**31 - 1))
    while seed in seeds:
        seed += 1
    bpm = int(rng.integers(cfg["bpm"][0], cfg["bpm"][1] + 1))
    return {"mood": mood, "key": key, "prog": prog, "bpm": bpm, "seed": seed}


def music_id(m):
    return f'{m["mood"]}-{m["key"]}-{m["prog"]}-{m["bpm"]}bpm-s{m["seed"]}'


def load_posted(repo_root):
    p = os.path.join(repo_root, "posted.json")
    try:
        return json.load(open(p))
    except Exception:
        return []


# ---------------------------------------------------------------- synthesis
def hz(midi):
    return 440.0 * 2 ** ((midi - 69) / 12)


def adsr(n, a, d, s, r, hold):
    t = np.arange(n) / SR
    env = np.where(t < a, t / max(a, 1e-4), 1.0)
    env = np.where((t >= a) & (t < a + d), 1 - (1 - s) * (t - a) / max(d, 1e-4), env)
    env = np.where((t >= a + d) & (t < hold), s, env)
    env = np.where(t >= hold, s * np.exp(-(t - hold) / max(r, 1e-4) * 3), env)
    return env.astype(np.float32)


def osc(f, n, kind="sine", rng=None, harm=10):
    t = np.arange(n) / SR
    if kind == "sine":
        return np.sin(2 * np.pi * f * t)
    if kind == "saw":
        k = np.arange(1, harm + 1)[:, None]
        k = k[(k[:, 0] * f) < 9000]
        return (np.sin(2 * np.pi * f * k * t) / k).sum(0) * 0.6
    if kind == "square":
        k = np.arange(1, harm * 2, 2)[:, None]
        k = k[(k[:, 0] * f) < 9000]
        return (np.sin(2 * np.pi * f * k * t) / k).sum(0) * 0.8
    if kind == "tri":
        k = np.arange(1, 9, 2)[:, None]
        return (np.sin(2 * np.pi * f * k * t) * ((-1) ** ((k - 1) // 2)) / k ** 2).sum(0)
    raise ValueError(kind)


def tone(buf, start, f, length, kind, amp, env, pan=0.0):
    a = int(start * SR)
    if a >= buf.shape[1]:
        return
    n = min(int(length * SR), buf.shape[1] - a)
    if n <= 0:
        return
    t = np.arange(n) / SR
    if kind == "epiano":
        mod = np.sin(2 * np.pi * f * 2 * t) * 1.8 * np.exp(-t * 3)
        w = np.sin(2 * np.pi * f * t + mod) * 0.8 + np.sin(2 * np.pi * f * 2 * t) * 0.15 * np.exp(-t * 2)
    elif kind == "bell":
        mod = np.sin(2 * np.pi * f * 3.5 * t) * 2.5 * np.exp(-t * 1.5)
        w = np.sin(2 * np.pi * f * t + mod)
    elif kind == "musicbox":
        w = np.sin(2 * np.pi * f * t) + 0.35 * np.sin(2 * np.pi * f * 4.0 * t) * np.exp(-t * 6) + 0.2 * np.sin(2 * np.pi * f * 3 * t) * np.exp(-t * 3)
    elif kind == "pluck":
        k = np.arange(1, 9)[:, None]
        w = (np.sin(2 * np.pi * f * k * t) / k * np.exp(-t * k * 3.0)).sum(0)
    elif kind == "piano":
        k = np.arange(1, 7)[:, None]
        w = (np.sin(2 * np.pi * f * k * 1.0005 ** k * t) / k ** 1.4 * np.exp(-t * (0.8 + k * 0.9))).sum(0)
    elif kind == "pad":
        w = sum(osc(f * (1 + d), n, "saw", harm=6) for d in (-0.004, 0.0, 0.0045)) / 3
    elif kind == "strings":
        w = sum(osc(f * (1 + d), n, "saw", harm=8) for d in (-0.003, 0.003)) / 2 * (1 + 0.15 * np.sin(2 * np.pi * 5 * t))
    else:
        w = osc(f, n, kind)
    w = (w * env[:n] * amp).astype(np.float32)
    l, r = np.sqrt(0.5 * (1 - pan)), np.sqrt(0.5 * (1 + pan))
    buf[0, a:a + n] += w * l
    buf[1, a:a + n] += w * r


def lowpass(x, cutoff):
    # one-pole via FFT magnitude shaping (fast, zero-phase)
    X = np.fft.rfft(x, axis=-1)
    f = np.fft.rfftfreq(x.shape[-1], 1 / SR)
    X *= 1 / np.sqrt(1 + (f / cutoff) ** 4)
    return np.fft.irfft(X, n=x.shape[-1], axis=-1).astype(np.float32)


def noise_hit(buf, start, length, amp, cutoff_lo, cutoff_hi, decay, rng, pan=0.0, pitch=None):
    a = int(start * SR)
    n = min(int(length * SR), buf.shape[1] - a)
    if n <= 0:
        return
    t = np.arange(n) / SR
    if pitch:  # kick / tom: pitch sweep sine
        f = pitch[1] + (pitch[0] - pitch[1]) * np.exp(-t * pitch[2])
        w = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * decay)
    else:
        w = rng.standard_normal(n).astype(np.float32)
        Wf = np.fft.rfft(w)
        fr = np.fft.rfftfreq(n, 1 / SR)
        Wf[(fr < cutoff_lo) | (fr > cutoff_hi)] *= 0.05
        w = np.fft.irfft(Wf, n=n) * np.exp(-t * decay)
    w = (w * amp).astype(np.float32)
    buf[0, a:a + n] += w * np.sqrt(0.5 * (1 - pan))
    buf[1, a:a + n] += w * np.sqrt(0.5 * (1 + pan))


def reverb(x, rng, seconds=2.4, mix=0.3):
    n = int(seconds * SR)
    t = np.arange(n) / SR
    out = np.empty_like(x)
    for ch in range(2):
        ir = rng.standard_normal(n).astype(np.float32) * np.exp(-t * 6.9 / seconds)
        ir = lowpass(ir[None, :], 5000)[0]
        ir[: int(0.02 * SR)] *= np.linspace(0, 1, int(0.02 * SR))
        ir /= np.sqrt((ir ** 2).sum()) + 1e-9
        L = x.shape[1] + n
        y = np.fft.irfft(np.fft.rfft(x[ch], L) * np.fft.rfft(ir, L), L)[: x.shape[1]]
        out[ch] = (1 - mix) * x[ch] + mix * y * 0.9
    return out


def render(path, dur, m):
    cfg = MOODS[m["mood"]]
    rng = np.random.default_rng(m["seed"])
    scale = MAJOR if cfg["scale"] == "major" else MINOR
    root = 48 + NOTE[m["key"]]  # C3..B3
    if root > 54:
        root -= 12
    prog = PROGS[cfg["scale"]][m["prog"]]
    beat = 60.0 / m["bpm"]
    bar = beat * 4
    swing = rng.uniform(0.0, 0.12) if m["mood"] in ("lofi", "acoustic") else 0.0
    n = int(SR * (dur + 3))
    buf = np.zeros((2, n), np.float32)

    def deg(d, octave=0):
        return root + 12 * octave + scale[d % 7] + 12 * (d // 7)

    def chord(d, octave=0, size=3):
        notes = [deg(d + 2 * i, octave) for i in range(size)]
        if rng.random() < 0.5:  # random inversion
            notes = notes[1:] + [notes[0] + 12]
        return notes

    bars_per_chord = 1 if m["bpm"] >= 80 else 1
    if m["bpm"] < 66:
        bars_per_chord = 2
    nbars = int(dur / bar) + 2
    # one fixed seeded motif reused with variation (melodic hook)
    penta = [0, 1, 2, 4, 5] if cfg["scale"] == "major" else [0, 2, 3, 4, 6]
    motif = [int(rng.choice(penta)) for _ in range(8)]
    rhythms = [[0, 1, 1.5, 2, 3], [0, 0.5, 1, 2, 2.5, 3], [0, 1.5, 2, 3.5], [0, 0.75, 1.5, 2, 3]]
    rhythm = rhythms[int(rng.integers(len(rhythms)))]
    arps = [[0, 1, 2, 1], [0, 2, 1, 2], [0, 1, 2, 3], [2, 1, 0, 1], [0, 2, 3, 2]]
    arp_pat = arps[int(rng.integers(len(arps)))]

    for b in range(nbars):
        t0 = b * bar
        if t0 > dur:
            break
        d = prog[(b // bars_per_chord) % len(prog)]
        ch = chord(d, 0)
        span = bar * bars_per_chord if b % bars_per_chord == 0 else 0
        first = b % bars_per_chord == 0
        for layer in cfg["layers"]:
            if layer in ("pad", "pad_soft") and first:
                amp = 0.07 if layer == "pad" else 0.04
                for i, nt in enumerate(ch):
                    tone(buf, t0, hz(nt + 12), span + 1.5, "pad", amp, adsr(int((span + 1.5) * SR), 1.2, 0.5, 0.8, 1.2, span), pan=(i - 1) * 0.5)
            elif layer == "drone" and first:
                tone(buf, t0, hz(deg(0, -1)), span + 2, "sine", 0.10, adsr(int((span + 2) * SR), 2, 0.1, 1, 1.5, span))
                tone(buf, t0, hz(deg(4, -1)), span + 2, "sine", 0.05, adsr(int((span + 2) * SR), 2, 0.1, 1, 1.5, span))
            elif layer == "shimmer":
                for k in range(int(rng.integers(1, 4))):
                    st = t0 + rng.uniform(0, bar)
                    nt = deg(int(rng.choice(penta)) + 14)
                    tone(buf, st, hz(nt), 3.5, "bell", 0.035, adsr(int(3.5 * SR), 0.01, 0.3, 0.3, 2.5, 0.4), pan=rng.uniform(-0.8, 0.8))
            elif layer == "bells_sparse":
                for i, r in enumerate(rhythm[:3] if rng.random() < 0.6 else rhythm[:1]):
                    nt = deg(motif[(b * 3 + i) % 8] + 7 + (1 if rng.random() < 0.15 else 0))
                    tone(buf, t0 + r * beat, hz(nt), 2.5, "bell", 0.05, adsr(int(2.5 * SR), 0.005, 0.2, 0.3, 2, 0.3), pan=rng.uniform(-0.5, 0.5))
            elif layer == "musicbox":
                for i, r in enumerate(rhythm):
                    nt = deg(motif[(b * len(rhythm) + i) % 8] + 14)
                    tone(buf, t0 + r * beat, hz(nt), 1.6, "musicbox", 0.07, adsr(int(1.6 * SR), 0.003, 0.15, 0.25, 1.2, 0.2), pan=0.2)
            elif layer in ("piano_arp", "pluck_arp", "saw_arp"):
                steps = 8 if layer == "piano_arp" else 16
                ext = ch + [ch[0] + 12]
                kind, amp, ln = {"piano_arp": ("piano", 0.11, 1.8), "pluck_arp": ("pluck", 0.09, 0.5), "saw_arp": ("saw", 0.035, 0.22)}[layer]
                octv = 12 if layer != "piano_arp" else 12
                for s in range(steps):
                    nt = ext[arp_pat[s % len(arp_pat)] % len(ext)] + octv + (12 if (s // 4) % 2 and layer == "saw_arp" else 0)
                    st = t0 + s * bar / steps
                    tone(buf, st, hz(nt), ln, kind, amp, adsr(int(ln * SR), 0.004, 0.1, 0.4, ln * 0.6, ln * 0.3), pan=0.3 * np.sin(s))
            elif layer == "epiano":
                hits = [0, 1.5, 2.5] if rng.random() < 0.5 else [0, 2]
                for h in hits:
                    for nt in ch + [deg(d + 6, 0)]:
                        tone(buf, t0 + h * beat + swing * beat, hz(nt + 12), 2.0, "epiano", 0.05, adsr(int(2 * SR), 0.005, 0.4, 0.4, 0.8, 1.2))
            elif layer == "strings_pulse":
                for s in range(8):
                    for nt in ch:
                        tone(buf, t0 + s * beat / 2, hz(nt + 12), beat / 2, "strings", 0.03, adsr(int(beat / 2 * SR), 0.02, 0.1, 0.7, 0.1, beat / 2.5))
            elif layer == "guitar_strum":
                pat = [0, 1, 1.5, 2.5, 3] if rng.random() < 0.7 else [0, 1, 2, 2.5, 3, 3.5]
                for h in pat:
                    down = (h % 1) == 0
                    notes = ch + [ch[0] + 12, ch[1] + 12]
                    for j, nt in enumerate(notes if down else notes[::-1]):
                        st = t0 + (h + (swing if not down else 0)) * beat + j * 0.012
                        tone(buf, st, hz(nt), 1.2, "pluck", 0.05 if down else 0.03, adsr(int(1.2 * SR), 0.002, 0.2, 0.5, 0.6, 0.5), pan=-0.2 + j * 0.08)
            elif layer in ("bass", "bass_soft"):
                amp = 0.16 if layer == "bass" else 0.10
                pat = [0, 2] if layer == "bass_soft" else ([0, 1.5, 2, 3.5] if rng.random() < 0.5 else [0, 0.5, 2, 2.5, 3])
                for h in pat:
                    tone(buf, t0 + h * beat, hz(deg(d, -1)), beat * 1.2, "tri", amp, adsr(int(beat * 1.2 * SR), 0.01, 0.2, 0.6, 0.2, beat * 0.8))
            elif layer == "lofi_drums":
                for h in (0, 2.5):
                    noise_hit(buf, t0 + h * beat, 0.4, 0.35, 0, 0, 9, rng, pitch=(110, 45, 30))
                for h in (1, 3):
                    noise_hit(buf, t0 + (h + swing) * beat, 0.25, 0.10, 800, 5000, 18, rng)
                for s in range(8):
                    noise_hit(buf, t0 + (s / 2 + (swing if s % 2 else 0)) * beat, 0.05, 0.025 + 0.01 * (s % 2 == 0), 6000, 14000, 60, rng, pan=0.3)
            elif layer == "four_floor":
                for h in range(4):
                    noise_hit(buf, t0 + h * beat, 0.35, 0.4, 0, 0, 10, rng, pitch=(140, 50, 40))
                    noise_hit(buf, t0 + (h + 0.5) * beat, 0.08, 0.04, 7000, 15000, 40, rng, pan=0.25)
                noise_hit(buf, t0 + 1 * beat, 0.2, 0.09, 1000, 7000, 20, rng)
                noise_hit(buf, t0 + 3 * beat, 0.2, 0.09, 1000, 7000, 20, rng)
            elif layer == "retro_drums":
                for h in (0, 2):
                    noise_hit(buf, t0 + h * beat, 0.4, 0.4, 0, 0, 8, rng, pitch=(120, 48, 35))
                for h in (1, 3):
                    noise_hit(buf, t0 + h * beat, 0.4, 0.14, 300, 6000, 9, rng)
                for s in range(8):
                    noise_hit(buf, t0 + s * beat / 2, 0.05, 0.03, 8000, 16000, 50, rng, pan=-0.25)
            elif layer == "toms" and first:
                for h in ([0, 0.75, 1.5] if rng.random() < 0.5 else [0, 2, 2.5, 3]):
                    noise_hit(buf, t0 + h * beat, 0.8, 0.3, 0, 0, 5, rng, pitch=(90, 55, 12))
            elif layer == "shaker":
                for s in range(8):
                    noise_hit(buf, t0 + (s / 2 + (swing if s % 2 else 0)) * beat, 0.07, 0.02 + 0.012 * (s % 2), 5000, 12000, 45, rng, pan=0.4)
            elif layer == "vinyl" and b == 0:
                crackle = np.zeros(n, np.float32)
                idx = rng.integers(0, n, int(dur * 25))
                crackle[idx] = rng.uniform(-0.15, 0.15, idx.size)
                buf += crackle[None, :] * 0.6

    if m["mood"] == "lofi":
        buf = lowpass(buf, 3200)
    mix = {"ambient_space": 0.45, "dreamy_pad": 0.4, "cinematic": 0.35, "music_box": 0.3}.get(m["mood"], 0.22)
    buf = reverb(buf, rng, seconds=3.0 if mix > 0.3 else 1.8, mix=mix)
    buf = buf[:, : int(SR * dur)]
    t = np.arange(buf.shape[1]) / SR
    buf *= np.minimum(1, t / 1.2) * np.minimum(1, (dur - t) / 1.8)
    buf = np.tanh(buf / (np.abs(buf).max() + 1e-6) * 1.3) * 0.5
    pcm = (buf.T * 32767).astype(np.int16)
    with wave.open(path, "wb") as w:
        w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR)
        w.writeframes(pcm.tobytes())
    return music_id(m)


if __name__ == "__main__":
    # python3 tools/music.py <theme> <out.wav> [dur]  -- preview a fresh track
    import sys
    root = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
    m = pick(sys.argv[1] if len(sys.argv) > 1 else "trend", load_posted(root))
    out = sys.argv[2] if len(sys.argv) > 2 else "preview.wav"
    print(json.dumps(m), render(out, float(sys.argv[3]) if len(sys.argv) > 3 else 24, m))
