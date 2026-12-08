"""Free offline English voiceover for reels (Kokoro-82M, Apache-2.0, runs on CPU, no key, no account).

Weights come from npm (the only model host reachable from the cloud sessions):
  - kokoro-q8-shards@1.0.0 : model_quantized.onnx split in 6 parts (sha256 checked below)
  - kokoro-js@1.2.1        : official voice style files (voices/*.bin)
They are cached in $LUMA_TTS_CACHE (default /tmp/luma-tts). First run downloads ~120 MB.

Usage from python:  import tts; clips = tts.synth_lines(["line 1", "line 2"], voice="am_michael", speed=1.05)
Preview:            python3 tools/tts.py am_michael "Your brain is lying to you."  -> preview.wav
Good English voices: am_michael, am_onyx, am_puck, am_fenrir (male US); af_heart, af_bella, af_nicole (female US);
                     bm_george, bm_fable (male UK); bf_emma (female UK).
"""
import glob, hashlib, os, subprocess, sys, wave
import numpy as np

CACHE = os.environ.get("LUMA_TTS_CACHE", "/tmp/luma-tts")
MODEL_SHA = "fbae9257e1e05ffc727e951ef9b9c98418e6d79f1c9b6b13bd59f5c9028a1478"
SR = 24000
VOICES_GOOD = ["am_michael", "am_onyx", "am_puck", "am_fenrir", "af_heart", "af_bella", "af_nicole", "bm_george", "bm_fable", "bf_emma"]


def _sh(cmd, cwd):
    subprocess.run(cmd, cwd=cwd, check=True, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)


def ensure():
    os.makedirs(CACHE, exist_ok=True)
    model, voices = f"{CACHE}/kokoro-q8.onnx", f"{CACHE}/voices.npz"
    if not os.path.exists(model):
        _sh(["npm", "pack", "kokoro-q8-shards@1.0.0"], CACHE)
        _sh(["tar", "xzf", "kokoro-q8-shards-1.0.0.tgz"], CACHE)
        with open(model + ".part", "wb") as out:
            for i in range(6):
                out.write(open(f"{CACHE}/package/kokoro-q8.part{i}.bin", "rb").read())
        if hashlib.sha256(open(model + ".part", "rb").read()).hexdigest() != MODEL_SHA:
            raise SystemExit("TTS model checksum mismatch, refusing to use it")
        os.rename(model + ".part", model)
        _sh(["rm", "-rf", "package", "kokoro-q8-shards-1.0.0.tgz"], CACHE)
    if not os.path.exists(voices):
        d = f"{CACHE}/kjs"
        os.makedirs(d, exist_ok=True)
        _sh(["npm", "pack", "kokoro-js@1.2.1"], d)
        _sh(["tar", "xzf", "kokoro-js-1.2.1.tgz"], d)
        vs = {os.path.basename(p)[:-4]: np.fromfile(p, np.float32).reshape(510, 1, 256)
              for p in glob.glob(f"{d}/package/voices/*.bin")}
        np.savez(voices, **vs)
    try:
        import kokoro_onnx  # noqa
    except ImportError:
        subprocess.run([sys.executable, "-m", "pip", "install", "-q", "kokoro-onnx==0.6.1"], check=True)
    return model, voices


_K = None


def engine():
    global _K
    if _K is None:
        model, voices = ensure()
        from kokoro_onnx import Kokoro
        # kokoro_onnx loads voices with np.load; an .npz works directly
        _K = Kokoro(model, voices)
    return _K


def synth(text, voice="am_michael", speed=1.05):
    a, sr = engine().create(text, voice=voice, speed=speed, lang="en-us")
    a = np.asarray(a, np.float32)
    # trim leading/trailing silence so captions sync tightly
    idx = np.where(np.abs(a) > 0.01)[0]
    if idx.size:
        a = a[max(0, idx[0] - int(0.03 * sr)): idx[-1] + int(0.08 * sr)]
    return a, sr


def synth_lines(lines, voice="am_michael", speed=1.05):
    """lines: list of str. Returns list of float32 arrays at SR."""
    return [synth(t, voice, speed)[0] for t in lines]


def write_wav(path, a, sr=SR, channels=1):
    pcm = (np.clip(a, -1, 1) * 32767).astype(np.int16)
    with wave.open(path, "wb") as w:
        w.setnchannels(channels); w.setsampwidth(2); w.setframerate(sr)
        w.writeframes(pcm.tobytes())


if __name__ == "__main__":
    v = sys.argv[1] if len(sys.argv) > 1 else "am_michael"
    t = sys.argv[2] if len(sys.argv) > 2 else "Your brain is lying to you right now."
    a, sr = synth(t, v)
    write_wav("preview.wav", a / (np.abs(a).max() + 1e-6) * 0.9, sr)
    print("preview.wav", round(len(a) / sr, 2), "s")
