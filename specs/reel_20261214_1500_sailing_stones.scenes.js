// Why the "sailing stones" of Death Valley move (Racetrack Playa, Norris et al. 2014, PLOS ONE)
CAST.ranger = { body: '#e8a33d', belly: '#f6d08a', hat: 'beanie', hatColor: '#5c7a3a' };

function desert(top, bot, mud, hy = 1050) {
  sky(top, bot);
  // mountains
  ctx.beginPath(); ctx.moveTo(-200, hy); ctx.lineTo(80, hy - 260); ctx.lineTo(300, hy - 120); ctx.lineTo(560, hy - 330); ctx.lineTo(820, hy - 150); ctx.lineTo(1000, hy - 280); ctx.lineTo(1300, hy); ctx.closePath(); path('#b07a5a', INK, 8);
  ground(hy, mud);
  // dried mud cracks (hexagon-ish polygons)
  const r = rnd(7);
  for (let i = 0; i < 26; i++) {
    const x = r() * W, y = hy + 60 + r() * (H - hy), s = 40 + r() * 50;
    ctx.beginPath(); for (let j = 0; j < 6; j++) { const a = j * Math.PI / 3 + r() * 0.3; ctx.lineTo(x + Math.cos(a) * s * 1.6, y + Math.sin(a) * s * 0.55); } ctx.closePath(); path(null, 'rgba(38,24,47,0.25)', 4);
  }
}
function rock(x, y, s, o = {}) {
  save(() => {
    ctx.translate(x, y); ctx.scale(s, s); ctx.rotate(o.rot || 0);
    ell(0, 10, 120, 28); path('rgba(0,0,0,0.18)', null);
    ctx.beginPath(); ctx.moveTo(-110, 10); ctx.bezierCurveTo(-120, -60, -50, -110, 10, -100); ctx.bezierCurveTo(80, -95, 125, -40, 110, 10); ctx.closePath(); path(o.color || '#8d8fa0', INK, 9);
    ell(-30, -60, 30, 14, -0.3); path('rgba(255,255,255,0.35)', null);
    if (o.face) { circle(-30, -40, 9); path(INK, null); circle(30, -40, 9); path(INK, null); ctx.beginPath(); ctx.arc(0, -20, 18, 0.2, Math.PI - 0.2); path(null, INK, 6); }
  });
}
function trail(x1, y1, x2, y2, w = 60) {
  line(x1, y1, x2, y2, 'rgba(90,60,40,0.35)', w); line(x1, y1, x2, y2, 'rgba(255,255,255,0.25)', w * 0.35);
}

Object.assign(SCENES, {
  hook(u, k, d, t) {
    desert('#ffb36b', '#ffe3b3', '#e9cfa3', 1000);
    const x = lerp(200, 760, easeOut(k)), y = lerp(1500, 1180, easeOut(k));
    trail(60, 1720, x, y + 10, 70);
    rock(x, y, 1.6, { face: true, rot: Math.sin(t * 8) * 0.04 });
    if (k > 0.3) badge('?!', 820, 600, '#ffe066', 170, 0.12 + Math.sin(t * 5) * 0.05);
    for (let i = 0; i < 3; i++) sparkle(700 + i * 120, 760 - i * 60, 26, t + i);
    bean('kid', 250, 1795, 1.15, { t, eyes: 'wide', mouth: 'o', la: 160, ra: 160, look: 1, bounce: 2 });
  },
  tracks(u, k, d, t) {
    desert('#74c0fc', '#d0ebff', '#ead7b0', 900);
    const L = easeOut(k);
    const pts = [[120, 1700, 420, 1050], [480, 1750, 700, 980], [900, 1650, 820, 1000]];
    pts.forEach(([a, b, c, e], i) => { const x = lerp(a, c, L), y = lerp(b, e, L); trail(a, b, x, y, 46); rock(x, y, 0.55, { rot: i * 0.4 }); });
    // measuring tape
    const tw = lerp(0, 700, ss(0.3, 0.9, k));
    rrect(190, 380, tw, 90, 16); path('#ffd43b', INK, 8);
    for (let i = 0; i < tw / 70; i++) line(210 + i * 70, 380, 210 + i * 70, 420, INK, 5);
    if (k > 0.75) badge('200+ FT', W / 2, 600, '#ffffff', 120, -0.05);
    bean('ranger', 900, 1795, 1.1, { t, eyes: 'normal', mouth: 'smile', talk: true, ra: 140, prop: 'pointer', flip: true });
  },
  heavy(u, k, d, t) {
    sunburst(W / 2, 700, t, '#ffd8a8', '#ffc078');
    // giant scale
    const drop = backOut(ss(0, 0.5, k)), sink = ss(0.5, 0.65, k) * 40;
    rrect(W / 2 - 300, 1000 + sink * 0.3, 600, 80, 20); path('#adb5bd', INK, 10);
    rrect(W / 2 - 60, 1080, 120, 120, 10); path('#868e96', INK, 10);
    rock(W / 2, lerp(200, 1000, drop) + sink * 0.3, 2.2);
    rrect(W / 2 - 240, 300, 480, 150, 30); path('#212529', INK, 10);
    text(Math.round(lerp(0, 700, ss(0.45, 0.8, k))) + ' LB', W / 2, 380, 90, '#69db7c', 'Fredoka', null);
    bean('pip', 260, 1795, 1.25, { t, eyes: k > 0.5 ? 'wide' : 'normal', mouth: k > 0.5 ? 'o' : 'smile', la: 150, ra: 150, bounce: k > 0.5 ? 3 : 0 });
    bean('kid', 830, 1795, 1.0, { t, eyes: 'wide', mouth: 'o', la: 20, ra: 160, flip: true, hop: k > 0.55 });
  },
  theories(u, k, d, t) {
    ctx.fillStyle = '#3b2f63'; ctx.fillRect(-100, -100, W + 200, H + 200);
    for (let i = 0; i < 40; i++) { const r = rnd(i + 3); circle(r() * W, r() * 1100, 3 + r() * 4); path('#fff', null); }
    // UFO
    const a = ss(0, 0.3, k);
    save(() => { ctx.globalAlpha = a; ctx.translate(260 + Math.sin(t * 3) * 30, 420); ell(0, 0, 140, 45); path('#a5d8ff', INK, 8); ell(0, -35, 60, 45); path('#d0bfff', INK, 8); ctx.beginPath(); ctx.moveTo(-50, 40); ctx.lineTo(50, 40); ctx.lineTo(110, 380); ctx.lineTo(-110, 380); ctx.closePath(); path('rgba(255,250,150,0.3)', null); });
    // magnet
    const b = ss(0.3, 0.55, k);
    save(() => { ctx.globalAlpha = b; ctx.translate(W / 2 + 40, 620); ctx.rotate(Math.sin(t * 6) * 0.1); ctx.beginPath(); ctx.arc(0, 0, 110, Math.PI, 0); ctx.lineTo(110, 120); ctx.lineTo(50, 120); ctx.lineTo(50, 0); ctx.arc(0, 0, 50, 0, Math.PI, true); ctx.lineTo(-50, 120); ctx.lineTo(-110, 120); ctx.closePath(); path('#ff6b6b', INK, 8); rrect(-110, 100, 60, 40, 4); path('#e9ecef', INK, 6); rrect(50, 100, 60, 40, 4); path('#e9ecef', INK, 6); });
    // hurricane swirl
    const c = ss(0.6, 0.85, k);
    save(() => { ctx.globalAlpha = c; ctx.translate(840, 400); ctx.rotate(-t * 4); for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.arc(0, 0, 50 + i * 40, i, i + 3.6); path(null, '#e9ecef', 16); } });
    for (let i = 0; i < 3; i++) if (k > 0.15 + i * 0.3) badge('?', 260 + i * 290, 900, '#ffe066', 110, Math.sin(t * 4 + i) * 0.2);
    bean('cap', W / 2, 1795, 1.25, { t, eyes: 'normal', brow: 1, worry: true, mouth: 'flat', la: 100 + Math.sin(t * 4) * 20, ra: 100, look: Math.sin(t * 2) });
  },
  gps(u, k, d, t) {
    desert('#b197fc', '#e5dbff', '#e3cfa6', 1000);
    rock(540, 1230, 1.5);
    // GPS box sliding in
    const gx = lerp(1300, 560, easeOut(k * 2));
    rrect(gx - 70, 1030, 140, 80, 14); path('#343a40', INK, 8);
    circle(gx + 40, 1070, 14); path(Math.sin(t * 10) > 0 ? '#69db7c' : '#2b8a3e', null);
    line(gx - 40, 1030, gx - 40, 960, INK, 6); circle(gx - 40, 955, 10); path('#ff6b6b', INK, 4);
    for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.arc(gx - 40, 955, 40 + i * 35 + (t * 60) % 35, -2.4, -0.7); path(null, 'rgba(105,219,124,0.8)', 8); }
    // waiting clock
    const ca = ss(0.5, 0.65, k);
    save(() => { ctx.globalAlpha = ca; ctx.translate(820, 450); circle(0, 0, 110); path('#fff', INK, 10); line(0, 0, Math.cos(t * 5) * 80, Math.sin(t * 5) * 80, INK, 10); line(0, 0, Math.cos(t / 2) * 50, Math.sin(t / 2) * 50, '#ff6b6b', 12); });
    bean('pip', 220, 1795, 1.2, { t, eyes: 'normal', mouth: 'grin', ra: 120, la: 20, look: 1, tilt: 0.04 * Math.sin(t * 3) });
  },
  caught(u, k, d, t) {
    desert('#4dabf7', '#a5d8ff', '#e9d3a8', 1000);
    const x = lerp(240, 720, ss(0.3, 1, k));
    trail(100, 1250, x, 1250, 50);
    rock(x, 1250, 1.0, { face: true });
    // laptop with GPS map
    rrect(150, 300, 780, 520, 30); path('#212529', INK, 10);
    rrect(185, 335, 710, 450, 16); path('#e6fcf5', null);
    const mx = lerp(300, 760, ss(0.3, 1, k));
    line(300, 560, mx, 560 - (mx - 300) * 0.15, '#ff6b6b', 10); circle(mx, 560 - (mx - 300) * 0.15, 22 + 6 * Math.sin(t * 10)); path('#ff6b6b', INK, 6);
    if (k > 0.45) badge('MOVING!', W / 2, 410, '#69db7c', 100, -0.06);
    bean('pip', 300, 1795, 1.15, { t, eyes: 'wide', mouth: 'grin', la: 170, ra: 170, hop: k > 0.45 });
    bean('ranger', 820, 1795, 1.1, { t, eyes: 'happy', mouth: 'grin', la: 160, ra: 20, flip: true, hop: k > 0.5 });
  },
  ice(u, k, d, t) {
    sky('#1c2a4a', '#4c6ef5');
    circle(860, 300, 70); path('#fff3bf', INK, 6);
    for (let i = 0; i < 25; i++) { const r = rnd(i + 11); circle(r() * W, r() * 700, 3); path('#fff', null); }
    ground(1000, '#c5b28f');
    // shallow pond freezing
    const fz = ss(0.15, 0.7, k);
    ell(W / 2, 1300, 560, 260); path('#74c0fc', INK, 8);
    save(() => { ell(W / 2, 1300, 560, 260); ctx.clip(); ctx.fillStyle = 'rgba(235,248,255,' + (0.85 * fz) + ')'; ctx.fillRect(0, 1000, W, 600); for (let i = 0; i < 6; i++) line(150 + i * 160, 1150, 230 + i * 160, 1450, 'rgba(255,255,255,0.8)', 6); });
    rock(300, 1300, 0.6); rock(760, 1340, 0.5);
    // pencil vs ice slice
    const p = backOut(ss(0.5, 0.75, k));
    save(() => { ctx.translate(W / 2, 640); ctx.scale(p, p);
      rrect(-380, -70, 700, 60, 8); path('#ffd43b', INK, 8); ctx.beginPath(); ctx.moveTo(320, -70); ctx.lineTo(400, -40); ctx.lineTo(320, -10); ctx.closePath(); path('#f8d9a8', INK, 8);
      rrect(-380, 40, 700, 30, 6); path('#d0ebff', INK, 6);
      text('PENCIL', -40, -150, 60, '#ffd43b', 'Fredoka', INK, 10); text('ICE', -40, 140, 60, '#d0ebff', 'Fredoka', INK, 10); });
    bean('kid', 880, 1795, 1.05, { t, eyes: 'wide', mouth: 'o', la: 40, ra: 40, flip: true, tilt: Math.sin(t * 20) * 0.03 });
  },
  cracks(u, k, d, t) {
    sky('#ffd43b', '#fff3bf');
    const sr = 120 + 10 * Math.sin(t * 4);
    sunburst(W / 2, 330, t, 'rgba(255,255,255,0.0)', 'rgba(255,240,180,0.5)', 14);
    circle(W / 2, lerp(500, 330, easeOut(k)), sr); path('#ffa94d', INK, 8);
    ground(900, '#c5b28f');
    rrect(60, 950, W - 120, 700, 60); path('#a5d8ff', INK, 8);
    const c = ss(0.35, 0.8, k);
    // ice sheets drifting apart
    const sheets = [[100, 990, 420, 300], [560, 990, 420, 300], [100, 1320, 420, 290], [560, 1320, 420, 290]];
    sheets.forEach(([x, y, w, h], i) => { const dx = (i % 2 ? 1 : -1) * c * 25, dy = (i < 2 ? -1 : 1) * c * 18; rrect(x + dx, y + dy, w, h, 20); path('rgba(240,250,255,0.95)', INK, 6); line(x + dx + 40, y + dy + 40, x + dx + 140, y + dy + 100, '#d0ebff', 8); });
    if (k > 0.45) badge('CRACK!', W / 2, 700, '#ffffff', 120, -0.1);
    bean('cap', 900, 1795, 1.0, { t, eyes: 'normal', mouth: 'smile', talk: true, ra: 160, prop: 'pointer', flip: true });
  },
  push(u, k, d, t) {
    sky('#63e6be', '#e6fcf5'); clouds(t, 120, 4, 5);
    ground(1000, '#c5b28f');
    rrect(-100, 1080, W + 200, 600, 0); path('#a5d8ff', INK, 8);
    const x = lerp(-60, 260, easeOut(k));
    // big ice panel shoving a rock
    save(() => { ctx.translate(x, 0); ctx.beginPath(); ctx.moveTo(-200, 1100); ctx.lineTo(380, 1110); ctx.lineTo(420, 1420); ctx.lineTo(-200, 1440); ctx.closePath(); path('rgba(240,250,255,0.9)', INK, 8); line(0, 1180, 200, 1300, '#d0ebff', 10); });
    const rx = x + 540;
    trail(500, 1330, rx, 1330, 50);
    rock(rx, 1330, 1.1, { face: true, rot: Math.sin(t * 9) * 0.03 });
    for (let i = 0; i < 4; i++) { const ax = ((u * 300 + i * 260) % 1200) - 100; arrow(ax, 400 + i * 140, ax + 160, 400 + i * 140, '#ffffff', 12); }
    if (k > 0.55) save(() => { ctx.translate(780, 820); ctx.scale(backOut((k - 0.55) * 4), backOut((k - 0.55) * 4)); rrect(-150, -60, 300, 120, 20); path('#ffd43b', INK, 8); text('GLASS', 0, -8, 50, INK, 'Fredoka', null); text('BULLDOZER', 0, 40, 36, INK, 'Fredoka', null); });
    bean('pip', 200, 1795, 1.15, { t, eyes: 'happy', mouth: 'grin', la: 90, ra: 90, look: 1 });
  },
  payoff(u, k, d, t) {
    sunburst(W / 2, 700, t, '#d0bfff', '#b197fc', 18);
    // crossed-out rock-with-sail, then ice-with-sail
    const s1 = 1 - ss(0.45, 0.6, k), s2 = backOut(ss(0.5, 0.75, k));
    save(() => { ctx.globalAlpha = s1; rock(W / 2, 800, 1.6); line(W / 2, 680, W / 2, 380, INK, 12); ctx.beginPath(); ctx.moveTo(W / 2 + 10, 390); ctx.lineTo(W / 2 + 200, 640); ctx.lineTo(W / 2 + 10, 640); ctx.closePath(); path('#fff', INK, 8);
      if (k > 0.25) { line(W / 2 - 220, 350, W / 2 + 220, 860, '#ff6b6b', 26); line(W / 2 + 220, 350, W / 2 - 220, 860, '#ff6b6b', 26); } });
    save(() => { ctx.translate(W / 2, 750 + Math.sin(t * 3) * 15); ctx.scale(s2, s2); rrect(-260, 60, 520, 90, 20); path('#e7f5ff', INK, 8); line(0, 60, 0, -300, INK, 12); ctx.beginPath(); ctx.moveTo(10, -290); ctx.lineTo(220, 30); ctx.lineTo(10, 30); ctx.closePath(); path('#ffffff', INK, 8); text('ICE', -130, 30, 60, '#4dabf7', 'Fredoka', INK, 8); });
    if (k > 0.65) for (let i = 0; i < 4; i++) sparkle(220 + i * 220, 330 + (i % 2) * 120, 30, t + i);
    bean('cap', 260, 1795, 1.2, { t, eyes: 'happy', mouth: 'grin', la: 20, ra: 160, hop: k > 0.6 });
    bean('kid', 820, 1795, 1.05, { t, eyes: k > 0.6 ? 'happy' : 'wide', mouth: 'grin', la: 160, ra: 160, flip: true });
  },
  loop(u, k, d, t) {
    desert('#ff922b', '#ffd8a8', '#e9cfa3', 1000);
    const z = lerp(1, 1.3, easeOut(k));
    save(() => { ctx.translate(W / 2, 1250); ctx.scale(z, z); ctx.translate(-W / 2, -1250);
      trail(200, 1300, lerp(500, 620, k), 1260, 60); rock(lerp(500, 620, k), 1260, 1.3, { face: true }); });
    bean('ranger', 230, 1795, 1.1, { t, eyes: 'normal', mouth: 'o', la: 20, ra: 140, look: 1 });
  },
});
