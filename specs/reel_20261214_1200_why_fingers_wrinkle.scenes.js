// Why fingers wrinkle in water (science-why). Original Luma beans cast.
CAST.doc = { body: '#be4bdb', belly: '#e599f7', hat: 'none', glasses: true };
const SKIN = '#ffc9a8', SKIN2 = '#f4a582';
// open hand, palm centre (x,y), scale s, wrinkle 0..1
function hand(x, y, s, w = 0, o = {}) {
  save(() => {
    ctx.translate(x, y); ctx.scale(s, s); ctx.rotate(o.rot || 0);
    const fing = [[-105, -150, 58, 190], [-38, -185, 60, 225], [30, -175, 60, 215], [96, -140, 54, 180]];
    for (let i = 0; i < 4; i++) {
      const [fx, fy, fw, fh] = fing[i]; const smooth = o.smooth === i;
      rrect(fx - fw / 2, fy - fh * 0.5, fw, fh, fw / 2); path(SKIN, INK, 8);
      const ww = smooth ? 0 : w;
      if (ww > 0) for (let j = 0; j < 6; j++) {
        const yy = fy - fh * 0.42 + j * 16;
        ctx.beginPath(); ctx.moveTo(fx - fw * 0.35, yy);
        ctx.bezierCurveTo(fx - fw * 0.1, yy - 10 * ww, fx + fw * 0.1, yy + 10 * ww, fx + fw * 0.35, yy);
        ctx.globalAlpha = ww; path(null, '#c0603a', 5); ctx.globalAlpha = 1;
      }
      rrect(fx - fw * 0.3, fy - fh * 0.5 + 8, fw * 0.6, 34, 14); path('#ffe3d3', null);
    }
    save(() => { ctx.translate(-150, 40); ctx.rotate(-0.7); rrect(-30, -100, 62, 160, 31); path(SKIN, INK, 8); });
    rrect(-145, -60, 280, 250, 80); path(SKIN, INK, 8);
    if (o.sleeve) { rrect(-130, 170, 250, 160, 20); path(o.sleeve, INK, 8); }
  });
}
function tire(x, y, r, rot, treads) {
  save(() => {
    ctx.translate(x, y); ctx.rotate(rot);
    circle(0, 0, r); path('#343a40', INK, 10);
    if (treads) for (let i = 0; i < 18; i++) { const a = i * Math.PI / 9; line(Math.cos(a) * r * 0.82, Math.sin(a) * r * 0.82, Math.cos(a + 0.12) * r * 0.98, Math.sin(a + 0.12) * r * 0.98, '#868e96', 12); }
    circle(0, 0, r * 0.45); path('#ced4da', INK, 8); circle(0, 0, r * 0.12); path('#495057', null);
  });
}
function drops(t, n, seed, y0 = 0, y1 = 1100) {
  const R = rnd(seed);
  for (let i = 0; i < n; i++) { const x = R() * W, sp = 600 + R() * 500, y = y0 + ((t * sp + R() * 2000) % (y1 - y0)); line(x, y, x - 8, y + 40, 'rgba(116,192,252,0.85)', 7); }
}
function marble(x, y, r, c) { circle(x, y, r); path(c, INK, 6); circle(x - r * 0.35, y - r * 0.35, r * 0.25); path('rgba(255,255,255,0.7)', null); }

Object.assign(SCENES, {
  hook(u, k, d, t) {
    room("#c5f6fa", "#99e9f2", 1600);
    for (let i = 0; i < 6; i++) for (let j = 0; j < 9; j++) { rrect(i * 190 - 20, j * 170 - 20, 180, 160, 10); path(null, '#a5e4ec', 4); }
    // bathtub
    rrect(60, 1420, W - 120, 330, 80); path('#ffffff', INK, 12);
    for (let i = 0; i < 9; i++) { circle(120 + i * 110, 1425 + Math.sin(t * 3 + i) * 8, 50 + (i % 3) * 10); path('#f8f9fa', INK, 6); }
    bean("kid", 540, 1700, 1.05, { t, eyes: k > 0.5 ? 'wide' : 'normal', mouth: k > 0.5 ? 'o' : 'smile', la: 150, ra: 20 });
    const z = 0.9 + 0.25 * easeOut(ss(0, 0.5, k));
    hand(560, 640, z * 1.35, ss(0.1, 0.6, k), { rot: Math.sin(t * 2) * 0.05 });
    if (k > 0.55) { const p = backOut(ss(0.55, 0.8, k)); save(() => { ctx.translate(840, 300); ctx.scale(p, p); badge('NOT WATER!', 0, 0, '#ffe066', 96, 0.12); }); }
  },
  tires(u, k, d, t) {
    sky('#495057', '#868e96'); drops(t, 40, 2, -50, 1150);
    ground(1500, '#5c5f66');
    for (let i = 0; i < 8; i++) { rrect(((i * 200 - t * 500) % 1600 + 1600) % 1600 - 200, 1580, 110, 18, 8); ctx.fillStyle = '#ffd43b'; ctx.fill(); }
    tire(330, 700, 260, t * 4, k > 0.45);
    if (k > 0.45) { const p = backOut(ss(0.45, 0.7, k)); save(() => { ctx.translate(330, 300); ctx.scale(p, p); sign('RAIN MODE', 0, 0, { size: 70, fill: '#69db7c' }); }); }
    hand(800, 780, 0.9, ss(0.3, 0.8, k));
    arrow(560, 700, 650, 760, '#ffe066');
    bean('pip', 760, 1795, 1.2, { t, eyes: 'happy', mouth: 'grin', la: 160, ra: 60, prop: 'pointer', flip: true });
  },
  sponge(u, k, d, t) {
    sunburst(W / 2, 650, t, '#fff3bf', '#ffec99');
    const sw = 1 + 0.15 * Math.sin(u * 5);
    save(() => { ctx.translate(540, 650); ctx.scale(sw, 1 / sw);
      rrect(-260, -170, 520, 340, 40); path('#ffd43b', INK, 12);
      const R = rnd(4); for (let i = 0; i < 14; i++) { ell(-220 + R() * 440, -130 + R() * 260, 18 + R() * 16, 14 + R() * 10); path('#fab005', null); } });
    for (let i = 0; i < 6; i++) { const y = 250 + ((u * 300 + i * 70) % 300); circle(300 + i * 95, y, 16); path('#74c0fc', INK, 4); }
    bubble('Skin = sponge?', 300, 1020, 380, 1400, { size: 62, think: true });
    bean('cap', 340, 1795, 1.25, { t, eyes: 'normal', mouth: 'smile', la: 30, ra: 170, tilt: Math.sin(t * 2) * 0.04 });
    if (k > 0.6) badge('?', 860, 1000, '#ff6b6b', 200, 0.2 + Math.sin(t * 5) * 0.1);
  },
  nerve(u, k, d, t) {
    room('#e7f5ff', '#bac8ff', 1480);
    rrect(140, 200, 800, 120, 30); path('#ffffff', INK, 8); text('CLINIC', 540, 262, 72, '#4263eb', 'Fredoka', null);
    hand(540, 800, 1.15, 1, { smooth: 1 });
    // nerve line to smooth finger
    const cut = k > 0.5;
    ctx.setLineDash([22, 16]); line(480, 1000, 500, 1300, '#fab005', 12); ctx.setLineDash([]);
    if (cut) { const p = backOut(ss(0.5, 0.7, k)); save(() => { ctx.translate(560, 1080); ctx.scale(p, p); line(-50, -50, 50, 50, '#fa5252', 20); line(50, -50, -50, 50, '#fa5252', 20); }); }
    if (k > 0.65) { const p = ss(0.65, 0.85, k); ctx.globalAlpha = p; circle(495, 520, 80 + 8 * Math.sin(t * 8)); path(null, '#fa5252', 10); badge('SMOOTH!', 200, 480, '#ffe066', 80, -0.15); ctx.globalAlpha = 1; }
    bean('doc', 860, 1795, 1.2, { t, eyes: k > 0.6 ? 'wide' : 'normal', mouth: k > 0.6 ? 'o' : 'flat', brow: -0.6, ra: 170, prop: 'pointer', flip: true, talk: true });
  },
  brain(u, k, d, t) {
    sunburst(W / 2, 620, t, '#e5dbff', '#d0bfff');
    const p = 1 + 0.05 * Math.sin(u * 6);
    save(() => { ctx.translate(540, 600); ctx.scale(p, p);
      ell(0, 0, 300, 230); path('#faa2c1', INK, 12);
      for (let i = 0; i < 5; i++) { ctx.beginPath(); ctx.moveTo(-230 + i * 20, -120 + i * 60); ctx.bezierCurveTo(-80, -180 + i * 60, 60, -60 + i * 60, 230 - i * 20, -120 + i * 60); path(null, '#d6336c', 8); }
      line(0, -220, 0, 220, '#d6336c', 8); });
    // signal pulse down to finger
    const s = (u * 1.2) % 1;
    for (let i = 0; i < 3; i++) { const q = (s + i / 3) % 1; circle(540 + Math.sin(q * 6) * 40, 840 + q * 260, 22); path('#ffe066', INK, 5); }
    if (k > 0.5) { const b = backOut(ss(0.5, 0.75, k)); save(() => { ctx.translate(540, 300); ctx.scale(b, b); sign('ON PURPOSE', 0, 0, { size: 72, fill: '#ffe066', rot: -0.06 }); }); }
    bean('kid', 830, 1795, 1.15, { t, eyes: 'wide', mouth: 'o', la: 160, ra: 160, look: -1 });
    hand(260, 1530, 0.75, ss(0.4, 0.9, k), { rot: -0.2 });
  },
  vessels(u, k, d, t) {
    sky('#fff0f6', '#ffdeeb');
    // big fingertip cross-section
    rrect(190, 230, 700, 860, 330); path(SKIN, INK, 12);
    const sq = ss(0.1, 0.6, k);
    for (let i = 0; i < 3; i++) { const x = 380 + i * 160, wv = lerp(40, 12, sq); rrect(x - wv / 2, 520, wv, 520, wv / 2); path('#fa5252', INK, 6);
      const by = 540 + ((u * 260 + i * 80) % 460); circle(x, by, wv * 0.35); path('#ffc9c9', null); }
    // grooves on top
    for (let j = 0; j < 5; j++) { const yy = 300 + j * 38; ctx.beginPath(); ctx.moveTo(300, yy); for (let x = 300; x <= 780; x += 30) ctx.lineTo(x, yy + Math.sin(x / 30 * Math.PI) * 18 * ss(0.4, 0.9, k)); path(null, '#c0603a', 7); }
    if (k > 0.15) { const b = backOut(ss(0.15, 0.35, k)); save(() => { ctx.translate(880, 640); ctx.scale(b, b); badge('SQUEEZE', 0, 0, '#ffffff', 70, 0.2); }); }
    bean('pip', 300, 1795, 1.15, { t, eyes: 'normal', mouth: 'smile', talk: true, ra: 150, prop: 'pointer' });
  },
  lab(u, k, d, t) {
    room('#f1f3f5', '#adb5bd', 1460);
    rrect(130, 220, 820, 130, 30); path('#ffffff', INK, 8); text('2013  NEWCASTLE', 540, 287, 64, '#1c7ed6', 'Fredoka', null);
    // bowl of water with marbles
    ell(540, 900, 360, 90); path('#a5d8ff', INK, 10);
    rrect(180, 900, 720, 150, [0, 0, 160, 160]); path('#d0ebff', INK, 10);
    ell(540, 900, 340, 75); path('#74c0fc', null);
    const cols = ['#fa5252', '#40c057', '#fab005', '#7950f2', '#15aabf'];
    for (let i = 0; i < 5; i++) { const p = backOut(ss(0.05 + i * 0.08, 0.25 + i * 0.08, k)); if (p > 0) marble(330 + i * 105, 900 + Math.sin(t * 3 + i) * 8, 38 * p, cols[i]); }
    hand(540, 560, 0.75, 1, { rot: Math.PI + Math.sin(t * 3) * 0.08 });
    bean('doc', 280, 1795, 1.15, { t, eyes: 'normal', mouth: 'grin', la: 30, ra: 130, prop: 'pointer' });
    bean('kid', 820, 1795, 1.0, { t, eyes: 'happy', mouth: 'grin', la: 160, ra: 160, hop: true, flip: true });
  },
  race(u, k, d, t) {
    sky('#d3f9d8', '#b2f2bb');
    // two lanes: wrinkly vs smooth
    for (let r = 0; r < 2; r++) {
      const y = 430 + r * 360;
      rrect(90, y - 120, 900, 240, 40); path('#ffffff', INK, 8);
      hand(200, y, 0.45, r === 0 ? 1 : 0);
      const prog = Math.min(1, k * (r === 0 ? 1.4 : 1.25));
      for (let i = 0; i < 4; i++) marble(330 + i * 70 + prog * 330, y + 10, 26, ['#fa5252', '#40c057', '#fab005', '#7950f2'][i]);
      rrect(880, y - 70, 70, 140, 20); path('#e9ecef', INK, 6);
    }
    text('WRINKLY', 540, 270, 56, '#2f9e44', 'Fredoka');
    text('SMOOTH', 540, 630, 56, '#868e96', 'Fredoka');
    if (k > 0.45) { const b = backOut(ss(0.45, 0.65, k)); save(() => { ctx.translate(820, 250); ctx.scale(b, b); badge('+12%', 0, 0, '#ffe066', 130, 0.15); }); }
    if (k > 0.75) { const b = backOut(ss(0.75, 0.9, k)); save(() => { ctx.translate(540, 1030); ctx.scale(b, b); sign('DRY: SAME', 0, 0, { size: 60, fill: '#ffffff' }); }); }
    bean('cap', 540, 1795, 1.2, { t, eyes: 'wide', mouth: 'grin', la: 170, ra: 170, bounce: 2 });
  },
  treads(u, k, d, t) {
    sky('#d0ebff', '#a5d8ff'); drops(t, 25, 9, -50, 600);
    tire(280, 650, 230, t * 3, true);
    hand(780, 660, 0.95, 1);
    text('=', 540, 660, 160, '#ffe066', 'Fredoka');
    // water channels squirting out
    for (let i = 0; i < 8; i++) { const q = (u * 1.5 + i / 8) % 1; const a = -Math.PI / 2 + (i - 3.5) * 0.35; circle(780 + Math.cos(a) * (200 + q * 260), 560 + Math.sin(a) * (200 + q * 260) * 0.6, 14 * (1 - q) + 4); path('#4dabf7', null); }
    if (k > 0.6) { const b = backOut(ss(0.6, 0.8, k)); save(() => { ctx.translate(540, 1000); ctx.scale(b, b); sign('GRIP!', 0, 0, { size: 80, fill: '#69db7c', rot: 0.05 }); }); }
    bean('pip', 820, 1795, 1.22, { t, eyes: 'happy', mouth: 'grin', la: 40, ra: 160, flip: true, talk: true });
  },
  ancestors(u, k, d, t) {
    sky('#ffd8a8', '#fff4e6');
    circle(880, 260, 110); path('#ffd43b', INK, 8);
    ground(1350, '#94d82d');
    // stream
    ctx.beginPath(); ctx.moveTo(-100, 1000); ctx.bezierCurveTo(300, 920, 700, 1120, 1200, 1020); ctx.lineTo(1200, 1340); ctx.bezierCurveTo(700, 1420, 300, 1250, -100, 1340); ctx.closePath(); path('#4dabf7', INK, 8);
    for (let i = 0; i < 6; i++) { const x = ((i * 220 + t * 120) % 1300) - 100; line(x, 1150 + Math.sin(i) * 40, x + 70, 1150 + Math.sin(i) * 40, '#d0ebff', 8); }
    // fish jumping
    const fy = 1000 - Math.abs(Math.sin(t * 2.5)) * 260;
    save(() => { ctx.translate(560, fy); ctx.rotate(Math.sin(t * 2.5) * 0.6); ell(0, 0, 70, 34); path('#ff922b', INK, 6); path; ctx.beginPath(); ctx.moveTo(60, 0); ctx.lineTo(110, -35); ctx.lineTo(110, 35); ctx.closePath(); path('#ff922b', INK, 6); circle(-35, -6, 7); path(INK, null); });
    // berries bush
    for (let i = 0; i < 5; i++) { circle(170 + i * 50, 560 + (i % 2) * 40, 70); path('#2f9e44', INK, 6); }
    for (let i = 0; i < 6; i++) { circle(150 + i * 45, 540 + (i % 3) * 30, 14); path('#e64980', INK, 4); }
    if (k > 0.5) drops(t, 20, 5, 0, 900);
    bean({ body: '#a9733f', belly: '#d9a066', hat: 'none', hair: '#5c3d1e' }, 760, 1795, 1.2, { t, eyes: 'happy', mouth: 'grin', la: 160, ra: 110, hop: k > 0.5, seed: 7 });
  },
  end(u, k, d, t) {
    room("#c5f6fa", "#99e9f2", 1600);
    for (let i = 0; i < 6; i++) for (let j = 0; j < 9; j++) { rrect(i * 190 - 20, j * 170 - 20, 180, 160, 10); path(null, '#a5e4ec', 4); }
    rrect(60, 1420, W - 120, 330, 80); path('#ffffff', INK, 12);
    for (let i = 0; i < 9; i++) { circle(120 + i * 110, 1425 + Math.sin(t * 3 + i) * 8, 50 + (i % 3) * 10); path('#f8f9fa', INK, 6); }
    bean("kid", 540, 1700, 1.05, { t, eyes: 'happy', mouth: 'grin', la: 160, ra: 160 });
    const z = lerp(1, 1.3, easeOut(k));
    hand(540, 640, z, lerp(0.2, 1, k));
    for (let i = 0; i < 4; i++) sparkle(240 + i * 200, 300 + Math.sin(t * 3 + i) * 30, 30, t + i);
  },
});
