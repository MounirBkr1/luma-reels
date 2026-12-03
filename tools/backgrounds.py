"""Animated procedural backgrounds for luma reels (numpy + Pillow only, free).

Each style is a class with frame(sec) -> PIL RGB image at full size (W x H).
Heavy work is done at half resolution and upscaled.

Styles: nebula, aurora, warp, galaxy, planet, flow
Palettes (optional, per style): see PALETTES.
"""
import math
import numpy as np
from PIL import Image, ImageDraw, ImageFilter

W, H = 1080, 1920
BW, BH = W // 2, H // 2

PALETTES = {
    # nebula: two cloud colours + dust tint
    "nebula": {
        "violet": [(150, 60, 255), (255, 90, 170), (40, 20, 70)],
        "teal": [(30, 200, 220), (90, 90, 255), (10, 30, 60)],
        "fire": [(255, 120, 40), (220, 40, 120), (60, 15, 20)],
        "gold": [(255, 190, 90), (120, 80, 255), (40, 25, 40)],
    },
    # aurora: bottom edge colour, top colour
    "aurora": {
        "green": [(60, 255, 150), (180, 70, 255)],
        "pink": [(255, 90, 180), (110, 90, 255)],
        "cyan": [(70, 230, 255), (60, 255, 140)],
    },
    "warp": {"blue": [(150, 200, 255)], "gold": [(255, 210, 140)], "violet": [(210, 160, 255)]},
    "galaxy": {
        "classic": [(255, 220, 160), (120, 170, 255), (255, 120, 200)],
        "violet": [(255, 210, 230), (170, 110, 255), (90, 200, 255)],
    },
    "planet": {
        "earth": [(30, 90, 200), (40, 160, 120), (120, 190, 255)],
        "mars": [(190, 80, 40), (230, 150, 90), (255, 170, 120)],
        "ice": [(120, 200, 230), (220, 240, 255), (150, 220, 255)],
    },
    "flow": {
        "dawn": [(255, 150, 120), (255, 200, 140), (150, 120, 255), (30, 20, 60)],
        "ocean": [(60, 200, 220), (90, 140, 255), (160, 255, 220), (8, 25, 50)],
        "lavender": [(190, 140, 255), (255, 160, 220), (120, 190, 255), (25, 15, 50)],
    },
}


def _fractal(h, w, seed, octaves=6, base=4, persistence=0.55):
    rng = np.random.default_rng(seed)
    out = np.zeros((h, w), np.float32)
    amp, total = 1.0, 0.0
    for o in range(octaves):
        n = base * (2 ** o)
        small = rng.random((max(2, int(n * h / w)), n)).astype(np.float32)
        im = Image.fromarray((small * 255).astype(np.uint8)).resize((w, h), Image.BICUBIC)
        out += amp * np.asarray(im, np.float32) / 255
        total += amp
        amp *= persistence
    out /= total
    out -= out.min()
    out /= out.max() + 1e-6
    return out


def _slice(field, y, x, h, w):
    """Sub-pixel window of field at float offset (y, x)."""
    iy, ix = int(y), int(x)
    fy, fx = y - iy, x - ix
    a = field[iy:iy + h, ix:ix + w]
    b = field[iy:iy + h, ix + 1:ix + 1 + w]
    c = field[iy + 1:iy + 1 + h, ix:ix + w]
    d = field[iy + 1:iy + 1 + h, ix + 1:ix + 1 + w]
    return (a * (1 - fx) + b * fx) * (1 - fy) + (c * (1 - fx) + d * fx) * fy


def _glow(arr, radius):
    """Gaussian blur of a float HxWx3 array (0..255) via Pillow."""
    im = Image.fromarray(np.clip(arr, 0, 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(radius))
    return np.asarray(im, np.float32)


def _to_full(arr):
    return Image.fromarray(np.clip(arr, 0, 255).astype(np.uint8)).resize((W, H), Image.BICUBIC)


YY, XX = np.mgrid[0:BH, 0:BW].astype(np.float32)


class Stars:
    """Twinkling star field with two parallax layers, drawn at full res."""

    def __init__(self, seed, n=220, drift=(0.0, -6.0), tint=(255, 255, 255)):
        rng = np.random.default_rng(seed)
        self.s = [(rng.uniform(0, W), rng.uniform(0, H), rng.uniform(0.7, 2.6), rng.uniform(0, 6.28),
                   rng.uniform(0.5, 2.0), rng.choice([0.5, 1.0])) for _ in range(n)]
        self.drift, self.tint = drift, tint

    def draw(self, im, sec, alpha=1.0):
        d = ImageDraw.Draw(im)
        for x, y, s, ph, sp, depth in self.s:
            x2 = (x + sec * self.drift[0] * depth) % W
            y2 = (y + sec * self.drift[1] * depth) % H
            a = alpha * (0.35 + 0.65 * (0.5 + 0.5 * math.sin(sec * sp * 2 + ph)))
            c = [int(v * a) for v in self.tint]
            r = s * depth
            d.ellipse([x2 - r, y2 - r, x2 + r, y2 + r], fill=tuple(c))
            if s > 2.2 and depth == 1.0:  # diffraction sparkle on the biggest stars
                L = 10 * a
                d.line([x2 - L, y2, x2 + L, y2], fill=tuple(int(v * 0.6) for v in c))
                d.line([x2, y2 - L, x2, y2 + L], fill=tuple(int(v * 0.6) for v in c))
        return im


class Nebula:
    """Slowly drifting, glowing gas clouds over a deep-space gradient."""

    def __init__(self, palette="violet", seed=1):
        self.c1, self.c2, self.dust = [np.array(c, np.float32) for c in PALETTES["nebula"][palette]]
        pad = 260
        self.a = _fractal(BH + pad, BW + pad, seed, octaves=7, base=3)
        self.b = _fractal(BH + pad, BW + pad, seed + 11, octaves=7, base=4)
        self.d = _fractal(BH + pad, BW + pad, seed + 23, octaves=6, base=6)
        self.stars = Stars(seed, drift=(3, 4))
        t = YY / BH
        self.base = np.stack([4 + 8 * t, 4 + 4 * t, 14 + 14 * (1 - t)], -1)

    def frame(self, sec):
        a = _slice(self.a, 60 + 40 * math.sin(sec * 0.07), 60 + sec * 3.2, BH, BW)
        b = _slice(self.b, 120 - sec * 2.4, 100 + 50 * math.cos(sec * 0.05), BH, BW)
        d = _slice(self.d, 80 + sec * 1.5, 90 - sec * 1.2, BH, BW)
        a = np.clip((a - 0.42) * 2.4, 0, 1) ** 1.6
        b = np.clip((b - 0.45) * 2.4, 0, 1) ** 1.6
        dust = np.clip((d - 0.5) * 2.0, 0, 1)
        pulse = 0.9 + 0.1 * math.sin(sec * 0.8)
        img = self.base + (a[..., None] * self.c1 * 0.85 + b[..., None] * self.c2 * 0.75) * pulse
        img = img * (1 - 0.55 * dust[..., None]) + dust[..., None] * self.dust * 0.3
        img = img + _glow(img, 14) * 0.45
        im = _to_full(img)
        return self.stars.draw(im, sec)


class Aurora:
    """Northern-lights curtains rippling over a mountain silhouette."""

    def __init__(self, palette="green", seed=2):
        self.c_low, self.c_high = [np.array(c, np.float32) for c in PALETTES["aurora"][palette]]
        rng = np.random.default_rng(seed)
        self.curtains = [(0.30 + 0.12 * i, rng.uniform(0, 6.28), rng.uniform(0.7, 1.4), 0.8 - 0.2 * i) for i in range(3)]
        self.rays = [(rng.uniform(8, 60), rng.uniform(0, 6.28), rng.uniform(-0.6, 0.6), rng.uniform(0.3, 1)) for _ in range(14)]
        self.stars = Stars(seed, n=180, drift=(1, 0))
        t = YY / BH
        self.base = np.stack([3 + 6 * t, 6 + 14 * t, 18 + 20 * t], -1)
        # mountains
        x = np.arange(BW) / BW
        ridge = 0.86 - 0.05 * np.sin(x * 7 + 1) - 0.03 * np.sin(x * 17 + 2) - 0.015 * np.sin(x * 41)
        self.mask = (YY / BH > ridge[None, :]).astype(np.float32)

    def frame(self, sec):
        x = np.arange(BW, dtype=np.float32) / BW
        y = YY / BH
        light = np.zeros((BH, BW, 3), np.float32)
        ray = np.zeros(BW, np.float32)
        for f, ph, sp, amp in self.rays:
            ray += amp * np.sin(x * f + ph + sec * sp)
        ray = 0.55 + 0.45 * np.tanh(ray / 2.5)
        for y0, ph, sp, k in self.curtains:
            c = y0 + 0.07 * np.sin(2 * math.pi * (x * 1.2 + sec * 0.03 * sp) + ph) + 0.03 * np.sin(2 * math.pi * (x * 3.3 - sec * 0.05) + ph * 2)
            dist = y - c[None, :]
            inten = np.where(dist < 0, np.exp(dist / 0.16), np.exp(-dist / 0.012)) * ray[None, :] * k
            mix = np.clip(-dist / 0.22, 0, 1)[..., None]
            light += inten[..., None] * (self.c_low * (1 - mix) + self.c_high * mix)
        light *= 0.8 + 0.2 * math.sin(sec * 0.6)
        img = self.base + light + _glow(light, 10) * 0.6
        im = _to_full(img)
        self.stars.draw(im, sec, alpha=0.8)
        # mountains + faint rim light
        arr = np.asarray(im, np.float32)
        m = np.asarray(Image.fromarray((self.mask * 255).astype(np.uint8)).resize((W, H), Image.BICUBIC), np.float32)[..., None] / 255
        arr = arr * (1 - m) + np.array([4, 6, 12], np.float32) * m
        return Image.fromarray(np.clip(arr, 0, 255).astype(np.uint8))


class Warp:
    """Gentle hyperspace tunnel: stars streaming toward the viewer."""

    def __init__(self, palette="blue", seed=3, n=520, speed=0.16):
        rng = np.random.default_rng(seed)
        self.x = rng.uniform(-1, 1, n)
        self.y = rng.uniform(-1, 1, n)
        self.z0 = rng.uniform(0, 1, n)
        self.speed = speed
        self.col = np.array(PALETTES["warp"][palette][0], np.float32)

    def frame(self, sec):
        cx, cy = BW / 2 + 30 * math.sin(sec * 0.2), BH * 0.42 + 20 * math.cos(sec * 0.15)
        z = (self.z0 - sec * self.speed) % 1.0 + 0.02
        z2 = z + 0.05
        f = BW * 0.35
        canvas = Image.new("L", (BW, BH), 0)
        d = ImageDraw.Draw(canvas)
        for i in range(len(z)):
            x1, y1 = cx + self.x[i] / z[i] * f, cy + self.y[i] / z[i] * f
            x2, y2 = cx + self.x[i] / z2[i] * f, cy + self.y[i] / z2[i] * f
            b = int(255 * min(1, max(0.0, 1 - z[i]) ** 1.5 * 1.3))
            d.line([x2, y2, x1, y1], fill=b, width=1 if z[i] > 0.3 else 2)
        a = np.asarray(canvas, np.float32)[..., None] / 255
        img = a * self.col + np.asarray(canvas.filter(ImageFilter.GaussianBlur(5)), np.float32)[..., None] / 255 * self.col * 1.4
        r2 = ((XX - cx) ** 2 + (YY - cy) ** 2) / (BW * 0.35) ** 2
        img += np.exp(-r2)[..., None] * self.col * (0.35 + 0.08 * math.sin(sec * 1.5))
        t = YY / BH
        img += np.stack([4 + 4 * t, 4 + 4 * t, 16 + 10 * t], -1)
        return _to_full(img)


class Galaxy:
    """Rotating spiral galaxy made of thousands of glowing particles."""

    def __init__(self, palette="classic", seed=4, n=9000):
        rng = np.random.default_rng(seed)
        core, arm1, arm2 = [np.array(c, np.float32) for c in PALETTES["galaxy"][palette]]
        r = rng.random(n) ** 0.8
        arm = rng.integers(0, 2, n)
        self.theta = arm * math.pi + np.log(r + 0.08) * 2.4 + rng.normal(0, 0.28 + 0.2 * (1 - r), n)
        self.r = r + rng.normal(0, 0.03, n)
        self.w = 0.12 / (self.r + 0.25)
        mixc = np.where(arm[:, None] == 0, arm1, arm2)
        k = np.clip(1 - r * 2.2, 0, 1)[:, None]
        self.col = core * k + mixc * (1 - k)
        self.b = (0.5 + rng.random(n) * 0.9) * (0.5 + 0.8 * np.exp(-r * 3))
        self.stars = Stars(seed, n=160, drift=(0, 2))

    def frame(self, sec):
        cx, cy, R = BW * 0.5, BH * 0.40, BW * 0.62
        th = self.theta + sec * self.w
        tilt = 0.5 + 0.04 * math.sin(sec * 0.1)
        rot = 0.45
        x0, y0 = self.r * np.cos(th), self.r * np.sin(th) * tilt
        x = cx + R * (x0 * math.cos(rot) - y0 * math.sin(rot))
        y = cy + R * (x0 * math.sin(rot) + y0 * math.cos(rot))
        ok = (x >= 0) & (x < BW - 1) & (y >= 0) & (y < BH - 1)
        acc = np.zeros((BH, BW, 3), np.float32)
        np.add.at(acc, (y[ok].astype(int), x[ok].astype(int)), self.col[ok] * self.b[ok, None] * 0.9)
        img = acc + _glow(acc, 3) * 2.2 + _glow(acc, 16) * 3.0
        r2 = ((XX - cx) ** 2 + ((YY - cy) / 0.6) ** 2) / (BW * 0.09) ** 2
        img += np.exp(-r2)[..., None] * np.array([255, 225, 180], np.float32) * 0.9
        t = YY / BH
        img += np.stack([3 + 5 * t, 3 + 4 * t, 12 + 12 * (1 - t)], -1)
        im = _to_full(img)
        return self.stars.draw(im, sec, alpha=0.7)


class Planet:
    """Seen from orbit: a turning planet across the bottom with a sunrise on its limb."""

    def __init__(self, palette="earth", seed=5):
        self.c1, self.c2, self.atm = [np.array(c, np.float32) for c in PALETTES["planet"][palette]]
        self.tex = _fractal(256, 1024, seed, octaves=7, base=6)
        self.cloud = _fractal(256, 1024, seed + 9, octaves=6, base=8)
        self.stars = Stars(seed, n=200, drift=(-2, 0))
        self.cx, self.cy, self.R = BW * 0.5, BH * 1.38, BW * 1.15
        nx = (XX - self.cx) / self.R
        ny = (YY - self.cy) / self.R
        d2 = nx ** 2 + ny ** 2
        self.inside = d2 < 1
        nz = np.sqrt(np.clip(1 - d2, 0, 1))
        tilt = 1.15  # rotate the globe so its equator, not its pole, faces the camera
        ny2 = ny * math.cos(tilt) + nz * math.sin(tilt)
        nz2 = -ny * math.sin(tilt) + nz * math.cos(tilt)
        self.lon = np.arctan2(nx, nz2)
        self.lat = np.arcsin(np.clip(ny2, -1, 1))
        self.nx, self.ny, self.nz = nx, ny, nz
        self.d = np.sqrt(d2)

    def frame(self, sec):
        lon = np.clip((self.lon + sec * 0.02) * 0.32 + 0.45, 0, 1)  # visible longitudes only, so no wrap seam
        lat = (self.lat / math.pi + 0.5)
        ti = np.clip(((lat - 0.5) * 1.6 + 0.5) * 255, 0, 255).astype(int)
        tj = (lon * 1023).astype(int)
        land = np.clip((self.tex[ti, tj] - 0.52) * 8, 0, 1)
        cl = np.clip((self.cloud[ti, (tj + int(sec * 4)) % 1024] - 0.6) * 3, 0, 1)
        surf = self.c1 * (1 - land[..., None]) + self.c2 * land[..., None]
        surf = surf * (1 - cl[..., None]) + 235 * cl[..., None]
        lx, ly, lz = 0.35, -0.9, 0.25
        n = math.sqrt(lx * lx + ly * ly + lz * lz)
        lam = np.clip((self.nx * lx + self.ny * ly + self.nz * lz) / n, 0, 1)
        img = surf * (0.08 + 0.95 * lam[..., None]) * self.inside[..., None]
        rim = np.exp(-np.abs(self.d - 1) / 0.012) * (0.4 + 0.6 * np.clip(-self.ny, 0, 1))
        img += rim[..., None] * self.atm * 1.1
        # sunrise flare on the limb
        sx, sy = self.cx + self.R * 0.30, self.cy - self.R * math.sqrt(1 - 0.30 ** 2)
        flare = 0.85 + 0.15 * math.sin(sec * 1.1)
        r2 = ((XX - sx) ** 2 + (YY - sy) ** 2)
        img += np.exp(-r2 / (BW * 0.05) ** 2)[..., None] * np.array([255, 240, 220], np.float32) * 1.4 * flare
        img += np.exp(-r2 / (BW * 0.35) ** 2)[..., None] * np.array([255, 170, 90], np.float32) * 0.35 * flare
        streak = np.exp(-((YY - sy) ** 2) / 4) * np.exp(-np.abs(XX - sx) / (BW * 0.12))
        img += streak[..., None] * np.array([255, 230, 200], np.float32) * 0.8 * flare
        t = YY / BH
        sky = np.stack([3 + 4 * t, 4 + 6 * t, 12 + 16 * t], -1) * (~self.inside)[..., None]
        im = _to_full(img + sky)
        arr = np.asarray(self.stars.draw(Image.new("RGB", (W, H)), sec, alpha=0.9), np.float32)
        mask = np.asarray(Image.fromarray((~self.inside * 255).astype(np.uint8)).resize((W, H)), np.float32)[..., None] / 255
        return Image.fromarray(np.clip(np.asarray(im, np.float32) + arr * mask, 0, 255).astype(np.uint8))


class Flow:
    """Calm: silky ribbons of light drifting over a soft gradient, with rising bokeh."""

    def __init__(self, palette="dawn", seed=6):
        cols = [np.array(c, np.float32) for c in PALETTES["flow"][palette]]
        self.cols, self.bg = cols[:3], cols[3]
        rng = np.random.default_rng(seed)
        self.ribbons = [(0.25 + 0.22 * i, rng.uniform(0, 6.28), rng.uniform(0.6, 1.2), rng.uniform(1.0, 2.2)) for i in range(3)]
        self.bokeh = [(rng.uniform(0, W), rng.uniform(0, H), rng.uniform(10, 46), rng.uniform(8, 26), rng.uniform(0, 6.28), rng.integers(0, 3)) for _ in range(38)]
        t = YY / BH
        self.base = self.bg[None, None, :] * (0.7 + 0.6 * t[..., None])

    def frame(self, sec):
        x = np.arange(BW, dtype=np.float32) / BW
        y = YY / BH
        img = self.base.copy()
        for i, (y0, ph, sp, fr) in enumerate(self.ribbons):
            c = y0 + 0.08 * np.sin(2 * math.pi * (x * fr * 0.5 + sec * 0.025 * sp) + ph) + 0.03 * np.sin(2 * math.pi * (x * fr * 1.7 - sec * 0.04) + ph)
            width = 0.05 + 0.025 * np.sin(2 * math.pi * x * 0.8 + sec * 0.3 + ph)
            dist = (y - c[None, :]) / width[None, :]
            inten = np.exp(-dist ** 2) * (0.55 + 0.45 * np.sin(2 * math.pi * x * 1.1 + sec * 0.2 + i)[None, :] ** 2)
            img += inten[..., None] * self.cols[i] * 0.75
            img += np.exp(-(dist / 3.5) ** 2)[..., None] * self.cols[i] * 0.18
        img += _glow(img, 18) * 0.3
        im = _to_full(img).convert("RGBA")
        layer = Image.new("RGBA", (W, H), (0, 0, 0, 0))
        d = ImageDraw.Draw(layer)
        for bx, by, r, sp, ph, ci in self.bokeh:
            yb = (by - sec * sp) % (H + 100) - 50
            xb = bx + 20 * math.sin(sec * 0.3 + ph)
            a = int(60 + 50 * math.sin(sec * 0.7 + ph))
            c = tuple(int(v) for v in np.minimum(255, self.cols[ci] * 0.6 + 100))
            d.ellipse([xb - r, yb - r, xb + r, yb + r], fill=c + (a,))
        layer = layer.filter(ImageFilter.GaussianBlur(4))
        return Image.alpha_composite(im, layer).convert("RGB")


STYLES = {"nebula": Nebula, "aurora": Aurora, "warp": Warp, "galaxy": Galaxy, "planet": Planet, "flow": Flow}


def make(style="nebula", palette=None, seed=None):
    cls = STYLES[style]
    kw = {}
    if palette:
        kw["palette"] = palette
    if seed is not None:
        kw["seed"] = seed
    return cls(**kw)
