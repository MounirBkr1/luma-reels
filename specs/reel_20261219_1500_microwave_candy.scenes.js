// How a melted candy bar led to the microwave oven (Percy Spencer, Raytheon, 1945).
// Look: engineering blueprint (blue grid paper, white line drawings, measurement arrows, technical labels).
// New cast for this reel only: Percy, a pale-cyan pear-shaped engineer with round glasses and a cream quiff,
// Mate, a striped yellow pear-shaped lab coworker in a hard hat, and Choco, a walking candy bar with a face.
CAST.percy = { body: PAL.b, belly: PAL.light, hat: 'none', hair: PAL.a, glasses: true, shape: 'pear' };
CAST.mate = { body: PAL.c, belly: PAL.a, hat: 'hard', pattern: 'stripes', shape: 'pear' };

// ---------- blueprint helpers ----------
function grid(t, ox = 0, oy = 0, c1 = PAL.bg1, c2 = PAL.bg2) {
  sky(c1, c2);
  const off = (t * 6) % 60;
  ctx.lineWidth = 1.5; ctx.strokeStyle = 'rgba(255,255,255,0.10)';
  ctx.beginPath();
  for (let x = -60 + ((ox + off) % 60); x < W + 60; x += 60) { ctx.moveTo(x, -200); ctx.lineTo(x, H + 200); }
  for (let y = -60 + ((oy + off) % 60); y < H + 60; y += 60) { ctx.moveTo(-200, y); ctx.lineTo(W + 200, y); }
  ctx.stroke();
  ctx.lineWidth = 2.5; ctx.strokeStyle = 'rgba(255,255,255,0.20)';
  ctx.beginPath();
  for (let x = -300 + ((ox + off) % 300); x < W + 300; x += 300) { ctx.moveTo(x, -200); ctx.lineTo(x, H + 200); }
  for (let y = -300 + ((oy + off) % 300); y < H + 300; y += 300) { ctx.moveTo(-200, y); ctx.lineTo(W + 200, y); }
  ctx.stroke();
}
// technical label text, white Fredoka, no stroke
function lab(s, x, y, size = 46, c = PAL.light, align = 'center') { text(s, x, y, size, c, 'Fredoka', PAL.dark, 6, align); }
// measurement arrow with end ticks and label, drawn progressively (k)
function dim(x1, y1, x2, y2, label, k = 1, c = PAL.c) {
  k = clamp(k); if (k <= 0) return;
  const mx = lerp(x1, x2, 0.5), my = lerp(y1, y2, 0.5), hx = lerp(mx, x1, k), hy = lerp(my, y1, k), ex = lerp(mx, x2, k), ey = lerp(my, y2, k);
  ctx.lineWidth = 5; ctx.strokeStyle = c; ctx.setLineDash([]);
  ctx.beginPath(); ctx.moveTo(hx, hy); ctx.lineTo(ex, ey); ctx.stroke();
  const a = Math.atan2(y2 - y1, x2 - x1);
  for (const [px, py, s] of [[hx, hy, 1], [ex, ey, -1]]) save(() => {
    ctx.translate(px, py); ctx.rotate(a);
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(26 * s, -14); ctx.moveTo(0, 0); ctx.lineTo(26 * s, 14); ctx.moveTo(0, -30); ctx.lineTo(0, 30); ctx.stroke();
  });
  if (k > 0.6) save(() => { ctx.globalAlpha = clamp((k - 0.6) * 3); lab(label, mx + Math.sin(a) * 50, my - Math.cos(a) * 50 + 16, 54, c); });
}
// dashed construction line
function dash(x1, y1, x2, y2, c = 'rgba(255,255,255,0.55)') { save(() => { ctx.setLineDash([18, 14]); ctx.lineWidth = 4; ctx.strokeStyle = c; ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke(); }); }
// title block in the corner, like a real blueprint sheet
function titleBlock(s, n, t) {
  save(() => {
    ctx.translate(W - 50, 40); ctx.scale(0.8, 0.8); rrect(-420, 0, 420, 150, 6); ctx.fillStyle = 'rgba(8,38,64,0.55)'; ctx.fill(); ctx.lineWidth = 4; ctx.strokeStyle = PAL.light; ctx.stroke();
    ctx.beginPath(); ctx.moveTo(-420, 70); ctx.lineTo(0, 70); ctx.moveTo(-110, 70); ctx.lineTo(-110, 150); ctx.stroke();
    text(s, -210, 48, 40, PAL.light, 'Fredoka', null); text('SHEET', -265, 122, 30, PAL.b, 'Fredoka', null); text(n, -55, 124, 44, PAL.c, 'Fredoka', null);
  });
}
// wave arcs radiating from (x,y) towards angle a
function waves(x, y, a, t, n = 5, r0 = 40, sp = 120, c = PAL.b, spread = 0.7) {
  for (let i = 0; i < n; i++) {
    const r = r0 + ((t * sp + i * 70) % (n * 70)); const al = 1 - r / (r0 + n * 70);
    ctx.globalAlpha = clamp(al); ctx.lineWidth = 7; ctx.strokeStyle = c;
    ctx.beginPath(); ctx.arc(x, y, r, a - spread, a + spread); ctx.stroke();
  }
  ctx.globalAlpha = 1;
}
// a candy bar with a face; melt 0..1 droops it and adds drips
function choco(x, y, s, t, o = {}) {
  const m = clamp(o.melt || 0);
  save(() => {
    ctx.translate(x, y); ctx.scale(s, s); ctx.rotate(o.rot || 0);
    // wrapper
    ctx.beginPath(); ctx.moveTo(-150, -70); ctx.lineTo(-40, -70); ctx.lineTo(-40, 70); ctx.lineTo(-150, 70); ctx.lineTo(-170, 40); ctx.lineTo(-150, 0); ctx.lineTo(-170, -40); ctx.closePath(); path(PAL.d, INK, 6);
    lab('CANDY', -95, 14, 30, PAL.light);
    // chocolate (droops downward with melt)
    ctx.beginPath(); ctx.moveTo(-40, -70); ctx.lineTo(130, -70 + m * 40);
    ctx.quadraticCurveTo(160, -60 + m * 70, 150 + m * 10, 20 + m * 90);
    ctx.quadraticCurveTo(120 + m * 20, 70 + m * 110, 60, 70 + m * 60);
    ctx.quadraticCurveTo(10, 75 + m * 30, -40, 70); ctx.closePath(); path('#7a4a2b', INK, 6);
    if (m < 0.5) for (let i = 0; i < 3; i++) { rrect(-25 + i * 52, -55, 40, 110, 8); ctx.lineWidth = 3; ctx.strokeStyle = 'rgba(255,255,255,0.35)'; ctx.stroke(); }
    // drips
    for (let i = 0; i < 3; i++) { const dl = m * (40 + i * 30) * (0.8 + 0.2 * Math.sin(t * 3 + i)); if (dl < 4) continue; rrect(40 + i * 40, 60 + m * 50, 18, dl, 9); ctx.fillStyle = '#7a4a2b'; ctx.fill(); circle(49 + i * 40, 60 + m * 50 + dl, 12); ctx.fill(); }
    // face
    const ey = -10 + m * 30;
    for (const sd of [-1, 1]) {
      if (o.eyes === 'happy') { ctx.beginPath(); ctx.arc(45 + sd * 28, ey + 4, 13, Math.PI * 1.1, Math.PI * 1.9); path(null, PAL.light, 6); }
      else { circle(45 + sd * 28, ey, o.eyes === 'wide' ? 16 : 11); ctx.fillStyle = PAL.light; ctx.fill(); circle(45 + sd * 28, ey + 2, 6); ctx.fillStyle = PAL.dark; ctx.fill(); }
    }
    if (o.mouth === 'o') { ell(45, ey + 38, 11, 15); path(PAL.dark, PAL.light, 4); }
    else if (o.mouth === 'frown') { ctx.beginPath(); ctx.arc(45, ey + 50, 16, 1.15 * Math.PI, 1.85 * Math.PI); path(null, PAL.light, 5); }
    else { ctx.beginPath(); ctx.arc(45, ey + 22, 18, 0.15 * Math.PI, 0.85 * Math.PI); path(null, PAL.light, 5); }
  });
}
// magnetron: cylinder with cooling fins and an antenna
function magnetron(x, y, s, t, glow = 1) {
  save(() => {
    ctx.translate(x, y); ctx.scale(s, s);
    if (glow > 0) { ctx.globalAlpha = 0.25 * glow * (0.7 + 0.3 * Math.sin(t * 8)); circle(0, 0, 230); ctx.fillStyle = PAL.b; ctx.fill(); ctx.globalAlpha = 1; }
    for (let i = -4; i <= 4; i++) { rrect(-170, i * 34 - 6, 340, 12, 6); path('rgba(127,209,255,0.25)', INK, 4); }
    rrect(-110, -150, 220, 300, 30); path(PAL.bg2, INK, 7);
    circle(0, 0, 70); path(PAL.dark, INK, 6);
    for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4 + t * 0.6; line(Math.cos(a) * 25, Math.sin(a) * 25, Math.cos(a) * 62, Math.sin(a) * 62, PAL.b, 5); }
    rrect(-22, -260, 44, 115, 10); path(PAL.bg2, INK, 6); circle(0, -270, 26); path(PAL.c, INK, 5);
  });
}
// microwave oven (line drawing), door glass shows what's inside via fn
function oven(x, y, w, h, t, inside) {
  save(() => {
    ctx.translate(x, y);
    rrect(-w / 2, -h / 2, w, h, 26); path('rgba(8,38,64,0.45)', INK, 8);
    rrect(-w / 2 + 34, -h / 2 + 34, w * 0.66, h - 68, 18); path('rgba(127,209,255,0.18)', INK, 6);
    if (inside) save(() => { rrect(-w / 2 + 34, -h / 2 + 34, w * 0.66, h - 68, 18); ctx.clip(); inside(-w / 2 + 34 + w * 0.33, 0); });
    const px = w / 2 - w * 0.15;
    rrect(px - 60, -h / 2 + 40, 120, 70, 10); path(PAL.dark, INK, 5); text(String(Math.max(0, 30 - Math.floor(t * 2) % 31)).padStart(2, '0'), px, -h / 2 + 90, 44, PAL.c, 'Fredoka', null);
    for (let i = 0; i < 2; i++) { circle(px, -h / 2 + 170 + i * 110, 38); path(PAL.bg2, INK, 5); line(px, -h / 2 + 170 + i * 110, px + Math.cos(t * 2 + i) * 30, -h / 2 + 170 + i * 110 + Math.sin(t * 2 + i) * 30, INK, 5); }
  });
}
function popcorn(x, y, s, rot = 0) {
  save(() => { ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s); ctx.beginPath();
    for (const [bx, by, r] of [[-14, -6, 20], [12, -12, 22], [16, 12, 18], [-12, 14, 19], [0, 0, 18]]) { ctx.moveTo(bx + r, by); ctx.arc(bx, by, r, 0, Math.PI * 2); }
    path(PAL.light, PAL.a, 4); circle(2, 14, 8); ctx.fillStyle = PAL.c; ctx.fill(); });
}
function kernel(x, y, s) { save(() => { ctx.translate(x, y); ctx.scale(s, s); ell(0, 0, 14, 18); path(PAL.c, INK, 4); }); }
function feet(s) { return 1795; }

Object.assign(SCENES, {
  hook(u, k, d, t) {
    grid(t);
    const z = 1 + 0.08 * k;
    save(() => { ctx.translate(W / 2, 600); ctx.scale(z, z); ctx.translate(-W / 2, -600);
      oven(540, 600, 780, 520, t, (cx, cy) => { choco(cx - 10, cy + 40, 1.05, t, { melt: ss(0.1, 0.7, k), eyes: k > 0.45 ? 'wide' : 'normal', mouth: k > 0.45 ? 'o' : 'smile' }); waves(cx - 260, cy, 0, t, 4, 30, 140, PAL.b, 0.5); });
      dim(150, 280, 930, 280, '1 CANDY BAR = 1 BIG IDEA', ss(0.2, 0.7, k));
    });
    lab('FIG. 1', 120, 1020, 44, PAL.b, 'left');
    bean('percy', 300, 1795, 1.25, { t, eyes: 'wide', mouth: 'o', la: 140, ra: 160, brow: 1 });
    if (k > 0.55) badge('?!', 560, 1500, PAL.c, 150 * backOut((k - 0.55) * 4), 0.1);
    titleBlock('MICROWAVE', 'A-1', t);
  },
  lab(u, k, d, t) {
    grid(t, -u * 40);
    // radar dish on a mast, sweeping
    save(() => { ctx.translate(700, 650); line(0, 0, 0, 380, INK, 10); line(-90, 380, 90, 380, INK, 10);
      ctx.rotate(-0.4 + Math.sin(t * 1.6) * 0.5);
      ctx.beginPath(); ctx.arc(0, 0, 210, 0.15 * Math.PI, 0.85 * Math.PI, false); ctx.closePath(); path('rgba(127,209,255,0.2)', INK, 8);
      line(0, 40, 0, 150, INK, 7); circle(0, 150, 16); path(PAL.c, INK, 4); });
    waves(700, 560, -Math.PI / 2 - 0.4 + Math.sin(t * 1.6) * 0.5, t, 4, 120, 160, PAL.b, 0.45);
    lab('RADAR', 700, 1060, 56, PAL.b);
    save(() => { const p = backOut(clamp(k * 3)); ctx.translate(260, 420); ctx.scale(p, p); ctx.rotate(-0.12); rrect(-150, -80, 300, 160, 16); path(PAL.d, INK, 8); text('1945', 0, 26, 96, PAL.light, 'Fredoka', null); });
    bean('percy', 330, 1795, 1.2, { t, eyes: 'normal', mouth: 'smile', talk: true, ra: 120 + Math.sin(t * 4) * 10, la: 25, prop: 'pointer' });
    sign('P. SPENCER', 330, 1450, { size: 44, fill: PAL.dark, color: PAL.light });
    titleBlock('RADAR LAB', 'A-2', t);
  },
  magnetron(u, k, d, t) {
    grid(t, 0, u * 30, PAL.dark, PAL.bg1);
    const s = lerp(0.9, 1.25, easeOut(k));
    magnetron(540, 620, s, t, 1);
    waves(540, 620, 0, t, 5, 260 * s, 150); waves(540, 620, Math.PI, t, 5, 260 * s, 150);
    dash(540, 620, 880, 300); lab('MAGNETRON', 860, 270, 52, PAL.c);
    lab('makes microwaves', 540, 1040, 50, PAL.b);
    bean('percy', 800, 1795, 1.15, { t, eyes: 'normal', mouth: 'smile', la: 30, ra: 30, look: -1, flip: true });
    titleBlock('PART: TUBE', 'B-1', t);
  },
  pocket(u, k, d, t) {
    grid(t, u * 20, 0, PAL.bg1, PAL.dark);
    // giant close-up of a lab coat pocket
    const z = lerp(0.85, 1.1, easeOut(k));
    save(() => { ctx.translate(540, 640); ctx.scale(z, z);
      rrect(-360, -380, 720, 760, 40); path('rgba(250,240,202,0.15)', INK, 8);
      ctx.beginPath(); ctx.moveTo(-260, -80); ctx.lineTo(260, -80); ctx.lineTo(240, 300); ctx.quadraticCurveTo(0, 340, -240, 300); ctx.closePath(); path(PAL.bg2, INK, 8);
      line(-260, -40, 260, -40, 'rgba(255,255,255,0.5)', 4);
      // candy peeking out, sagging
      save(() => { ctx.beginPath(); ctx.rect(-300, -400, 600, 320); ctx.clip(); choco(-20, -120, 0.9, t, { melt: ss(0.3, 1, k), rot: -1.3, eyes: 'wide', mouth: 'frown' }); });
      // heat squiggles
      for (let i = 0; i < 4; i++) { const yy = -160 - ((t * 120 + i * 60) % 220); ctx.globalAlpha = clamp(1 - ((t * 120 + i * 60) % 220) / 220); ctx.beginPath(); for (let j = 0; j < 30; j++) { const x = -150 + i * 100 + Math.sin(j * 0.6 + t * 6) * 14; const y = yy - j * 4; j ? ctx.lineTo(x, y) : ctx.moveTo(x, y); } path(null, PAL.d, 6); ctx.globalAlpha = 1; }
    });
    lab('POCKET (CLOSE-UP)', 540, 220, 44, PAL.b);
    lab('WARM + STICKY', 540, 1050, 62, PAL.d);
    bean('percy', 860, 1795, 1.0, { t, eyes: 'wide', mouth: 'o', worry: true, brow: 1, la: 20, ra: 150 });
  },
  melted(u, k, d, t) {
    grid(t, 0, -u * 30);
    choco(560, 560, 2.0, t, { melt: 0.55 + 0.45 * ss(0, 0.8, k), eyes: 'wide', mouth: 'o' });
    // crossed-out flame
    save(() => { ctx.translate(200, 980); const p = backOut(clamp(k * 3)); ctx.scale(p, p);
      ctx.beginPath(); ctx.moveTo(0, -80); ctx.bezierCurveTo(60, -20, 50, 50, 0, 60); ctx.bezierCurveTo(-50, 50, -60, -20, 0, -80); path(PAL.a, INK, 6);
      circle(0, 0, 95); path(null, PAL.d, 12); line(-66, -66, 66, 66, PAL.d, 12); });
    lab('NO FLAME', 200, 850, 46, PAL.d);
    waves(1000, 560, Math.PI, t, 5, 80, 170, PAL.b, 0.55);
    lab('INVISIBLE WAVES', 820, 300, 46, PAL.b);
    dash(120, 300, 380, 300); lab('MELT', 250, 280, 40, PAL.c);
    bean('percy', 820, 1795, 1.2, { t, eyes: 'wide', mouth: 'o', la: 150, ra: 150, brow: 1 });
    bean('mate', 330, 1795, 1.05, { t, eyes: 'normal', mouth: 'flat', la: 20, ra: 60, look: 1, seed: 6 });
  },
  popcorn(u, k, d, t) {
    grid(t, -u * 25);
    magnetron(300, 560, 0.85, t, 1);
    waves(300, 560, 0, t, 4, 200, 160, PAL.b, 0.5);
    // paper bag of kernels
    save(() => { ctx.translate(780, 650); rrect(-120, -150, 240, 300, 12); path(PAL.a, INK, 7); lab('POPCORN', 0, 14, 40, PAL.dark); });
    const pk = ss(0.55, 0.62, k);
    const r = rnd(9);
    for (let i = 0; i < 22; i++) {
      const sx = 700 + r() * 160, sy = 520 + r() * 40, vx = (r() - 0.4) * 900, vy = -400 - r() * 600, del = r() * 0.12;
      const tt = clamp((k - 0.57 - del) * d * 0.9, 0, 3);
      if (k < 0.57 + del) { if (i < 8) kernel(sx, sy + Math.sin(t * 20 + i) * 3, 1); continue; }
      popcorn(sx + vx * tt, sy + vy * tt + 900 * tt * tt, 1.4, tt * 5 + i);
    }
    if (pk > 0) badge('POP! POP!', 760, 300, PAL.c, 110 * backOut(pk), -0.1);
    bean('percy', 540, 1795, 1.2, { t, eyes: k > 0.6 ? 'happy' : 'normal', mouth: k > 0.6 ? 'grin' : 'smile', la: 60, ra: k > 0.6 ? 170 : 90, hop: k > 0.6 });
    titleBlock('TEST #2', 'C-1', t);
  },
  egg(u, k, d, t) {
    grid(t, 0, 0, PAL.bg2, PAL.dark);
    // kettle with a hole, aimed tube
    magnetron(180, 640, 0.6, t, 1);
    waves(180, 640, 0, t, 4, 120, 160, PAL.b, 0.4);
    save(() => { ctx.translate(560, 680);
      ctx.beginPath(); ctx.moveTo(-170, 120); ctx.lineTo(-140, -110); ctx.quadraticCurveTo(0, -170, 140, -110); ctx.lineTo(170, 120); ctx.closePath(); path(PAL.bg1, INK, 8);
      rrect(-70, -175, 140, 30, 12); path(PAL.bg1, INK, 6);
      circle(-140, 0, 34); path(PAL.dark, INK, 5); lab('HOLE', -140, -50, 34, PAL.c);
      const wob = k < 0.45 ? Math.sin(t * 40) * 6 * ss(0.2, 0.45, k) : 0;
      if (k < 0.47) { ell(wob, -10, 60, 78); path(PAL.light, INK, 6); }
    });
    if (k >= 0.47) {
      const e = clamp((k - 0.47) * 5);
      const r = rnd(4);
      for (let i = 0; i < 14; i++) { const a = r() * Math.PI * 2 - 0.5, dist = 100 + r() * 300 * e; ctx.globalAlpha = 1; circle(560 + Math.cos(a) * dist + 80 * e, 620 + Math.sin(a) * dist * 0.7, 18 + r() * 30); ctx.fillStyle = i % 3 ? PAL.c : PAL.light; ctx.fill(); }
      badge('SPLAT!', 560, 330, PAL.d, 140 * backOut(e), 0.12);
    }
    bean('mate', 790, 1795, 1.25, { t, eyes: k > 0.5 ? 'wide' : 'normal', mouth: k > 0.5 ? 'o' : 'flat', la: 30, ra: k > 0.5 ? 160 : 30, brow: k > 0.5 ? 1 : -0.5, flip: true });
    if (k > 0.55) { for (const [x, y, rr] of [[770, 1440, 40], [820, 1400, 26], [740, 1395, 22]]) { circle(x, y + 0 * rr, rr); ctx.fillStyle = PAL.c; ctx.fill(); } }
    bean('percy', 300, 1795, 1.0, { t, eyes: 'happy', mouth: 'grin', la: 20, ra: 60 });
  },
  explain(u, k, d, t) {
    grid(t);
    // split: left = water molecules spinning, right = thermometer
    line(560, 180, 560, 1060, 'rgba(255,255,255,0.4)', 4);
    lab('H2O', 280, 240, 60, PAL.b); lab('HEAT', 820, 240, 60, PAL.d);
    const r = rnd(3), spin = t * (6 + 30 * ss(0.1, 0.6, k));
    for (let i = 0; i < 6; i++) {
      const x = 130 + (i % 2) * 260 + r() * 40, y = 400 + Math.floor(i / 2) * 220;
      save(() => { ctx.translate(x + Math.sin(spin + i) * 8, y); ctx.rotate(Math.sin(spin * 1.3 + i * 2) * 1.2);
        circle(0, 0, 46); path(PAL.d, INK, 6); circle(-46, -40, 26); path(PAL.light, INK, 5); circle(46, -40, 26); path(PAL.light, INK, 5); text('O', 0, 14, 40, PAL.light, 'Fredoka', null); });
    }
    // thermometer
    const lvl = ss(0.25, 0.95, k);
    save(() => { ctx.translate(820, 640); rrect(-40, -320, 80, 560, 40); path('rgba(255,255,255,0.12)', INK, 7);
      circle(0, 270, 80); path(PAL.d, INK, 7); rrect(-20, 240 - 520 * lvl, 40, 520 * lvl + 20, 20); ctx.fillStyle = PAL.d; ctx.fill();
      for (let i = 0; i < 6; i++) line(40, -280 + i * 90, 75, -280 + i * 90, INK, 5); });
    lab('2,450,000,000 / s', 300, 1050, 44, PAL.c);
    bean('percy', 540, 1795, 1.15, { t, eyes: 'normal', mouth: 'smile', talk: true, la: 20, ra: 130, prop: 'pointer' });
    titleBlock('HOW IT WORKS', 'D-1', t);
  },
  giant(u, k, d, t) {
    grid(t, u * 30);
    const p = backOut(clamp(k * 2.2));
    // the first oven: a fridge-sized cabinet, drawn from the floor up
    save(() => { ctx.translate(380, 1795); ctx.scale(1, p);
      rrect(-200, -1520, 400, 1520, 20); path('rgba(8,38,64,0.5)', INK, 9);
      rrect(-160, -1420, 320, 420, 14); path('rgba(127,209,255,0.2)', INK, 6);
      for (let i = 0; i < 8; i++) line(-150, -900 + i * 70, 150, -900 + i * 70, 'rgba(255,255,255,0.45)', 5);
      circle(110, -1200, 26); path(PAL.c, INK, 5);
    });
    lab('RADARANGE', 380, 300 + 0 * p, 50, PAL.c);
    dim(700, 275, 700, 1795, '6 FT', ss(0.15, 0.6, k));
    save(() => { const q = backOut(clamp((k - 0.45) * 3)); if (q <= 0) return; ctx.translate(380, 1020); ctx.scale(q, q); rrect(-170, -60, 340, 120, 20); path(PAL.d, INK, 8); text('750 LB', 0, 20, 74, PAL.light, 'Fredoka', null); });
    bean('percy', 860, 1795, 0.9, { t, eyes: 'wide', mouth: 'o', la: 160, ra: 20, look: -1, flip: true });
    titleBlock('MODEL 1947', 'E-1', t);
  },
  school(u, k, d, t) {
    grid(t, 0, u * 25, PAL.bg1, PAL.bg2);
    // little schoolhouse drawn in line, with a bell
    save(() => { ctx.translate(320, 760);
      ctx.beginPath(); ctx.moveTo(-220, -80); ctx.lineTo(0, -260); ctx.lineTo(220, -80); ctx.closePath(); path('rgba(239,71,111,0.25)', INK, 8);
      rrect(-190, -80, 380, 330, 8); path('rgba(8,38,64,0.4)', INK, 8);
      rrect(-50, 90, 100, 160, 8); path(PAL.bg2, INK, 6);
      rrect(-160, -30, 80, 80, 6); path('rgba(127,209,255,0.25)', INK, 5); rrect(80, -30, 80, 80, 6); path('rgba(127,209,255,0.25)', INK, 5);
      rrect(-30, -330, 60, 70, 6); path(PAL.bg1, INK, 6); save(() => { ctx.translate(0, -300); ctx.rotate(Math.sin(t * 8) * 0.4); ctx.beginPath(); ctx.moveTo(-18, 18); ctx.quadraticCurveTo(0, -30, 18, 18); ctx.closePath(); path(PAL.c, INK, 4); });
    });
    lab('SCHOOL', 320, 1060, 50, PAL.b);
    // books stacking up on the right = self-taught
    const n = Math.floor(ss(0.2, 0.9, k) * 5);
    const titles = ['MATH', 'PHYSICS', 'RADIO', 'CALCULUS', 'RADAR'];
    for (let i = 0; i < n; i++) save(() => { ctx.translate(800 + (i % 2) * 14, 960 - i * 82); rrect(-150, -36, 300, 72, 8); path([PAL.d, PAL.b, PAL.c, PAL.a, PAL.d][i], INK, 6); text(titles[i], 0, 14, 38, PAL.dark, 'Fredoka', null); });
    save(() => { const q = backOut(clamp(k * 3)); ctx.translate(540, 300); ctx.scale(q, q); ctx.rotate(0.06); rrect(-200, -70, 400, 140, 18); path(PAL.d, INK, 8); text('AGE 12', 0, 24, 90, PAL.light, 'Fredoka', null); });
    bean('percy', lerp(330, 560, easeOut(k)), 1795, 0.95, { t, eyes: 'happy', mouth: 'grin', la: 30, ra: 150 + Math.sin(t * 8) * 20 });
  },
  end(u, k, d, t) {
    grid(t);
    oven(540, 560, 700, 470, t, (cx, cy) => { choco(cx - 10, cy + 30, 0.95, t, { melt: 0.2 + 0.6 * k, eyes: 'happy', mouth: 'smile' }); waves(cx - 240, cy, 0, t, 4, 30, 140, PAL.b, 0.5); });
    if (k > 0.65) for (let i = 0; i < 5; i++) sparkle(200 + i * 170, 240 + (i % 2) * 60, 30, t + i);
    choco(820, 1640, 1.05, t, { eyes: 'happy', mouth: 'smile', rot: Math.sin(t * 5) * 0.1 });
    bean('percy', 300, 1795, 1.15, { t, eyes: 'happy', mouth: 'grin', la: 160, ra: 40 });
    titleBlock('THE END?', 'Z-0', t);
  },
});
