// Zeno's shipwreck (stoic): Diogenes Laertius, Lives of Eminent Philosophers 7.2-5.
// Look: synthwave (purple-orange sunset, neon grid floor, chrome text, palms). New cast: Zeno the merchant,
// Hoot the owl bookseller, Crates the bearded philosopher.
CAST.zeno = { body: PAL.b, belly: PAL.light, hat: 'none', hair: PAL.dark, shape: 'tall' };
CAST.hoot = { body: PAL.d, belly: PAL.c, hat: 'none', shape: 'blob', glasses: true };
CAST.crates = { body: PAL.a, belly: PAL.light, hat: 'none', hair: PAL.light, shape: 'pear', pattern: 'stripes' };

function bobOf(seed, t, o) { return Math.sin(t * 6 + seed) * 4 * (o.bounce ?? 1) + (o.hop ? -Math.abs(Math.sin(t * 9)) * 40 : 0); }
function onBody(seed, x, y, s, o, fn) {
  save(() => { ctx.translate(x, y); ctx.scale(s * (o.flip ? -1 : 1), s); ctx.rotate(o.tilt || 0); ctx.translate(0, bobOf(seed, o.t || 0, o)); fn(); });
}
// Zeno: tall cyan merchant with a white toga sash and a purple headband
function zeno(x, y, s, o = {}) {
  bean('zeno', x, y, s, o);
  onBody(4, x, y, s, o, () => {
    ctx.beginPath(); ctx.moveTo(-72, -140); ctx.lineTo(-40, -150); ctx.lineTo(72, -40); ctx.lineTo(50, -22); ctx.closePath(); path(PAL.light, INK, 6);
    rrect(-74, -312, 148, 22, 10); path(PAL.d, INK, 5);
  });
}
// Hoot: violet owl bookseller with ear tufts and a beak
function hoot(x, y, s, o = {}) {
  onBody(3, x, y, s, o, () => {
    for (const sd of [-1, 1]) { ctx.beginPath(); ctx.moveTo(sd * 50, -290); ctx.lineTo(sd * 95, -360); ctx.lineTo(sd * 100, -270); ctx.closePath(); path(PAL.d, INK, 7); }
  });
  bean('hoot', x, y, s, o);
  onBody(3, x, y, s, o, () => { ctx.beginPath(); ctx.moveTo(-16, -200); ctx.lineTo(16, -200); ctx.lineTo(0, -172); ctx.closePath(); path(PAL.c, INK, 5); });
}
// Crates: pink striped philosopher with a big white beard and a staff
function crates(x, y, s, o = {}) {
  onBody(6, x, y, s, o, () => { line(120, -330, 140, 0, INK, 16); line(120, -330, 140, 0, PAL.c, 9); });
  bean('crates', x, y, s, o);
  onBody(6, x, y, s, o, () => {
    ctx.beginPath(); ctx.moveTo(-62, -195); ctx.quadraticCurveTo(-70, -90, 0, -70); ctx.quadraticCurveTo(70, -90, 62, -195); ctx.quadraticCurveTo(0, -150, -62, -195); path(PAL.light, INK, 6);
  });
}

// synthwave world: sky gradient, striped sun, moving neon grid floor
function synth(t, hy, o = {}) {
  const g = ctx.createLinearGradient(0, 0, 0, hy); g.addColorStop(0, PAL.dark); g.addColorStop(0.55, PAL.bg1); g.addColorStop(1, PAL.bg2);
  ctx.fillStyle = g; ctx.fillRect(-200, -200, W + 400, hy + 200);
  const r = rnd(11); ctx.fillStyle = PAL.light; for (let i = 0; i < 40; i++) { const sx = r() * W, sy = r() * hy * 0.5; ctx.globalAlpha = 0.4 + 0.4 * Math.sin(t * 3 + i); circle(sx, sy, 2 + r() * 3); ctx.fill(); } ctx.globalAlpha = 1;
  if (o.sun !== false) {
    const sx = o.sunX ?? W / 2, sr = o.sunR ?? 260;
    save(() => { ctx.beginPath(); ctx.rect(-200, -200, W + 400, hy + 200); ctx.clip(); circle(sx, hy - 20, sr);
      const sg = ctx.createLinearGradient(0, hy - 20 - sr, 0, hy); sg.addColorStop(0, PAL.c); sg.addColorStop(1, PAL.a); ctx.fillStyle = sg; ctx.fill();
      ctx.fillStyle = PAL.bg1; for (let i = 0; i < 6; i++) { const yy = hy - 30 - i * 38 - ((t * 20) % 38); ctx.fillRect(sx - sr, yy, sr * 2, 6 + (6 - i) * 2); } });
  }
  ctx.fillStyle = PAL.dark; ctx.fillRect(-200, hy, W + 400, H - hy + 200);
  if (o.sea) { // glowing wave lines instead of a grid
    for (let i = 0; i < 12; i++) { const yy = hy + Math.pow(i / 12, 1.6) * (H - hy) + ((t * 30) % 20); ctx.beginPath(); for (let x = -40; x <= W + 40; x += 30) ctx.lineTo(x, yy + Math.sin(x / 70 + t * 2 + i) * (4 + i * 2)); path(null, i % 2 ? PAL.b : PAL.d, 4 + i * 0.4); }
  } else {
    for (let i = -12; i <= 12; i++) line(W / 2 + i * 30, hy, W / 2 + i * 260, H + 100, PAL.a, 3.5);
    for (let i = 0; i < 14; i++) { const p = ((i + (t * 1.2) % 1) / 14); const yy = hy + Math.pow(p, 2.2) * (H + 100 - hy); line(-200, yy, W + 200, yy, PAL.a, 2 + p * 4); }
  }
  line(-200, hy, W + 200, hy, PAL.c, 5);
}
function palm(x, y, s, flip) {
  save(() => { ctx.translate(x, y); ctx.scale(s * (flip ? -1 : 1), s); ctx.fillStyle = PAL.dark;
    ctx.beginPath(); ctx.moveTo(-14, 0); ctx.quadraticCurveTo(10, -200, 40, -420); ctx.lineTo(56, -420); ctx.quadraticCurveTo(28, -200, 14, 0); ctx.fill();
    for (let i = 0; i < 6; i++) { const a = -Math.PI * 0.95 + i * 0.38; ctx.beginPath(); ctx.moveTo(48, -420); ctx.quadraticCurveTo(48 + Math.cos(a) * 120, -420 + Math.sin(a) * 120 - 40, 48 + Math.cos(a) * 220, -420 + Math.sin(a) * 160 + 60); ctx.quadraticCurveTo(48 + Math.cos(a) * 110, -420 + Math.sin(a) * 90, 48, -410); ctx.fill(); } });
}
function chrome(str, x, y, size, rot) {
  save(() => { ctx.translate(x, y); ctx.rotate(rot || 0); ctx.font = `700 ${size}px Fredoka`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.lineJoin = 'round'; ctx.lineWidth = size * 0.16; ctx.strokeStyle = PAL.dark; ctx.strokeText(str, 6, 8);
    ctx.lineWidth = size * 0.1; ctx.strokeStyle = PAL.a; ctx.strokeText(str, 0, 0);
    const g = ctx.createLinearGradient(0, -size / 2, 0, size / 2); g.addColorStop(0, PAL.light); g.addColorStop(0.48, PAL.b); g.addColorStop(0.52, PAL.d); g.addColorStop(1, PAL.light);
    ctx.fillStyle = g; ctx.fillText(str, 0, 0); });
}
function column(x, y, h, c, glow) {
  save(() => { if (glow) { ctx.shadowColor = c; ctx.shadowBlur = 30; }
    rrect(x - 50, y - h, 100, h, 6); path(PAL.dark, c, 6);
    for (let i = -1; i <= 1; i++) line(x + i * 24, y - h + 30, x + i * 24, y - 20, c, 3);
    rrect(x - 70, y - h - 30, 140, 34, 8); path(PAL.dark, c, 6); rrect(x - 66, y - 26, 132, 26, 6); path(PAL.dark, c, 6); });
}
// merchant ship; tilt in radians, sink 0..1 pushes it down
function ship(x, y, s, o = {}) {
  save(() => { ctx.translate(x, y + (o.sink || 0) * 420); ctx.scale(s, s); ctx.rotate(o.tilt || 0);
    line(0, -20, 0, -380, INK, 16); line(0, -20, 0, -380, PAL.light, 8);
    const puff = 1 + 0.06 * Math.sin((o.t || 0) * 3);
    ctx.beginPath(); ctx.moveTo(6, -360); ctx.quadraticCurveTo(150 * puff, -230, 6, -90); ctx.closePath(); path(PAL.d, INK, 7);
    ctx.beginPath(); ctx.moveTo(-6, -340); ctx.quadraticCurveTo(-120 * puff, -230, -6, -110); ctx.closePath(); path(PAL.c, INK, 7);
    for (let i = 0; i < 3; i++) { rrect(-150 + i * 80, -70, 70, 60, 6); path(PAL.d, INK, 6); text('P', -115 + i * 80, -38, 34, PAL.light, 'Fredoka', null); }
    ctx.beginPath(); ctx.moveTo(-260, -20); ctx.lineTo(260, -20); ctx.quadraticCurveTo(230, 70, 160, 80); ctx.lineTo(-170, 80); ctx.quadraticCurveTo(-240, 60, -260, -20); ctx.closePath(); path(PAL.a, INK, 8);
    for (let i = 0; i < 5; i++) { circle(-160 + i * 80, 30, 12); path(PAL.dark, INK, 4); }
  });
}
function crate(x, y, s, rot) {
  save(() => { ctx.translate(x, y); ctx.rotate(rot || 0); ctx.scale(s, s); rrect(-60, -50, 120, 100, 8); path(PAL.d, INK, 7); line(-60, -50, 60, 50, PAL.dark, 5); text('DYE', 0, 4, 34, PAL.light, 'Fredoka', null); });
}
function scroll(x, y, s, rot, face) {
  save(() => { ctx.translate(x, y); ctx.rotate(rot || 0); ctx.scale(s, s);
    rrect(-170, -120, 340, 240, 10); path('#f6e7c8', INK, 7); circle(-170, 0, 0);
    rrect(-190, -135, 30, 270, 14); path(PAL.c, INK, 6); rrect(160, -135, 30, 270, 14); path(PAL.c, INK, 6);
    if (face) { circle(-60, -10, 55); path('#f6e7c8', INK, 5); ctx.beginPath(); ctx.arc(-60, 25, 50, 0.1 * Math.PI, 0.9 * Math.PI); path('#cfc4ad', INK, 4); circle(-78, -20, 6); ctx.fillStyle = INK; ctx.fill(); circle(-42, -20, 6); ctx.fill(); }
    for (let i = 0; i < 5; i++) line(20, -70 + i * 34, 130, -70 + i * 34, '#9b8b6c', 6);
    text('SOCRATES', 0, -96 + 196, 30, PAL.dark, 'Fredoka', null);
  });
}
function bubbles(t, x, y, n) { ctx.globalAlpha = 0.8; for (let i = 0; i < n; i++) { const by = y - ((t * 120 + i * 70) % 500); circle(x + Math.sin(t * 3 + i) * 30 + i * 14, by, 8 + (i % 3) * 5); path(null, PAL.b, 4); } ctx.globalAlpha = 1; }
function coin(x, y, s, t) { save(() => { ctx.translate(x, y); ctx.scale(Math.abs(Math.cos(t * 4)) * s + 0.05, s); circle(0, 0, 40); path(PAL.c, INK, 6); circle(0, 0, 24); path(null, PAL.a, 4); }); }
function bolt(x, y, s) { save(() => { ctx.translate(x, y); ctx.scale(s, s); ctx.beginPath(); ctx.moveTo(20, -160); ctx.lineTo(-40, 10); ctx.lineTo(10, 10); ctx.lineTo(-20, 160); ctx.lineTo(60, -30); ctx.lineTo(10, -30); ctx.lineTo(40, -160); ctx.closePath(); ctx.shadowColor = PAL.c; ctx.shadowBlur = 40; path(PAL.c, INK, 6); }); }

Object.assign(SCENES, {
  // 1: one shipwreck -> a whole philosophy
  hook(u, k, d, t) {
    synth(t, 900, { sea: true, sunR: 300 });
    palm(70, 900, 0.9); palm(1010, 900, 1.0, true);
    const sink = ss(0.1, 0.8, k);
    ship(330, 840, 0.8, { t, tilt: 0.5 * sink, sink: sink * 0.7 });
    bubbles(t, 320, 900, 6);
    const rise = easeOut(ss(0.35, 0.9, k));
    save(() => { ctx.translate(0, (1 - rise) * 500); for (let i = 0; i < 3; i++) column(640 + i * 150, 900, 380, PAL.b, true); rrect(560, 470, 460, 50, 8); path(PAL.dark, PAL.b, 6);
      ctx.beginPath(); ctx.moveTo(560, 470); ctx.lineTo(790, 360); ctx.lineTo(1020, 470); ctx.closePath(); path(PAL.dark, PAL.b, 6); });
    if (k > 0.55) chrome('STOICISM', W / 2, 250, 130 * backOut(ss(0.55, 0.75, k)), -0.06);
    zeno(W / 2, 1795, 1.25, { t, eyes: 'wide', mouth: 'o', la: 160, ra: 160, look: -1 });
  },
  // 2: a merchant ships purple dye to Athens
  cargo(u, k, d, t) {
    synth(t, 1000, { sea: true, sunX: 800, sunR: 220 });
    const x = lerp(260, 600, k);
    ship(x, 960 + Math.sin(t * 2) * 12, 1.05, { t, tilt: Math.sin(t * 2) * 0.04 });
    sign('ATHENS →', 860, 360, { size: 64, fill: PAL.dark, color: PAL.c, rot: 0.06 });
    chrome('PURPLE DYE', W / 2, 200, 96, -0.04);
    zeno(270, 1795, 1.28, { t, eyes: 'happy', mouth: 'grin', la: 30, ra: 140 + Math.sin(t * 5) * 15 });
    crate(680, 1720, 1.1, 0.04); crate(860, 1720, 1.1, -0.05); crate(770, 1615, 1.1, 0.02);
  },
  // 3: worth a fortune... then the ship sank
  fortune(u, k, d, t) {
    const storm = ss(0.5, 0.62, k);
    synth(t, 1000, { sea: true, sun: storm < 0.5, sunR: 240 });
    if (storm > 0) { ctx.fillStyle = `rgba(20,6,43,${0.75 * storm})`; ctx.fillRect(-200, -200, W + 400, H + 400); }
    if (storm < 0.5) {
      const p = backOut(ss(0, 0.2, k));
      save(() => { ctx.translate(W / 2, 560); ctx.scale(p, p); ctx.beginPath(); ctx.moveTo(-120, -220); ctx.lineTo(120, -220); ctx.quadraticCurveTo(220, 0, 120, 220); ctx.lineTo(-120, 220); ctx.quadraticCurveTo(-220, 0, -120, -220); ctx.closePath(); path(PAL.d, INK, 9); text('PURPLE', 0, 0, 60, PAL.light, 'Fredoka', null); });
      for (let i = 0; i < 7; i++) coin(150 + i * 130, 200 + ((u * 300 + i * 140) % 900), 1, t + i);
      chrome('= FORTUNE', W / 2, 920, 90, 0);
    } else {
      for (let i = 0; i < 3; i++) { const c = rnd(i + 4); circle(200 + i * 340, 280 + c() * 60, 170); path(PAL.dark, PAL.d, 6); }
      if ((u * 6) % 1 < 0.5) { bolt(300, 520, 1.2); bolt(820, 470, 0.9); }
      ship(W / 2 + Math.sin(u * 30) * 10, 940, 0.9, { t, tilt: 0.6 * ss(0.62, 1, k), sink: ss(0.7, 1, k) });
    }
    zeno(820, 1795, 1.2, { t, eyes: storm > 0.5 ? 'wide' : 'happy', mouth: storm > 0.5 ? 'o' : 'grin', la: storm > 0.5 ? 170 : 40, ra: storm > 0.5 ? 170 : 120, worry: storm > 0.5, flip: true });
  },
  // 4: everything gone (top-down view of the sea)
  gone(u, k, d, t) {
    ctx.fillStyle = PAL.dark; ctx.fillRect(-200, -200, W + 400, H + 400);
    for (let i = 0; i < 16; i++) { ctx.beginPath(); for (let x = -40; x <= W + 40; x += 30) ctx.lineTo(x, i * 130 + Math.sin(x / 80 + t * 2 + i) * 12); path(null, i % 2 ? PAL.d : PAL.b, 4); }
    for (let i = 0; i < 4; i++) { const a = i * 1.6 + 0.4, r = 120 + k * 380; crate(W / 2 + Math.cos(a) * r, 620 + Math.sin(a) * r * 0.8, 0.9 - k * 0.3, t + i); }
    save(() => { ctx.translate(W / 2, 640); ctx.rotate(Math.sin(t) * 0.08); rrect(-200, -36, 400, 72, 10); path('#b07a4a', INK, 7); });
    chrome('GONE.', W / 2, 260, 150 * backOut(ss(0.3, 0.6, k)), 0.05);
    zeno(W / 2, 1795, 1.25, { t, eyes: 'normal', mouth: 'frown', la: 10, ra: 10, worry: true, bounce: 0.3 });
  },
  // 5: walks into a bookshop and reads about Socrates
  bookshop(u, k, d, t) {
    const g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, PAL.dark); g.addColorStop(1, PAL.bg1); ctx.fillStyle = g; ctx.fillRect(-200, -200, W + 400, H + 400);
    for (let r = 0; r < 4; r++) { line(40, 260 + r * 220, W - 40, 260 + r * 220, PAL.b, 8);
      for (let i = 0; i < 11; i++) { const c = [PAL.a, PAL.c, PAL.d, PAL.b][(i + r) % 4]; rrect(60 + i * 88, 260 + r * 220 - 150 - (i % 3) * 14, 60, 150 + (i % 3) * 14, 6); path(c, INK, 5); } }
    sign('BOOKS', W / 2, 140, { size: 70, fill: PAL.dark, color: PAL.a });
    scroll(560, 1000 - 40 * easeOut(k), 1.1 + 0.15 * k, -0.05, true);
    hoot(900, 1795, 1.05, { t, eyes: 'normal', mouth: 'smile', la: 20, ra: 40, flip: true });
    zeno(380, 1795, 1.25, { t, eyes: 'wide', mouth: 'o', la: 150, ra: 150 });
  },
  // 6: "Where can I find men like this?" close-up
  ask(u, k, d, t) {
    synth(t, 1450, { sunX: 820, sunR: 340 });
    const z = lerp(1.6, 1.85, k);
    zeno(380, 2050, z, { t, eyes: 'wide', mouth: 'o', talk: true, la: 160, ra: 20, brow: 1 });
    bubble('WHERE ARE\nMEN LIKE THIS?', 640, 430, 470, 700, { size: 64 });
    hoot(900, 1795, 0.95, { t, eyes: 'normal', mouth: 'smile', ra: 30, la: 30, flip: true, look: 1 });
    for (let i = 0; i < 3; i++) sparkle(150 + i * 340, 250 + Math.sin(t * 3 + i) * 30, 26, t + i);
  },
  // 7: Crates walks past; "Follow him!"
  crates(u, k, d, t) {
    synth(t, 1100, { sunX: 300, sunR: 200 });
    for (let i = 0; i < 6; i++) column(90 + i * 180, 1100, 520, i % 2 ? PAL.d : PAL.b, false);
    const cx = lerp(1250, 620, easeOut(ss(0, 0.6, k)));
    crates(cx, 1795, 1.15, { t, eyes: 'happy', mouth: 'smile', la: 20, ra: 30, flip: true, bounce: 2 });
    if (k > 0.45) { sign('FOLLOW HIM!', W / 2, 330, { size: 78, fill: PAL.c, color: PAL.dark, rot: -0.05 * Math.sin(t * 5) }); arrow(360, 760, 560, 980, PAL.c); }
    hoot(200, 1795, 1.0, { t, eyes: 'wide', mouth: 'grin', la: 20, ra: 120, talk: true });
  },
  // 8: you can't save the ship, only your next move (split screen)
  control(u, k, d, t) {
    ctx.fillStyle = PAL.dark; ctx.fillRect(-200, -200, W / 2 + 200, H + 400);
    const g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, PAL.bg1); g.addColorStop(1, PAL.bg2); ctx.fillStyle = g; ctx.fillRect(W / 2, -200, W / 2 + 200, H + 400);
    line(W / 2, -200, W / 2, H + 200, PAL.c, 10);
    save(() => { ctx.beginPath(); ctx.rect(-200, -200, W / 2 + 200, H + 400); ctx.clip(); ship(270, 660, 0.55, { t, tilt: 0.7, sink: 0.2 }); bubbles(t, 250, 700, 5);
      const p = ss(0.15, 0.35, k); if (p > 0) { line(140, 480, 140 + 260 * p, 480 + 260 * p, PAL.a, 24); if (p > 0.99) line(400, 480, 140, 740, PAL.a, 24); } });
    text('NOT UP', W / 4, 220, 66, PAL.a, 'Fredoka', PAL.dark, 12); text('TO YOU', W / 4, 290, 66, PAL.a, 'Fredoka', PAL.dark, 12);
    const q = ss(0.5, 0.75, k);
    for (let i = 0; i < 4; i++) if (q * 4 > i) { ell(W * 0.62 + i * 90, 900 - i * 120, 26, 40, 0.5); path(PAL.c, INK, 5); }
    if (q > 0.9) { arrow(W * 0.62, 900, W * 0.92, 470, PAL.b); }
    text('UP TO', W * 0.75, 220, 66, PAL.light, 'Fredoka', PAL.dark, 12); text('YOU', W * 0.75, 290, 66, PAL.light, 'Fredoka', PAL.dark, 12);
    zeno(W / 2, 1795, 1.25, { t, eyes: q > 0.5 ? 'happy' : 'normal', mouth: q > 0.5 ? 'grin' : 'flat', la: 60, ra: q > 0.5 ? 150 : 60, look: q > 0.5 ? 1 : -1 });
  },
  // 9: the painted porch (Stoa) -> the Stoics
  stoa(u, k, d, t) {
    synth(t, 1150, { sunR: 380 });
    save(() => { const z = lerp(0.95, 1.05, k); ctx.translate(W / 2, 800); ctx.scale(z, z); ctx.translate(-W / 2, -800);
      for (let i = 0; i < 5; i++) column(140 + i * 200, 1150, 560, PAL.b, true);
      rrect(40, 540, W - 80, 60, 8); path(PAL.dark, PAL.b, 6);
      ctx.beginPath(); ctx.moveTo(40, 540); ctx.lineTo(W / 2, 400); ctx.lineTo(W - 40, 540); ctx.closePath(); path(PAL.dark, PAL.b, 6);
      for (let i = 0; i < 4; i++) { rrect(185 + i * 200, 680, 110, 150, 10); path([PAL.a, PAL.c, PAL.d, PAL.light][i], INK, 5); circle(240 + i * 200, 740, 26); path(PAL.dark, null); }
    });
    const word = k < 0.5 ? 'STOA' : 'STOICS';
    chrome(word, W / 2, 250, 140 * backOut(ss(k < 0.5 ? 0 : 0.5, k < 0.5 ? 0.15 : 0.65, k)), -0.04);
    const tiny = [PAL.a, PAL.c, PAL.d, PAL.light];
    for (let i = 0; i < 4; i++) if (k > 0.5 + i * 0.08) bean({ body: tiny[i], belly: PAL.light, hat: 'none' }, 140 + i * 110 + (i > 1 ? 560 : 0), 1795, 0.6, { t, eyes: 'happy', mouth: 'grin', la: 160, ra: 20, seed: i, hop: i % 2 === 0 });
    zeno(W / 2, 1795, 1.2, { t, eyes: 'normal', mouth: 'smile', talk: true, ra: 150, la: 30, prop: 'pointer' });
  },
  // 10: "I made a good voyage when I was shipwrecked."
  voyage(u, k, d, t) {
    synth(t, 1300, { sea: true, sunR: 420 });
    save(() => { ctx.translate(W / 2, 680); ctx.rotate(Math.sin(t * 1.5) * 0.05); ell(0, 0, 330, 140); path('rgba(0,240,255,0.18)', PAL.light, 8); rrect(310, -40, 90, 80, 14); path('#b07a4a', INK, 6);
      ctx.save(); ell(0, 0, 320, 130); ctx.clip(); ship(-20, 80, 0.38, { t }); ctx.restore(); });
    bubble('GOOD VOYAGE!', 600, 330, 450, 470, { size: 66 });
    zeno(320, 1795, 1.28, { t, eyes: 'happy', mouth: 'grin', la: 20, ra: 160, tilt: Math.sin(t * 8) * 0.04 });
    crates(800, 1795, 1.05, { t, eyes: 'happy', mouth: 'grin', la: 30, ra: 20, flip: true, hop: k > 0.6 });
  },
  // 11: your worst day... is your shipwreck (loops to the hook)
  end(u, k, d, t) {
    synth(t, 1000, { sea: true, sunR: lerp(120, 360, ss(0.4, 1, k)) });
    const clear = ss(0.35, 0.8, k);
    save(() => { ctx.globalAlpha = 1 - clear; for (let i = 0; i < 3; i++) { circle(220 + i * 320, 300, 160); path(PAL.dark, PAL.d, 6); } if ((u * 5) % 1 < 0.5) bolt(540, 520, 0.9); });
    save(() => { const p = backOut(ss(0, 0.25, k)); ctx.translate(W / 2, 640); ctx.scale(p, p); ctx.rotate(-0.06);
      rrect(-180, -170, 360, 340, 24); path(PAL.light, INK, 8); rrect(-180, -170, 360, 90, [24, 24, 0, 0]); path(PAL.a, INK, 8); text('WORST DAY', 0, -124, 44, PAL.light, 'Fredoka', null);
      ship(0, 70, 0.32, { t, tilt: 0.3 * (1 - clear) }); });
    zeno(W / 2, 1795, 1.25, { t, eyes: clear > 0.5 ? 'happy' : 'normal', mouth: clear > 0.5 ? 'smile' : 'flat', la: 30, ra: clear > 0.5 ? 160 : 30, look: 1 });
  },
});
