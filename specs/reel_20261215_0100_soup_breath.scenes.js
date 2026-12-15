// Pursed-lip "soup" breathing (stress-somatic, do-this-now). Original Luma beans cast.
CAST.lu = { body: '#9775fa', belly: '#d0bfff', hat: 'beanie', hatColor: '#ffa94d' };
function pop(x, y, k, a, b, fn) { const p = backOut(ss(a, b, k)); if (p <= 0) return; save(() => { ctx.translate(x, y); ctx.scale(p, p); fn(); }); }
function softBg(top, bot, t, seed) {
  sky(top, bot); const R = rnd(seed);
  for (let i = 0; i < 9; i++) { const x = R() * W, y = 150 + R() * 1500 + Math.sin(t * 0.6 + i) * 30, r = 40 + R() * 90;
    ctx.globalAlpha = 0.2; circle(x, y, r); path('#ffffff', null); ctx.globalAlpha = 1; }
}
// soup bowl with wavy steam; steam bends away when blown (blow 0..1)
function soup(x, y, s, t, blow = 0) {
  save(() => { ctx.translate(x, y); ctx.scale(s, s);
    for (let i = 0; i < 3; i++) { ctx.beginPath(); const bx = -70 + i * 70;
      for (let j = 0; j <= 20; j++) { const q = j / 20; ctx.lineTo(bx + Math.sin(q * 6 + t * 4 + i) * 18 + blow * q * q * 160, -60 - q * 220); }
      ctx.globalAlpha = 0.85 - blow * 0.4; path(null, '#ffffff', 16); ctx.globalAlpha = 1; }
    ell(0, -40, 170, 36); path('#ffa94d', INK, 8);
    ctx.beginPath(); ctx.moveTo(-170, -40); ctx.bezierCurveTo(-160, 90, 160, 90, 170, -40); path('#ff6b6b', INK, 9);
    rrect(-60, 60, 120, 26, 12); path('#ff6b6b', INK, 7);
    circle(-50, -45, 10); path('#69db7c', null); circle(40, -38, 8); path('#ffd43b', null);
  });
}
// puffs of breath leaving a mouth at (x,y) to the right
function breathPuffs(x, y, t, n = 4, dir = 1, slow = 1) {
  for (let i = 0; i < n; i++) { const q = (t * 0.5 * slow + i / n) % 1;
    ctx.globalAlpha = 0.9 * (1 - q); circle(x + dir * (20 + q * 260), y - q * 30 + Math.sin(q * 8 + i) * 12, 10 + q * 26); path('#ffffff', INK, 4); ctx.globalAlpha = 1; }
}
function racingHeart(x, y, s, t, fast) { const b = 1 + 0.12 * Math.max(0, Math.sin(t * (fast ? 16 : 5))); heart(x, y, s * b); }
const MOUTH = s => 1795 - 173 * s;

Object.assign(SCENES, {
  hook(u, k, d, t) {
    softBg('#ffc9c9', '#fff5f5', t, 1);
    const calm = ss(0.45, 0.9, k);
    racingHeart(300, 480, 2.4 - calm * 0.6, t, calm < 0.5);
    if (calm < 0.5) for (let i = 0; i < 3; i++) { const a = t * 6 + i * 2.1; line(300 + Math.cos(a) * 170, 480 + Math.sin(a) * 140, 300 + Math.cos(a) * 210, 480 + Math.sin(a) * 175, '#e03131', 10); }
    pop(760, 620, k, 0.35, 0.6, () => soup(0, 0, 1.25, t, ss(0.6, 0.9, k)));
    bean('lu', 420, 1795, 1.3, { t, eyes: calm > 0.5 ? 'happy' : 'wide', mouth: 'o', worry: calm < 0.5, la: 20, ra: 60 });
    if (k > 0.55) breathPuffs(420, MOUTH(1.3), t, 4, 1, 1.2);
  },
  name(u, k, d, t) {
    sunburst(540, 560, t, '#d3f9d8', '#b2f2bb', 14);
    // giant puckered lips
    pop(540, 520, k, 0.05, 0.35, () => { const w = 1 + 0.06 * Math.sin(t * 3);
      ell(0, 0, 170 * w, 110); path('#ff6b8a', INK, 12); ell(0, 0, 60, 40); path('#7a1f3d', INK, 8); line(-160, 0, -60, 0, INK, 6); line(60, 0, 160, 0, INK, 6); });
    breathPuffs(620, 520, t, 4, 1, 0.8);
    pop(540, 880, k, 0.35, 0.6, () => sign('PURSED LIP BREATHING', 0, 0, { size: 62, fill: '#ffd43b' }));
    bean('pip', 260, 1795, 1.05, { t, mouth: 'smile', talk: 1, la: 30, ra: 150, prop: 'pointer' });
    bean('lu', 800, 1795, 1.15, { t, eyes: 'wide', mouth: 'o', la: 10, ra: 10, look: -1 });
  },
  relax(u, k, d, t) {
    room('#e7f5ff', '#c5a3ff', 1560);
    // armchair
    rrect(250, 1150, 580, 420, 60); path('#748ffc', INK, 10);
    rrect(180, 1350, 130, 260, 40); path('#5c7cfa', INK, 9); rrect(770, 1350, 130, 260, 40); path('#5c7cfa', INK, 9);
    const drop = easeOut(ss(0.2, 0.7, k));
    bean('lu', 540, 1690, 1.25, { t, eyes: drop > 0.5 ? 'happy' : 'normal', mouth: 'smile', la: lerp(70, 15, drop), ra: lerp(70, 15, drop), bounce: 0.5 });
    // shoulder arrows going down
    for (const sx of [380, 700]) arrow(sx, lerp(560, 600, drop), sx, lerp(640, 760, drop), '#4dabf7', 14);
    pop(540, 330, k, 0.5, 0.8, () => badge('SHOULDERS DOWN', 0, 0, '#ffffff', 80, -0.04));
  },
  inhale(u, k, d, t) {
    softBg('#d0ebff', '#e7f5ff', t, 4);
    const p = ss(0.05, 0.95, k), r = 140 + 110 * p;
    ctx.globalAlpha = 0.3; circle(540, 600, r + 40); path('#74c0fc', null); ctx.globalAlpha = 1;
    ring(540, 600, 200, p, '#339af0');
    text('IN', 540, 590, 120, '#ffffff'); text(k < 0.55 ? '1' : '2', 540, 720, 90, '#1c7ed6', 'Fredoka', '#ffffff', 10);
    // air flowing into the nose
    for (let i = 0; i < 3; i++) { const q = 1 - ((t * 0.7 + i / 3) % 1); ctx.globalAlpha = 1 - q; circle(540 + q * 220, MOUTH(1.3) - 70 - q * 60, 12 + q * 14); path('#ffffff', INK, 4); ctx.globalAlpha = 1; }
    bean('lu', 540, 1795, 1.3, { t, eyes: 'happy', mouth: 'smile', la: 10, ra: 10 });
    text('nose', 830, 1000, 70, '#1c7ed6', 'Fredoka', '#ffffff', 10);
  },
  pucker(u, k, d, t) {
    sunburst(540, 600, t, '#fff3bf', '#ffe066', 12);
    // music notes of a whistle
    for (let i = 0; i < 3; i++) { const q = (t * 0.6 + i / 3) % 1; ctx.globalAlpha = 1 - q;
      text('♪', 640 + q * 260, 700 - q * 300 + Math.sin(q * 9) * 30, 90, '#7048e8'); ctx.globalAlpha = 1; }
    pop(540, 420, k, 0.4, 0.7, () => bubble('like a whistle', 0, 0, -40, 160, { size: 62 }));
    bean('lu', 540, 1795, 1.35, { t, eyes: 'normal', mouth: 'o', la: 10, ra: 10, tilt: Math.sin(t * 2) * 0.03 });
    sparkle(700, MOUTH(1.35), 26, t);
  },
  exhale(u, k, d, t) {
    softBg('#c3fae8', '#e6fcf5', t, 5);
    const p = ss(0.05, 0.98, k), cnt = Math.min(4, 1 + Math.floor(k * 4.2));
    ctx.globalAlpha = 0.3; circle(540, 560, 250 - 110 * p); path('#63e6be', null); ctx.globalAlpha = 1;
    ring(540, 560, 200, p, '#12b886');
    text('OUT', 540, 550, 110, '#ffffff'); text(String(cnt), 540, 680, 90, '#0ca678', 'Fredoka', '#ffffff', 10);
    soup(820, 1560, 0.8, t, 0.8);
    bean('lu', 380, 1795, 1.3, { t, eyes: 'happy', mouth: 'o', la: 10, ra: 10 });
    breathPuffs(380 + 20, MOUTH(1.3), t, 5, 1, 0.6);
  },
  again(u, k, d, t) {
    sky('#e5dbff', '#f3f0ff'); clouds(t, 40, 3, 5, 0.8);
    const inn = k < 0.45, p = inn ? ss(0, 0.45, k) : 1 - ss(0.45, 1, k);
    ctx.globalAlpha = 0.35; circle(540, 600, 120 + 140 * p); path('#b197fc', null); ctx.globalAlpha = 1;
    ring(540, 600, 210, k, '#7048e8');
    text(inn ? 'IN' : 'OUT', 540, 625, 110, '#ffffff');
    bean('kid', 300, 1795, 1.05, { t, eyes: 'happy', mouth: inn ? 'smile' : 'o', la: 10, ra: 10 });
    bean('lu', 760, 1795, 1.15, { t, eyes: 'happy', mouth: inn ? 'smile' : 'o', la: 10, ra: 10, seed: 6 });
    if (!inn) { breathPuffs(300, MOUTH(1.05), t, 3, -1, 0.6); breathPuffs(760, MOUTH(1.15), t, 3, 1, 0.6); }
  },
  door(u, k, d, t) {
    room('#fff4e6', '#ffd8a8', 1560);
    // a doorway closing to a crack, air puffs squeezing slowly through
    const c = easeOut(ss(0.05, 0.5, k)), gap = lerp(300, 40, c);
    rrect(340, 260, 400, 760, 20); path('#ffe8cc', INK, 10);
    rrect(340 + gap, 270, 400 - gap - 10, 740, 10); path('#d9480f', INK, 9); circle(380 + gap, 650, 16); path('#ffd43b', INK, 5);
    const spd = lerp(1.6, 0.5, c);
    for (let i = 0; i < 6; i++) { const q = (t * 0.5 * spd + i / 6) % 1, x = lerp(120, 960, q), y = 640 + Math.sin(i * 2 + t) * lerp(220, 20, c) * (x < 360 ? 1 : 0.3);
      ctx.globalAlpha = 0.9; circle(x, y, 26); path('#ffffff', INK, 5); ctx.globalAlpha = 1; }
    pop(540, 180, k, 0.55, 0.8, () => badge('SLOW AIR', 0, 0, '#ffffff', 84, 0.03));
    bean('pip', 820, 1795, 1.1, { t, mouth: 'smile', talk: 1, la: 150, ra: 20, prop: 'pointer', flip: true });
  },
  calm(u, k, d, t) {
    sunburst(540, 600, t * 0.5, '#d0ebff', '#a5d8ff', 14);
    // body glow and a slowing heart
    const g = ss(0.1, 0.8, k);
    racingHeart(540, 520, 2.2, t * lerp(1, 0.4, g), false);
    for (let i = 0; i < 3; i++) { const q = (t * 0.4 + i / 3) % 1; ctx.globalAlpha = (1 - q) * 0.6; circle(540, 520, 120 + q * 280); path(null, '#4dabf7', 10); ctx.globalAlpha = 1; }
    pop(540, 900, k, 0.6, 0.85, () => sign('RELAX', 0, 0, { size: 90, fill: '#69db7c' }));
    bean('lu', 540, 1795, 1.3, { t, eyes: 'happy', mouth: 'smile', la: 30 + 20 * g, ra: 30 + 20 * g, bounce: 0.4 });
    sparkle(320, 1350, 30, t); sparkle(760, 1300, 26, t + 1);
  },
  minute(u, k, d, t) {
    room('#f8f0fc', '#eebefa', 1560);
    // desk + laptop with stress pings, then a timer
    rrect(560, 1250, 420, 30, 10); path('#b07a4a', INK, 8); rrect(640, 1080, 260, 170, 14); path('#495057', INK, 8);
    for (let i = 0; i < 2; i++) { const y = 1000 - ((t * 0.6 + i * 0.5) % 1) * 200; badge('!', 700 + i * 140, y, '#ff6b6b', 70); }
    save(() => { ctx.translate(320, 560); const a = k * Math.PI * 2;
      circle(0, 0, 190); path('#ffffff', INK, 12); ctx.beginPath(); ctx.moveTo(0, 0); ctx.arc(0, 0, 170, -Math.PI / 2, -Math.PI / 2 + a); ctx.closePath(); path('#ffd43b', null);
      line(0, 0, Math.sin(a) * 150, -Math.cos(a) * 150, INK, 12); rrect(-30, -240, 60, 40, 8); path('#adb5bd', INK, 6); });
    text('1 MIN', 320, 830, 80, '#ffffff');
    bean('lu', 400, 1795, 1.2, { t, eyes: 'happy', mouth: 'o', la: 10, ra: 10 });
    breathPuffs(400, MOUTH(1.2), t, 3, 1, 0.6);
  },
  loop(u, k, d, t) {
    softBg('#ffc9c9', '#fff5f5', t, 7);
    racingHeart(540, 520, 2 + 0.5 * k, t, true);
    pop(540, 860, k, 0.3, 0.6, () => soup(0, 0, 0.9, t, 0));
    bean('lu', 540, 1795, 1.3, { t, eyes: 'wide', mouth: 'o', la: 20, ra: 20, worry: true, tilt: Math.sin(t * 20) * 0.02 });
  },
});
