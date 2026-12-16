// Smile reset (stress-somatic, do-this-now): Kraft & Pressman 2012 chopstick-smile study. Candy-3d look: glossy toy world.
CAST.gumbo = { body: PAL.a, belly: PAL.light, hat: 'none', hair: PAL.a, shape: 'blob' };                  // gummy bear (ears drawn below)
CAST.lolly = { body: PAL.b, belly: PAL.light, hat: 'none', hair: PAL.c, shape: 'tall', glasses: true, pattern: 'stripes' }; // lollipop scientist

// glossy candy ball with highlight + soft shadow
function gloss(x, y, r, c, sh) {
  if (sh !== false) { ell(x + r * 0.15, y + r * 0.9, r * 0.8, r * 0.18); ctx.fillStyle = 'rgba(90,24,154,0.16)'; ctx.fill(); }
  const g = ctx.createRadialGradient(x - r * 0.35, y - r * 0.4, r * 0.1, x, y, r);
  g.addColorStop(0, PAL.light); g.addColorStop(0.25, c); g.addColorStop(1, c);
  circle(x, y, r); path(g, INK, Math.max(3, r * 0.06));
  ell(x - r * 0.35, y - r * 0.45, r * 0.28, r * 0.14, -0.6); ctx.fillStyle = 'rgba(255,255,255,0.75)'; ctx.fill();
}
function glossRect(x, y, w, h, r, c) {
  ell(x + w / 2, y + h + 10, w * 0.45, 16); ctx.fillStyle = 'rgba(90,24,154,0.15)'; ctx.fill();
  const g = ctx.createLinearGradient(0, y, 0, y + h); g.addColorStop(0, PAL.light); g.addColorStop(0.18, c); g.addColorStop(1, c);
  rrect(x, y, w, h, r); path(g, INK, 7);
  rrect(x + 18, y + 12, w * 0.5, 14, 7); ctx.fillStyle = 'rgba(255,255,255,0.7)'; ctx.fill();
}
// candy world backdrop: gradient + floating glossy sweets
function candyBg(c1, c2, seed, t, n) {
  sky(c1, c2);
  const r = rnd(seed || 1), cols = [PAL.a, PAL.b, PAL.c, PAL.d];
  for (let i = 0; i < (n ?? 9); i++) {
    const x = r() * W, y = 120 + r() * 950, rr = 18 + r() * 40;
    gloss(x + Math.sin(t * 0.8 + i) * 18, y + Math.cos(t * 0.9 + i) * 22, rr, cols[i % 4], false);
  }
}
function floorCandy(y, c) { ctx.fillStyle = c || PAL.d; ctx.fillRect(-200, y, W + 400, H); line(-200, y, W + 200, y, INK, 7);
  for (let i = 0; i < 9; i++) { rrect(-40 + i * 140, y + 40, 90, 26, 13); ctx.fillStyle = 'rgba(255,255,255,0.45)'; ctx.fill(); } }
function pen(x, y, len, rot, c) {
  save(() => { ctx.translate(x, y); ctx.rotate(rot || 0);
    rrect(-len / 2, -16, len, 32, 16); path(c || PAL.b, INK, 6);
    ctx.beginPath(); ctx.moveTo(len / 2, -14); ctx.lineTo(len / 2 + 38, 0); ctx.lineTo(len / 2, 14); ctx.closePath(); path(PAL.light, INK, 5);
    rrect(-len / 2 + 20, -22, 70, 12, 6); path(PAL.c, INK, 4);
  });
}
// gummy bear: ears behind the body, optional pen/chopsticks across the mouth
function bear(x, y, s, o = {}) {
  Object.assign(CAST.gumbo, { body: PAL.a, belly: PAL.light, hair: PAL.a }); Object.assign(CAST.lolly, { body: PAL.b, belly: PAL.light, hair: PAL.c });
  save(() => { ctx.translate(x, y); ctx.scale(s * (o.flip ? -1 : 1), s); ctx.rotate(o.tilt || 0);
    const bob = Math.sin((o.t || 0) * 6 + 5) * 4;
    for (const sd of [-1, 1]) { circle(sd * 92, -292 + bob, 42); path(PAL.a, INK, 8); circle(sd * 92, -292 + bob, 20); path(PAL.c, null); }
  });
  bean('gumbo', x, y, s, o);
  if (o.pen) pen(x, y - 182 * s, 260 * s, 0, PAL.b);
}
function lolly(x, y, s, o = {}) {
  Object.assign(CAST.lolly, { body: PAL.b, belly: PAL.light, hair: PAL.c });
  bean('lolly', x, y, s, o);
  // lollipop swirl on a stick in the hand (right)
  if (o.pop !== false) save(() => { const a = (o.ra ?? 20) * Math.PI / 180; const hx = x + (82 + Math.sin(a) * 95) * s * (o.flip ? -1 : 1), hy = y + (-150 + Math.cos(a) * 95) * s;
    line(hx, hy, hx + 10, hy - 120 * s, PAL.light, 10); gloss(hx + 10, hy - 150 * s, 44 * s, PAL.c);
    ctx.beginPath(); for (let i = 0; i < 40; i++) { const aa = i * 0.45 + (o.t || 0) * 2, rr = i * 1.0 * s; ctx.lineTo(hx + 10 + Math.cos(aa) * rr, hy - 150 * s + Math.sin(aa) * rr); } path(null, PAL.a, 5); });
}
// big gummy face close-up (cx, cy centre, R radius). o.smile 0..1, o.sticks, o.crinkle, o.pen
function bigFace(cx, cy, R, o = {}) {
  for (const sd of [-1, 1]) { circle(cx + sd * R * 0.72, cy - R * 0.72, R * 0.3); path(PAL.a, INK, 10); circle(cx + sd * R * 0.72, cy - R * 0.72, R * 0.15); path(PAL.c, null); }
  gloss(cx, cy, R, PAL.a);
  const sm = o.smile ?? 0, ey = cy - R * 0.18;
  for (const sd of [-1, 1]) {
    const ex = cx + sd * R * 0.36;
    if (o.crinkle) { ctx.beginPath(); ctx.arc(ex, ey + 18, R * 0.13, Math.PI * 1.1, Math.PI * 1.9); path(null, INK, 12);
      for (let j = 0; j < 3; j++) line(ex + sd * R * 0.16, ey + 10 + (j - 1) * 22, ex + sd * R * 0.25, ey + 4 + (j - 1) * 30, INK, 6); }
    else { ell(ex, ey, R * 0.11, R * 0.14); path('#fff', INK, 8); circle(ex + (o.look || 0) * 10, ey + 6, R * 0.055); ctx.fillStyle = INK; ctx.fill(); }
    ell(ex + sd * R * 0.12, ey + R * 0.3, R * 0.1, R * 0.05); ctx.fillStyle = 'rgba(255,255,255,0.45)'; ctx.fill();
  }
  const my = cy + R * 0.32, mw = lerp(R * 0.22, R * 0.46, sm);
  ctx.beginPath(); ctx.moveTo(cx - mw, my - sm * 22); ctx.quadraticCurveTo(cx, my + lerp(4, R * 0.3, sm), cx + mw, my - sm * 22);
  if (sm > 0.3) { ctx.closePath(); path(PAL.dark, INK, 9); rrect(cx - mw * 0.75, my - sm * 14, mw * 1.5, R * 0.08, 10); path('#fff', INK, 4); }
  else path(null, INK, 10);
  if (o.sticks) for (const dy of [-6, 6]) save(() => { ctx.translate(cx, my - 4 + dy); ctx.rotate(dy * 0.004);
    const L = R * 1.6 * o.sticks; rrect(-L / 2, -9, L, 18, 9); path('#e0b37a', INK, 5); });
  if (o.pen) pen(cx, my - 6, R * 1.5, 0.03, PAL.b);
}
function heartRate(x, y, w, h, calm, t, c) {
  glossRect(x - 20, y - 20, w + 40, h + 40, 34, PAL.light);
  ctx.beginPath();
  for (let i = 0; i <= 120; i++) { const px = x + w * i / 120, ph = (i / 120) * 6 + t * 1.5, f = lerp(1, 0.45, calm);
    const beat = ((ph * f * 3) % 1); const spike = beat < 0.06 ? -h * 0.42 : beat < 0.1 ? h * 0.2 : 0;
    ctx.lineTo(px, y + h / 2 + spike * lerp(1, 0.5, calm)); }
  path(null, c || PAL.a, 9);
}

Object.assign(SCENES, {
  hook(u, k, d, t) {
    candyBg(PAL.bg1, PAL.bg2, 1, t, 10);
    // big STRESSED? candy sign bouncing in
    save(() => { const p = backOut(clamp(k * 3)); ctx.translate(540, 360); ctx.scale(p, p); ctx.rotate(-0.06 + Math.sin(t * 9) * 0.02);
      glossRect(-330, -95, 660, 190, 95, PAL.c); text('STRESSED?', 0, 5, 104, PAL.dark, 'Fredoka', null); });
    // giant pen flying into the bear's mouth
    const pk = easeOut(ss(0.3, 0.7, k));
    if (k < 0.7) pen(lerp(1300, 540, pk), lerp(620, 1795 - 182 * 1.35, pk), 350, lerp(-0.8, 0, pk), PAL.b);
    const shake = k < 0.4 ? Math.sin(t * 60) * 8 : 0;
    bear(540 + shake, 1795, 1.35, { t, eyes: k < 0.7 ? 'wide' : 'happy', mouth: k < 0.7 ? 'o' : 'flat', la: k < 0.4 ? 150 : 30, ra: k < 0.4 ? 150 : 30, pen: k >= 0.7, worry: k < 0.5 });
    if (k > 0.7) for (let i = 0; i < 4; i++) sparkle(330 + i * 140, 980 + Math.sin(t * 4 + i) * 20, 28, t + i);
    if (k > 0.75) sign('RIGHT NOW', 540, 700, { size: 70, fill: PAL.d, color: PAL.dark, rot: 0.05, r: 50 });
  },
  lab(u, k, d, t) {
    candyBg(PAL.bg2, PAL.light, 2, t, 6);
    floorCandy(1560, PAL.d);
    // candy lab: glossy flasks + sign
    glossRect(120, 220, 840, 150, 70, PAL.b); text('STRESS LAB', 540, 300, 88, PAL.light, 'Fredoka', INK, 10);
    for (let i = 0; i < 3; i++) { const fx = 230 + i * 300, fy = 760;
      ctx.beginPath(); ctx.moveTo(fx - 30, fy - 220); ctx.lineTo(fx - 30, fy - 120); ctx.lineTo(fx - 110, fy); ctx.lineTo(fx + 110, fy); ctx.lineTo(fx + 30, fy - 120); ctx.lineTo(fx + 30, fy - 220); ctx.closePath(); path('rgba(255,255,255,0.6)', INK, 7);
      ctx.beginPath(); ctx.moveTo(fx - 75, fy - 55); ctx.lineTo(fx - 110, fy); ctx.lineTo(fx + 110, fy); ctx.lineTo(fx + 75, fy - 55); ctx.closePath(); path([PAL.a, PAL.c, PAL.d][i], INK, 5);
      for (let b = 0; b < 3; b++) gloss(fx + (b - 1) * 20, fy - 80 - ((u * 120 + b * 50 + i * 30) % 160), 12, PAL.light, false); }
    // stress meter rising
    const lv = easeOut(clamp(k * 1.3));
    glossRect(880, 840, 110, 380 - 0, 40, PAL.light);
    rrect(905, 1200 - 330 * lv, 60, 330 * lv, 30); path(lv > 0.6 ? PAL.a : PAL.c, null);
    lolly(300, 1795, 1.15, { t, eyes: 'happy', mouth: 'grin', ra: 150, la: 30, talk: true });
    bear(700, 1795, 1.0, { t, eyes: 'wide', mouth: 'o', worry: true, la: 40, ra: 40, flip: true });
    if (k > 0.55) save(() => { const p = backOut((k - 0.55) * 4); ctx.translate(420, 1000); ctx.scale(p, p); sign('ON PURPOSE', 0, 0, { size: 62, fill: PAL.c, color: PAL.dark, rot: -0.07 }); });
  },
  tasks(u, k, d, t) {
    // split screen: mirror star tracing (top) + ice water (bottom)
    sky(PAL.bg1, PAL.bg1); save(() => { ctx.fillStyle = PAL.bg2; ctx.fillRect(0, 960, W, 960); }); line(0, 960, W, 960, INK, 10);
    // top: mirror
    glossRect(300, 180, 480, 560, 40, PAL.b);
    rrect(330, 210, 420, 500, 24); path('#eaf6ff', INK, 5);
    ctx.beginPath(); for (let i = 0; i <= 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, r = i % 2 ? 80 : 190; ctx.lineTo(540 + Math.cos(a) * r, 460 + Math.sin(a) * r); } ctx.closePath(); path(null, PAL.dark, 6);
    ctx.beginPath(); const tk = clamp(k * 1.8);
    for (let i = 0; i <= 60 * tk; i++) { const s = i / 6, a = -Math.PI / 2 + s * Math.PI / 5, r = (Math.floor(s) % 2 ? 190 : 80) + (s % 1) * 0, w = Math.sin(i * 1.7) * 16;
      const j = Math.floor(s), f = s - j; const a0 = -Math.PI / 2 + j * Math.PI / 5, a1 = a0 + Math.PI / 5, r0 = j % 2 ? 80 : 190, r1 = j % 2 ? 190 : 80;
      ctx.lineTo(540 + lerp(Math.cos(a0) * r0, Math.cos(a1) * r1, f) + w, 460 + lerp(Math.sin(a0) * r0, Math.sin(a1) * r1, f) - w); }
    path(null, PAL.a, 9);
    text('STAR IN A MIRROR', 540, 840, 54, PAL.dark, 'Fredoka', PAL.light, 8);
    // bottom: ice bucket
    const by = 1500;
    glossRect(330, by - 40, 420, 320, 50, PAL.b);
    rrect(350, by - 60, 380, 60, 30); path('#d6f5ff', INK, 6);
    for (let i = 0; i < 5; i++) { save(() => { ctx.translate(390 + i * 75, by - 40 + Math.sin(t * 3 + i) * 6); ctx.rotate(i * 0.5); rrect(-28, -28, 56, 56, 12); path('rgba(255,255,255,0.85)', INK, 4); }); }
    const dip = easeOut(ss(0.4, 0.7, k)), shiv = dip > 0.5 ? Math.sin(t * 70) * 7 : 0;
    bear(860 + shiv, 1795, 0.95, { t, eyes: 'wide', mouth: dip > 0.5 ? 'frown' : 'o', la: lerp(40, 125, dip), ra: 20, worry: true, flip: true });
    if (dip > 0.5) { text('BRRR!', 860, 1050, 76, PAL.light, 'Fredoka', INK, 10); for (let i = 0; i < 3; i++) line(950 + i * 18, 1200 + i * 40, 990 + i * 18, 1220 + i * 40, PAL.b, 6); }
    if (dip > 0.5) badge('ICE WATER', 330, 1780, PAL.light, 60, -0.05);
  },
  chopsticks(u, k, d, t) {
    candyBg(PAL.bg2, PAL.bg1, 4, t, 8);
    const z = lerp(1.0, 1.08, k);
    save(() => { ctx.translate(540, 600); ctx.scale(z, z); ctx.translate(-540, -600);
      bigFace(540, 600, 360, { smile: easeOut(ss(0.25, 0.65, k)), sticks: easeOut(ss(0.05, 0.3, k)), look: Math.sin(t) }); });
    if (k > 0.6) { for (let i = 0; i < 5; i++) sparkle(160 + i * 190, 1040 + Math.sin(t * 5 + i) * 18, 30, t + i); }
    if (k > 0.3) save(() => { const p = backOut(clamp((k - 0.3) * 4)); ctx.translate(880, 1600); ctx.scale(p, p); sign('FORCED SMILE', 0, 0, { size: 54, fill: PAL.c, color: PAL.dark, rot: 0.08 }); });
    lolly(190, 1795, 0.95, { t, eyes: 'wide', mouth: 'o', ra: 160, la: 40 });
  },
  calmer(u, k, d, t) {
    candyBg(PAL.bg1, PAL.light, 5, t, 6);
    // heart monitors: neutral vs smile
    const c = easeOut(clamp(k * 1.4));
    heartRate(120, 240, 360, 200, 0.05, t, PAL.dark); text('NO SMILE', 300, 520, 52, PAL.dark, 'Fredoka', PAL.light, 8);
    heartRate(600, 240, 360, 200, c, t, PAL.a); text('SMILE', 780, 520, 60, PAL.a, 'Fredoka', INK, 8);
    // big glossy heart slowing its beat
    const beat = 1 + Math.sin(t * lerp(14, 5, c)) * lerp(0.12, 0.04, c);
    save(() => { ctx.translate(780, 790); ctx.scale(beat * 1.6, beat * 1.6); heart(0, 0, 1); ell(-22, -22, 14, 7, -0.6); ctx.fillStyle = 'rgba(255,255,255,0.7)'; ctx.fill(); });
    save(() => { ctx.translate(300, 790); const b2 = 1 + Math.sin(t * 14) * 0.12; ctx.scale(b2 * 1.3, b2 * 1.3); heart(0, 0, 1); });
    if (k > 0.5) badge('CALMER', 780, 1000, PAL.d, 64, -0.06);
    bear(300, 1795, 1.0, { t, eyes: 'normal', mouth: 'flat', la: 20, ra: 20, worry: true });
    bear(780, 1795, 1.12, { t, eyes: 'happy', mouth: 'grin', la: 20, ra: 150, flip: true });
  },
  tryit(u, k, d, t) {
    sky(PAL.c, PAL.bg1);
    sunburst(540, 600, t * 0.4, 'rgba(255,255,255,0.0)', 'rgba(255,255,255,0.35)', 16);
    // close-up, steps pop in
    const sm = easeOut(ss(0.2, 0.6, k));
    bigFace(540, 620, 330, { smile: sm, crinkle: k > 0.7 });
    const steps = ['TEETH TOGETHER', 'LIPS WIDE', 'EYES TOO'];
    steps.forEach((s, i) => { const kk = ss(0.15 + i * 0.27, 0.3 + i * 0.27, k); if (kk > 0) save(() => { ctx.translate(i % 2 ? 790 : 290, 1420 + i * 140); ctx.scale(backOut(kk), backOut(kk)); sign((i + 1) + '. ' + s, 0, 0, { size: 50, fill: [PAL.a, PAL.b, PAL.d][i], color: PAL.dark, rot: (i - 1) * 0.04 }); }); });
    if (k > 0.7) for (let i = 0; i < 3; i++) sparkle(330 + i * 210, 280 + Math.sin(t * 6 + i) * 20, 26, t + i);
  },
  inhale(u, k, d, t) {
    candyBg(PAL.bg2, PAL.bg1, 7, t * 0.4, 5);
    const g = easeOut(k);
    // breathing balloon-candy grows
    ring(540, 600, 360, k, PAL.a);
    gloss(540, 600, lerp(110, 290, g), PAL.b);
    text('IN', 540, 615, 120, PAL.light, 'Fredoka', INK, 10);
    const n = Math.min(4, 1 + Math.floor(k * 4)); text(String(n), 540, 1040, 110, PAL.dark, 'Fredoka', PAL.light, 10);
    bear(270, 1795, 1.0, { t: t * 0.5, eyes: 'happy', mouth: 'grin', la: lerp(20, 70, g), ra: lerp(20, 70, g), bounce: 0.3 });
    lolly(820, 1795, 1.0, { t: t * 0.5, eyes: 'happy', mouth: 'grin', la: lerp(20, 60, g), ra: 20, flip: true, bounce: 0.3 });
  },
  exhale(u, k, d, t) {
    candyBg(PAL.bg1, PAL.bg2, 8, t * 0.4, 5);
    const g = easeOut(k);
    ring(540, 600, 360, 1 - k, PAL.d);
    gloss(540, 600, lerp(290, 110, g), PAL.d);
    text('OUT', 540, 615, 110, PAL.dark, 'Fredoka', PAL.light, 10);
    const n = Math.min(6, 1 + Math.floor(k * 6)); text(String(n), 540, 1040, 110, PAL.dark, 'Fredoka', PAL.light, 10);
    // soft breath puffs
    for (let i = 0; i < 4; i++) { const p = ((u * 0.4 + i * 0.25) % 1); gloss(400 - p * 250, 1450 - p * 300, 20 + p * 30, 'rgba(255,255,255,0.6)', false); }
    bear(460, 1795, 1.25, { t: t * 0.5, eyes: 'happy', mouth: 'o', la: lerp(60, 20, g), ra: lerp(60, 20, g), bounce: 0.3 });
  },
  shoulders(u, k, d, t) {
    sky(PAL.light, PAL.bg2);
    floorCandy(1600, PAL.c);
    // heavy candy weights slide off shoulders and bounce on the floor
    const drop = easeOut(ss(0.25, 0.6, k)), sh = lerp(-60, 0, drop);
    for (const sd of [-1, 1]) {
      const wx = 540 + sd * lerp(140, 330, drop), wy = lerp(1795 - 330 * 1.3 + sh - 60, 1560, drop) - (drop >= 1 ? Math.abs(Math.sin(u * 8)) * 30 * Math.max(0, 1 - (k - 0.6) * 3) : 0);
      glossRect(wx - 90, wy - 70, 180, 140, 30, sd < 0 ? PAL.a : PAL.b); text('10 KG', wx, wy + 4, 48, PAL.dark, 'Fredoka', null);
    }
    save(() => { ctx.translate(540, 1795); ctx.scale(1, lerp(0.94, 1, drop)); ctx.translate(-540, -1795);
      bear(540, 1795, 1.3, { t: t * 0.6, eyes: drop > 0.5 ? 'happy' : 'normal', mouth: 'grin', la: lerp(100, 15, drop), ra: lerp(100, 15, drop), bounce: 0.4 }); });
    if (k > 0.6) { text('Ahh...', 540, 400, 120, PAL.a, 'Fredoka', INK, 12); for (let i = 0; i < 3; i++) heart(300 + i * 240, 620 + Math.sin(t * 3 + i) * 20, 0.8); }
  },
  dial(u, k, d, t) {
    candyBg(PAL.bg2, PAL.light, 9, t, 6);
    // the face as a volume dial: STRESS knob turning down
    const a = lerp(1.1, -1.1, easeOut(ss(0.45, 0.9, k)));
    save(() => { ctx.translate(540, 620);
      for (let i = 0; i <= 10; i++) { const aa = -Math.PI / 2 + lerp(-1.3, 1.3, i / 10); line(Math.cos(aa) * 330, Math.sin(aa) * 330, Math.cos(aa) * 380, Math.sin(aa) * 380, i > 6 ? PAL.a : PAL.dark, 12); }
      ctx.rotate(a);
      bigFace(0, 0, 270, { smile: easeOut(ss(0.3, 0.8, k)), crinkle: k > 0.8 });
      ctx.beginPath(); ctx.moveTo(-26, -300); ctx.lineTo(0, -350); ctx.lineTo(26, -300); ctx.closePath(); path(PAL.c, INK, 6); });
    text('STRESS', 540, 160, 74, PAL.dark, 'Fredoka', PAL.light, 8);
    text('HIGH', 900, 330, 52, PAL.a, 'Fredoka', INK, 6); text('LOW', 180, 330, 52, PAL.d, 'Fredoka', INK, 6);
    lolly(880, 1795, 1.05, { t, eyes: 'happy', mouth: 'grin', la: 150, ra: 20, flip: true, talk: true });
    if (k > 0.85) badge('TURN IT DOWN', 420, 1500, PAL.c, 60, -0.05);
  },
  loop(u, k, d, t) {
    candyBg(PAL.bg1, PAL.a, 10, t, 12);
    // pile of to-do candies falling, bear swamped, then reaches for the pen
    for (let i = 0; i < 9; i++) { const r = rnd(i + 20); const fy = Math.min(lerp(-200, 900 + r() * 200, easeOut(clamp(k * 1.5 - i * 0.06))), 1100);
      const gx = 60 + r() * 780; glossRect(gx, fy, 220, 90, 30, [PAL.b, PAL.c, PAL.d][i % 3]); text(['EMAIL', 'BILLS', 'DEADLINE'][i % 3], gx + 110, fy + 48, 40, PAL.dark, 'Fredoka', null); }
    const sh = Math.sin(t * 40) * 6 * (1 - k);
    bear(450 + sh, 1795, 1.25, { t, eyes: 'wide', mouth: 'o', worry: true, la: 150, ra: lerp(40, 120, k) });
    pen(800, lerp(1100, 1400, easeOut(k)), 300, -0.4 + Math.sin(t * 3) * 0.05, PAL.b);
    sparkle(860, 1300, 30, t);
  },
});
