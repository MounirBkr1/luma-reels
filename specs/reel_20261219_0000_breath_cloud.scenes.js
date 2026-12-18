// Why your breath turns into a cloud in winter. Look: space-cartoon (purple cosmos, ringed planets, icy moon).
// New cast for this reel only: Glim, an orange blob alien with two bobbing antennae and a pink beanie,
// and Vex, a cyan spotted space-mouse with round ears and a yellow scarf.
CAST.glim = { body: PAL.a, belly: PAL.c, hat: 'beanie', hatColor: PAL.d, shape: 'blob' };
CAST.vex = { body: PAL.b, belly: PAL.light, hat: 'none', shape: 'blob', pattern: 'spots' };

// ---- helpers ----
function cosmos(t, top = PAL.dark, bot = PAL.bg2, seed = 7) {
  sky(top, bot);
  const r = rnd(seed);
  for (let i = 0; i < 70; i++) {
    const x = r() * W, y = r() * H * 0.85, s = 2 + r() * 5, tw = 0.5 + 0.5 * Math.sin(t * (2 + r() * 3) + i);
    ctx.globalAlpha = 0.35 + 0.65 * tw; circle(x, y, s); ctx.fillStyle = i % 9 === 0 ? PAL.c : PAL.light; ctx.fill(); ctx.globalAlpha = 1;
  }
}
function ringed(x, y, r, col, t, ringCol = PAL.c) {
  save(() => {
    ctx.translate(x, y); ctx.rotate(-0.35 + Math.sin(t * 0.6) * 0.05);
    ctx.beginPath(); ctx.ellipse(0, 0, r * 1.8, r * 0.42, 0, Math.PI, Math.PI * 2); path(null, ringCol, 14);
    circle(0, 0, r); path(col, INK, 7);
    save(() => { circle(0, 0, r); ctx.clip(); for (let i = -2; i <= 2; i++) { ell(0, i * r * 0.38, r * 1.2, r * 0.09); ctx.fillStyle = 'rgba(255,255,255,0.18)'; ctx.fill(); } });
    ctx.beginPath(); ctx.ellipse(0, 0, r * 1.8, r * 0.42, 0, 0, Math.PI); path(null, ringCol, 14);
  });
}
function iceGround(y, t) {
  ctx.beginPath(); ctx.moveTo(-200, y + 40); ctx.quadraticCurveTo(W / 2, y - 60, W + 200, y + 40); ctx.lineTo(W + 200, H + 200); ctx.lineTo(-200, H + 200); ctx.closePath();
  path('#dff3ff', INK, 8);
  const r = rnd(11);
  for (let i = 0; i < 6; i++) { ell(80 + r() * 920, y + 120 + r() * 320, 50 + r() * 50, 14 + r() * 10); path('#bfe6f7', INK, 4); }
  for (let i = 0; i < 18; i++) { const sx = (r() * W + t * 18) % W, sy = (r() * y + t * (60 + r() * 50)) % y; circle(sx, sy, 3 + r() * 3); ctx.fillStyle = PAL.light; ctx.fill(); }
}
// breath puff: soft white cloud, alpha fades
function puff(x, y, s, a = 1, t = 0) {
  if (s <= 0.01 || a <= 0.01) return;
  save(() => {
    ctx.translate(x, y); ctx.scale(s, s); ctx.globalAlpha = a;
    const blobs = [[-60, 10, 55], [-10, -30, 70], [55, -5, 58], [95, 25, 40], [10, 30, 60], [-95, 30, 36]];
    ctx.beginPath(); blobs.forEach(([bx, by, br], i) => { const w = br + Math.sin(t * 3 + i) * 4; ctx.moveTo(bx + w, by); ctx.arc(bx, by, w, 0, Math.PI * 2); });
    ctx.fillStyle = PAL.light; ctx.fill(); ctx.lineWidth = 5 / s; ctx.strokeStyle = 'rgba(76,201,240,0.7)'; ctx.stroke();
    ctx.beginPath(); blobs.forEach(([bx, by, br]) => { ctx.moveTo(bx + br * 0.8, by); ctx.arc(bx, by, br * 0.8, 0, Math.PI * 2); }); ctx.fillStyle = PAL.light; ctx.fill();
    ell(-20, -45, 30, 12); ctx.fillStyle = 'rgba(76,201,240,0.25)'; ctx.fill();
  });
}
// a breath stream from a mouth: trail of small puffs leading to a big one
function exhale(mx, my, tx, ty, k, t, big = 2) {
  for (let i = 0; i < 4; i++) { const f = clamp(k * 1.4 - i * 0.12); if (f <= 0) continue; const q = i / 4; puff(lerp(mx, tx, q * f), lerp(my, ty, q * f) - Math.sin(q * 3) * 30, 0.25 + q * 0.35 * f, 0.9, t + i); }
  puff(lerp(mx, tx, easeOut(k)), lerp(my, ty, easeOut(k)), lerp(0.2, big, easeOut(k)), 1, t);
}
function antennae(x, feet, s, t, o = {}) {
  save(() => { ctx.translate(x, feet + Math.sin(t * 6 + 4) * 4 * s); ctx.scale(s * (o.flip ? -1 : 1), s);
    for (const sd of [-1, 1]) { const wob = Math.sin(t * 5 + sd) * 12; ctx.beginPath(); ctx.moveTo(sd * 30, -330); ctx.quadraticCurveTo(sd * 50 + wob, -400, sd * 70 + wob, -440); path(null, INK, 8); circle(sd * 70 + wob, -445, 18); path(PAL.c, INK, 6); }
  });
}
function mouseEars(x, feet, s, t, o = {}) {
  save(() => { ctx.translate(x, feet + Math.sin(t * 6 + 3) * 4 * s); ctx.scale(s * (o.flip ? -1 : 1), s);
    for (const sd of [-1, 1]) { circle(sd * 92, -300, 52); path(PAL.b, INK, 7); circle(sd * 92, -300, 30); path(PAL.d, null); }
    // scarf
    ell(0, -128, 108, 26); path(PAL.c, INK, 6);
    save(() => { ctx.translate(55, -120); ctx.rotate(0.25 + Math.sin(t * 4) * 0.12); rrect(-18, 0, 36, 95, 10); path(PAL.c, INK, 6); });
  });
}
function glim(x, feet, s, t, o = {}) { bean('glim', x, feet, s, { t, ...o }); antennae(x, feet, s, t, o); }
function vex(x, feet, s, t, o = {}) { bean('vex', x, feet, s, { t, ...o }); mouseEars(x, feet, s, t, o); }
const mouthY = (feet, s) => feet - 173 * s;
function jar(cx, by, w, h, fill, n, t, label, seed) {
  rrect(cx - w / 2, by - h, w, h, 34); path('rgba(248,249,250,0.18)', INK, 9);
  save(() => { rrect(cx - w / 2, by - h, w, h, 34); ctx.clip(); const r = rnd(seed);
    for (let i = 0; i < n; i++) { const dx = cx - w / 2 + 30 + r() * (w - 60), dy = by - 30 - r() * (h - 60) * fill + Math.sin(t * 3 + i) * 6; circle(dx, dy, 16); path(PAL.b, INK, 4); circle(dx - 5, dy - 5, 4); ctx.fillStyle = PAL.light; ctx.fill(); } });
  sign(label, cx, by + 70, { size: 54, fill: PAL.dark, color: PAL.light });
}
function thermo(x, y, k, col) { rrect(x - 26, y - 220, 52, 240, 26); path(PAL.light, INK, 7); circle(x, y + 30, 44); path(col, INK, 7); rrect(x - 12, y - 200 + 200 * (1 - k), 24, 200 * k + 30, 12); path(col, null); }

Object.assign(SCENES, {
  hook(u, k, d, t) {
    cosmos(t); ringed(860, 330, 110, PAL.d, t); iceGround(1480, t);
    glim(330, 1795, 1.3, t, { eyes: 'happy', mouth: 'o', la: 30, ra: 40 });
    exhale(330 + 70, mouthY(1795, 1.3), 560, 640, ss(0.05, 0.75, k), t, 2.6);
    if (k > 0.6) badge('WOW!', 560 + 260, 520, PAL.c, 110 * backOut(clamp((k - 0.6) * 4)), 0.15);
  },
  summer(u, k, d, t) {
    const sp = easeOut(clamp(k * 2.5));
    // left half: winter moon
    save(() => { ctx.beginPath(); ctx.rect(0, 0, W / 2, H); ctx.clip();
      cosmos(t, PAL.dark, PAL.bg2, 3); iceGround(1480, t);
      glim(270, 1795, 1.0, t, { mouth: 'o', la: 20, ra: 20 });
      puff(380, 1300 - 300 * ((t * 0.7) % 1), 0.8 + ((t * 0.7) % 1), 1 - ((t * 0.7) % 1), t);
      sign('WINTER', 270, 300, { size: 64, fill: PAL.b, color: PAL.dark });
    });
    // right half: hot desert planet slides in
    save(() => { ctx.translate((1 - sp) * W / 2, 0); ctx.beginPath(); ctx.rect(W / 2, 0, W / 2, H); ctx.clip();
      sky(PAL.d, PAL.a); circle(820, 560, 150 + Math.sin(t * 4) * 8); path(PAL.c, INK, 8);
      for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2 + t * 0.5; line(820 + Math.cos(a) * 180, 560 + Math.sin(a) * 180, 820 + Math.cos(a) * 230, 560 + Math.sin(a) * 230, PAL.c, 12); }
      ctx.beginPath(); ctx.moveTo(W / 2, 1500); ctx.quadraticCurveTo(820, 1430, W + 50, 1500); ctx.lineTo(W + 50, H); ctx.lineTo(W / 2, H); ctx.closePath(); path('#ffb347', INK, 8);
      vex(810, 1795, 1.0, t, { mouth: 'flat', eyes: 'normal', la: 150, ra: 30 });
      for (let i = 0; i < 3; i++) { const dy = (t * 120 + i * 40) % 120; ell(880 + i * 25, 1450 + dy, 8, 13); path(PAL.b, INK, 4); }
      sign('SUMMER', 810, 300, { size: 64, fill: PAL.c, color: PAL.dark });
      if (k > 0.45) badge('...?', 810, 900, PAL.light, 120, -0.1);
    });
    line(W / 2, 0, W / 2, H, INK, 14);
  },
  question(u, k, d, t) {
    cosmos(t, PAL.bg1, PAL.bg2, 21); ringed(170, 260, 70, PAL.b, t, PAL.d);
    const z = lerp(1.6, 2.6, easeOut(k));
    puff(540, 650, z, 1, t);
    text('?', 540, 640 + Math.sin(t * 5) * 10, 230 * backOut(clamp(k * 3)), PAL.d, 'Fredoka', INK, 16);
    // magnifying glass sweeping
    const mx = 540 + Math.sin(t * 2.2) * 260, my = 700 + Math.cos(t * 2.2) * 90;
    save(() => { line(mx + 90, my + 90, mx + 190, my + 190, INK, 34); line(mx + 90, my + 90, mx + 190, my + 190, PAL.a, 20); circle(mx, my, 120); path('rgba(254,228,64,0.18)', INK, 12); });
    vex(540, 1795, 1.25, t, { mouth: 'o', eyes: 'wide', la: 165, ra: 25, look: Math.sin(t * 2.2) });
  },
  vapor(u, k, d, t) {
    cosmos(t, PAL.dark, PAL.bg1, 33);
    // warm breath stream from a big close-up Glim on the left
    save(() => { ctx.beginPath(); ctx.moveTo(150, 640); ctx.bezierCurveTo(400, 480, 700, 860, 1150, 600); ctx.lineTo(1150, 860); ctx.bezierCurveTo(700, 1060, 400, 700, 150, 860); ctx.closePath();
      ctx.fillStyle = 'rgba(255,158,0,0.25)'; ctx.fill(); ctx.setLineDash([24, 18]); ctx.lineDashOffset = -t * 80; ctx.lineWidth = 6; ctx.strokeStyle = PAL.a; ctx.stroke(); ctx.setLineDash([]); });
    const r = rnd(4);
    for (let i = 0; i < 36; i++) { const ph = (r() + t * 0.25) % 1, x = 160 + ph * 980, y = 750 + Math.sin(ph * 6 + r() * 6) * 90 + (r() - 0.5) * 120;
      ctx.globalAlpha = 0.35 + 0.25 * Math.sin(t * 4 + i); circle(x, y, 10); path(null, PAL.light, 4); ctx.globalAlpha = 1; }
    const pop = backOut(clamp((k - 0.15) * 3));
    if (pop > 0) save(() => { ctx.translate(700, 430); ctx.scale(pop, pop); ctx.rotate(-0.06); sign('INVISIBLE', 0, 0, { size: 74, fill: PAL.d, color: PAL.light }); });
    thermo(940, 300, ss(0, 0.6, k), PAL.a);
    text('WARM', 940, 70, 56, PAL.a, 'Fredoka', INK, 10);
    glim(150, 1795, 1.35, t, { mouth: 'o', eyes: 'normal', la: 20, ra: 60, flip: false });
    text('H₂O', 640 + Math.sin(t * 2) * 30, 1010, 64, PAL.b, 'Fredoka', INK, 10);
  },
  buckets(u, k, d, t) {
    cosmos(t, PAL.bg1, PAL.dark, 41);
    // top-down feel: two tanks on a space-station floor
    ctx.fillStyle = PAL.bg2; ctx.fillRect(-200, 1080, W + 400, 1100); line(-200, 1080, W + 200, 1080, INK, 8);
    for (let i = 0; i < 8; i++) line(i * 160 - 40 + (t * 20 % 160), 1080, i * 160 - 200, H, 'rgba(255,255,255,0.12)', 5);
    jar(330, 900, 400, 560, ss(0, 0.5, k), 34, t, 'WARM AIR', 2);
    jar(800, 900, 210, 230, ss(0.4, 0.9, k), 3, t, 'COLD AIR', 8);
    thermo(330, 220, 0.85, PAL.a); thermo(800, 470, 0.15, PAL.b);
    vex(330, 1795, 1.05, t, { mouth: 'grin', la: 150, ra: 20 });
    glim(800, 1795, 1.05, t, { mouth: 'frown', brow: -1, la: 20, ra: 40 });
  },
  overflow(u, k, d, t) {
    cosmos(t, PAL.dark, PAL.bg2, 52); iceGround(1480, t);
    const tilt = ss(0, 0.35, k) * 1.1;
    save(() => { ctx.translate(300, 520); ctx.rotate(tilt); rrect(-160, -220, 320, 400, 30); path('rgba(255,158,0,0.25)', INK, 9); sign('BREATH', 0, 0, { size: 50, fill: PAL.a, color: PAL.dark }); });
    // stream of droplets into the tiny cold cup
    if (k > 0.25) { const r = rnd(9); for (let i = 0; i < 16; i++) { const ph = (t * 1.6 + r()) % 1; circle(lerp(470, 700, ph), lerp(560, 760, ph * ph) , 12); path(PAL.b, INK, 4); } }
    rrect(640, 760, 200, 220, 20); path('rgba(76,201,240,0.25)', INK, 9);
    ctx.fillStyle = PAL.b; ctx.fillRect(648, 768 + 200 * (1 - ss(0.25, 0.55, k)), 184, 200 * ss(0.25, 0.55, k));
    if (k > 0.55) { const r = rnd(14); for (let i = 0; i < 14; i++) { const ph = (t * 1.3 + r()) % 1, sd = i % 2 ? 1 : -1; circle(740 + sd * (110 + ph * 160), 770 + ph * ph * 260 - Math.sin(ph * 3) * 80, 11); path(PAL.b, INK, 4); } }
    const pop = backOut(clamp((k - 0.55) * 3));
    if (pop > 0) save(() => { ctx.translate(760, 330); ctx.scale(pop, pop); ctx.rotate(0.08); sign('TOO MUCH!', 0, 0, { size: 80, fill: PAL.d, color: PAL.light }); });
    sign('COLD', 740, 1030, { size: 50, fill: PAL.b, color: PAL.dark });
    glim(260, 1795, 1.1, t, { mouth: 'o', eyes: 'wide', la: 120, ra: 160 });
    vex(820, 1795, 1.0, t, { mouth: 'o', eyes: 'wide', la: 170, ra: 170, flip: true, hop: k > 0.6 });
  },
  droplets(u, k, d, t) {
    sky(PAL.bg2, PAL.dark);
    // giant microscope view
    circle(540, 640, 430); path(PAL.dark, INK, 14); circle(540, 640, 405); path(null, PAL.b, 8);
    save(() => { circle(540, 640, 400); ctx.clip();
      const r = rnd(17), cl = [[400, 520], [660, 480], [520, 760], [720, 760], [360, 780]];
      const g = ss(0.1, 0.8, k);
      for (let i = 0; i < 60; i++) { const sx = 140 + r() * 800, sy = 240 + r() * 800, c = cl[i % 5]; const x = lerp(sx, c[0] + Math.cos(i) * 30 * (1 - g * 0.5), g) + Math.sin(t * 3 + i) * 6, y = lerp(sy, c[1] + Math.sin(i) * 30 * (1 - g * 0.5), g);
        circle(x, y, lerp(7, 4, g)); ctx.fillStyle = 'rgba(248,249,250,0.6)'; ctx.fill(); }
      cl.forEach(([x, y], i) => { const s = backOut(clamp((k - 0.45 - i * 0.05) * 4)); if (s > 0) { circle(x, y + Math.sin(t * 3 + i) * 8, 58 * s); path(PAL.b, INK, 6); circle(x - 18 * s, y - 18 * s, 14 * s); ctx.fillStyle = PAL.light; ctx.fill(); } });
    });
    if (k > 0.6) badge('x 1,000,000', 540, 1000, PAL.c, 84, -0.05);
    vex(220, 1795, 1.15, t, { mouth: 'grin', eyes: 'wide', la: 160, ra: 30 }); glim(860, 1795, 1.15, t, { mouth: 'o', eyes: 'wide', ra: 160, flip: true });
  },
  mirror(u, k, d, t) {
    // space-station bathroom: porthole with stars, a mirror fogging over
    room(PAL.bg2, PAL.dark, 1500);
    circle(160, 300, 110); path(PAL.dark, INK, 10); save(() => { circle(160, 300, 100); ctx.clip(); cosmos(t, PAL.dark, PAL.bg1, 61); });
    rrect(330, 220, 540, 760, 40); path('#a5e4f7', INK, 12);
    save(() => { rrect(330, 220, 540, 760, 40); ctx.clip(); line(380, 300, 520, 200, 'rgba(255,255,255,0.6)', 30);
      bean('vex', 600, 1150, 0.95, { t, mouth: 'smile', flip: true }); mouseEars(600, 1150, 0.95, t, { flip: true });
      ctx.fillStyle = `rgba(248,249,250,${0.92 * ss(0.05, 0.6, k)})`; ctx.fillRect(330, 220, 540, 760);
      if (k > 0.65) { ctx.lineWidth = 16; ctx.strokeStyle = 'rgba(76,201,240,0.8)'; ctx.lineCap = 'round'; ctx.beginPath(); ctx.arc(600, 560, 110, 0.15 * Math.PI, 0.15 * Math.PI + 0.7 * Math.PI * ss(0.65, 0.95, k)); ctx.stroke(); circle(555, 500, 14); ctx.fillStyle = 'rgba(76,201,240,0.8)'; if (k > 0.7) ctx.fill(); circle(645, 500, 14); if (k > 0.75) ctx.fill(); }
    });
    // shower steam rising
    for (let i = 0; i < 5; i++) { const ph = (t * 0.35 + i / 5) % 1; puff(120 + i * 30 + Math.sin(t + i) * 40, 1450 - ph * 900, 0.6 + ph * 0.8, (1 - ph) * 0.8, t + i); }
    sign('HOT SHOWER', 190, 1000, { size: 46, fill: PAL.a, color: PAL.dark, rot: -0.08 });
    vex(760, 1795, 1.25, t, { mouth: 'grin', la: 30, ra: 150 + Math.sin(t * 8) * 15, flip: true });
  },
  sky(u, k, d, t) {
    cosmos(t, PAL.dark, PAL.bg1, 72);
    // big blue planet seen from orbit, its clouds swirling
    const R = 470 * lerp(0.85, 1, easeOut(k));
    circle(540, 1500, R + 30); ctx.fillStyle = 'rgba(76,201,240,0.25)'; ctx.fill();
    circle(540, 1500, R); path(PAL.b, INK, 10);
    save(() => { circle(540, 1500, R); ctx.clip(); for (let i = 0; i < 7; i++) puff(((i * 230 + t * 60) % 1500) - 200, 1120 + (i % 3) * 110, 0.9 + (i % 2) * 0.4, 1, t + i); });
    // rocket flying by
    save(() => { ctx.translate(-150 + ((t * 260) % 1400), 300 + Math.sin(t) * 40); ctx.rotate(Math.PI / 2 - 0.2);
      rrect(-35, -90, 70, 160, 35); path(PAL.light, INK, 7); circle(0, -30, 18); path(PAL.b, INK, 5); ctx.beginPath(); ctx.moveTo(-20, 70); ctx.lineTo(0, 120 + Math.sin(t * 30) * 15); ctx.lineTo(20, 70); path(PAL.a, INK, 5); });
    puff(220, 640, 0.7 * backOut(clamp(k * 3)), 1, t);
    text('your breath', 220, 760, 44, PAL.light, 'Fredoka', INK, 8);
    if (k > 0.3) arrow(360, 640, 700 - 40 * (1 - ss(0.3, 0.6, k)), 620, PAL.c);
    puff(840, 600, 1.4 * backOut(clamp((k - 0.4) * 3)), 1, t);
    text('a cloud', 840, 790, 44, PAL.light, 'Fredoka', INK, 8);
    if (k > 0.6) badge('SAME!', 540, 420, PAL.c, 120, -0.08);
  },
  vanish(u, k, d, t) {
    cosmos(t, PAL.bg2, PAL.dark, 83); ringed(880, 260, 80, PAL.a, t, PAL.b); iceGround(1480, t);
    const f = 1 - ss(0.15, 0.85, k);
    puff(540, 640, 2.4 * (0.4 + 0.6 * f), f, t);
    const r = rnd(5);
    for (let i = 0; i < 22; i++) { const ph = clamp(k * 1.3 - r() * 0.3); const a = r() * Math.PI * 2, dist = 120 + ph * 420; ctx.globalAlpha = (1 - ph) * 0.9; circle(540 + Math.cos(a) * dist, 640 + Math.sin(a) * dist * 0.7, 9); ctx.fillStyle = PAL.light; ctx.fill(); ctx.globalAlpha = 1; }
    if (k > 0.75) { for (let i = 0; i < 4; i++) sparkle(400 + i * 95, 560 + (i % 2) * 120, 40, t + i); badge('POOF!', 540, 640, PAL.d, 130 * backOut(clamp((k - 0.75) * 5)), 0.1); }
    glim(380, 1795, 1.15, t, { mouth: 'o', eyes: 'wide', ra: 150, la: 20, look: 1 }); vex(760, 1795, 1.1, t, { mouth: 'grin', la: 170, ra: 170, flip: true, hop: k > 0.8 });
  },
  loop(u, k, d, t) {
    cosmos(t, PAL.dark, PAL.bg2, 7); ringed(860, 330, 110, PAL.d, t); iceGround(1480, t);
    vex(820, 1795, 1.05, t, { mouth: 'grin', eyes: 'happy', la: 20, ra: 160, flip: true });
    glim(330, 1795, 1.3, t, { mouth: k < 0.4 ? 'flat' : 'o', la: 30, ra: 40 });
    exhale(330 + 70, mouthY(1795, 1.3), 560, 640, ss(0.45, 1, k), t, 2.0);
  },
});
