// Why a war saved the Leaning Tower of Pisa (story). Chalkboard look: green boards, pastel chalk lines.
CAST.mason = { body: PAL.c, belly: PAL.light, hat: 'beanie', hatColor: PAL.a, shape: 'box', pattern: 'stripes' }; // medieval stonemason
CAST.engy = { body: PAL.b, belly: PAL.light, hat: 'hard', glasses: true, shape: 'box', pattern: 'spots' };      // modern engineer

function board(c1, c2, seed) {
  sky(c1 || PAL.bg1, c2 || PAL.bg2);
  const r = rnd(seed || 3);
  save(() => { ctx.globalAlpha = 0.06; ctx.fillStyle = PAL.light; for (let i = 0; i < 9; i++) { ell(r() * W, r() * H, 120 + r() * 220, 40 + r() * 60, r() * 3); ctx.fill(); } });
}
function chalk(s, x, y, size, c, rot) { save(() => { ctx.translate(x, y); ctx.rotate(rot || 0); text(s, 0, 0, size, c || PAL.light, 'Fredoka', null); }); }
function scribble(x1, y1, x2, y2, c, lw) { line(x1, y1, x2, y2, c || PAL.light, lw || 7); }
// tower: base centre (x, y), scale s, tilt (rad, + = leans right), floors drawn, curve = top floors bent back
function tower(x, y, s, tilt, floors, o = {}) {
  floors = floors ?? 8;
  save(() => {
    ctx.translate(x, y); ctx.rotate(tilt); ctx.scale(s, s);
    const fh = 78, w = 150;
    const full = Math.floor(floors), part = floors - full;
    for (let i = 0; i < Math.ceil(floors); i++) {
      const h = i < full ? fh : fh * part; if (h <= 1) continue;
      const bend = o.curve && i >= 3 ? -(i - 2) * 0.035 * o.curve : 0;
      const off = o.curve && i >= 3 ? (i - 2) * -6 * o.curve : 0;
      save(() => {
        ctx.translate(off, -i * fh); ctx.rotate(bend);
        const ww = i === 7 ? w * 0.72 : w;
        rrect(-ww / 2, -h, ww, h, 6); path(PAL.light, INK, 5);
        if (h > fh * 0.6) for (let a = 0; a < (i === 0 ? 3 : 5); a++) {
          const n = i === 0 ? 3 : 5, ax = -ww / 2 + (a + 0.5) * ww / n;
          ctx.beginPath(); ctx.moveTo(ax - 9, -8); ctx.lineTo(ax - 9, -h + 30); ctx.arc(ax, -h + 30, 9, Math.PI, 0); ctx.lineTo(ax + 9, -8); ctx.closePath(); path(PAL.bg2, null);
        }
        if (o.tall && i >= 3) { line(ww / 2 + 14, -4, ww / 2 + 14, -h + 4, PAL.a, 6); line(-ww / 2 - 14, -10, -ww / 2 - 14, -h + 10, PAL.b, 6); }
        line(-ww / 2, -h, ww / 2, -h, PAL.dark, 4);
      });
    }
    if (o.flag) { line(0, -floors * fh, 0, -floors * fh - 70, INK, 5); ctx.beginPath(); ctx.moveTo(0, -floors * fh - 70); ctx.lineTo(50, -floors * fh - 55); ctx.lineTo(0, -floors * fh - 40); path(PAL.a, INK, 4); }
  });
}
function pigeon(x, y, s, t, flap) {
  save(() => { ctx.translate(x, y); ctx.scale(s, s);
    ell(0, 0, 46, 32); path(PAL.light, INK, 5); circle(38, -30, 20); path(PAL.light, INK, 5);
    ctx.beginPath(); ctx.moveTo(56, -30); ctx.lineTo(74, -24); ctx.lineTo(56, -20); path(PAL.c, INK, 3);
    circle(44, -34, 4); ctx.fillStyle = PAL.dark; ctx.fill();
    const a = flap ? Math.sin(t * 25) * 0.8 : 0.2;
    save(() => { ctx.translate(-5, -10); ctx.rotate(-a); ell(-20, -10, 34, 14, -0.3); path(PAL.b, INK, 4); });
    line(-6, 30, -10, 48, PAL.a, 4); line(10, 30, 12, 48, PAL.a, 4);
  });
}
function soilLayers(y0, k, t) {
  const cols = [PAL.bg2, '#4a6b4f', '#5d7a5a'];
  for (let i = 0; i < 3; i++) { ctx.fillStyle = cols[i]; ctx.fillRect(-200, y0 + i * 150, W + 400, 150); line(-200, y0 + i * 150, W + 200, y0 + i * 150 + Math.sin(t + i) * 6, PAL.light, 4); }
  const r = rnd(11);
  for (let i = 0; i < 70; i++) { const x = r() * W, y = y0 + 20 + r() * 420; circle(x, y, 4 + r() * 6); path(i % 3 ? PAL.c : PAL.a, null); }
  for (let i = 0; i < 8; i++) { const x = 80 + i * 130, y = y0 + 330 + (i % 2) * 60; ctx.beginPath(); ctx.arc(x, y, 22, Math.PI, 0); path(null, PAL.light, 4); for (let j = -2; j <= 2; j++) line(x, y, x + j * 9, y - 20, PAL.light, 2); }
}

Object.assign(SCENES, {
  hook(u, k, d, t) {
    board(PAL.bg1, PAL.bg2, 1);
    const wob = Math.sin(u * 3) * 0.02;
    const freeze = ss(0.55, 0.75, k);
    tower(470, 1060, 1.05, 0.12 + wob * (1 - freeze) + 0.08 * (1 - freeze) * ss(0.2, 0.5, k), 8, { flag: true });
    // MISTAKE label + arrow
    if (k > 0.1) { chalk('MISTAKE?', 830, 330, 78, PAL.a, 0.12); arrow(800, 390, 650, 520, PAL.a, 10); }
    // war stamp
    if (k > 0.55) save(() => { const p = backOut((k - 0.55) * 4); ctx.translate(820, 760); ctx.scale(p, p); ctx.rotate(-0.15);
      line(-90, -90, 90, 90, PAL.light, 16); line(90, -90, -90, 90, PAL.light, 16); rrect(-130, 100, 260, 90, 20); path(PAL.a, INK, 6); text('WAR', 0, 148, 64, PAL.dark, 'Fredoka', null); });
    for (let i = 0; i < 3; i++) sparkle(200 + i * 330, 250 + Math.sin(t * 2 + i) * 30, 26, t + i);
    bean('mason', 250, 1795, 1.2, { t, eyes: 'wide', mouth: 'o', la: 160, ra: 150, look: 1 });
    bean('engy', 830, 1795, 1.05, { t, eyes: k > 0.55 ? 'happy' : 'wide', mouth: k > 0.55 ? 'grin' : 'o', ra: 170, la: 20, flip: true });
  },
  start(u, k, d, t) {
    board(PAL.bg2, PAL.bg1, 2);
    // chalk sun + hills
    circle(880, 300, 80 + Math.sin(t * 2) * 4); path(null, PAL.c, 8);
    for (let i = 0; i < 10; i++) { const a = i * 0.63 + t * 0.3; line(880 + Math.cos(a) * 105, 300 + Math.sin(a) * 105, 880 + Math.cos(a) * 140, 300 + Math.sin(a) * 140, PAL.c, 6); }
    ctx.beginPath(); ctx.moveTo(-50, 1080); ctx.quadraticCurveTo(300, 960, 600, 1060); ctx.quadraticCurveTo(850, 990, 1130, 1070); path(null, PAL.d, 7);
    tower(540, 1060, 1.0, 0, lerp(0.4, 2.6, easeOut(k)), {});
    const yr = Math.round(lerp(1100, 1173, easeOut(clamp(k * 1.6))));
    chalk(String(yr), 250, 330, 130, PAL.c, -0.08);
    chalk('PISA, ITALY', 260, 470, 54, PAL.d, -0.05);
    // stone being carried
    const sx = lerp(160, 440, ss(0.1, 0.8, k));
    bean('mason', sx, 1795, 1.25, { t, eyes: 'happy', mouth: 'grin', la: 170, ra: 170, hop: true });
    rrect(sx - 70, 1795 - 1.25 * 470, 140, 70, 8); path(PAL.light, INK, 5);
    sign('BELL TOWER', 790, 1500, { size: 50, fill: PAL.bg1, color: PAL.light, rot: 0.04 });
  },
  lean(u, k, d, t) {
    board(PAL.bg1, '#24452f', 3);
    const tilt = 0.18 * ss(0.3, 0.9, k) + Math.sin(u * 4) * 0.01 * ss(0.3, 0.9, k);
    save(() => { ctx.translate(540, 760); const z = 1.25; ctx.scale(z, z); ctx.translate(-540, -760); tower(540, 1050, 1.6, tilt, 3, {}); });
    // protractor arc + angle
    line(540, 1050, 540, 320, PAL.d, 5);
    ctx.beginPath(); ctx.arc(540, 1050, 300, -Math.PI / 2, -Math.PI / 2 + tilt); path(null, PAL.c, 8);
    if (k > 0.4) chalk('1, 2, 3 FLOORS... TILT!', 540, 240, 62, PAL.a, -0.04);
    for (let i = 1; i <= 3; i++) if (k > 0.1 * i) chalk(String(i), 300, 1020 - (i - 0.5) * 125, 70, PAL.c);
    bean('mason', 820, 1795, 1.25, { t, eyes: 'wide', mouth: 'frown', worry: true, la: 150, ra: 160, tilt: -tilt * 0.6, flip: true });
  },
  sponge(u, k, d, t) {
    board(PAL.bg2, PAL.bg2, 4);
    soilLayers(900, k, t);
    // tower foot sinking on the right side
    const sink = ss(0.1, 0.9, k);
    tower(330, 900 + 30 * sink, 0.8, 0.06 + 0.1 * sink, 8, {});
    chalk('CLAY', 120, 980, 46, PAL.light); chalk('SAND', 120, 1130, 46, PAL.light); chalk('SHELLS', 140, 1270, 46, PAL.light);
    // sponge squish on the right
    const sq = 1 - 0.35 * (0.5 + 0.5 * Math.sin(u * 5));
    save(() => { ctx.translate(820, 760); ctx.scale(1, sq); rrect(-150, -110, 300, 220, 30); path(PAL.c, INK, 6); const r = rnd(4); for (let i = 0; i < 12; i++) { circle(-120 + r() * 240, -90 + r() * 180, 8 + r() * 10); path(PAL.bg2, null); } });
    save(() => { ctx.translate(820, 640 - 110 * (1 - sq)); rrect(-60, -120, 120, 120, 10); path(PAL.light, INK, 5); text('1t', 0, -55, 50, PAL.dark, 'Fredoka', null); });
    chalk('= SPONGE', 820, 420, 70, PAL.c, 0.05);
    bean('engy', 820, 1795, 1.1, { t, eyes: 'normal', mouth: 'smile', talk: true, ra: 160, prop: 'pointer', flip: true });
  },
  war(u, k, d, t) {
    board('#173224', PAL.bg1, 5);
    // flags
    const sway = Math.sin(t * 4) * 8;
    for (const [x, c, n] of [[250, PAL.a, 'PISA'], [830, PAL.b, 'GENOA']]) {
      line(x, 640, x, 260, PAL.light, 8);
      ctx.beginPath(); ctx.moveTo(x, 270); ctx.quadraticCurveTo(x + 90, 250 + sway, x + 180 * (x < 500 ? 1 : -1), 290); ctx.lineTo(x + 180 * (x < 500 ? 1 : -1), 400); ctx.quadraticCurveTo(x + 90, 380 - sway, x, 400); ctx.closePath(); path(c, INK, 5);
      chalk(n, x + 90 * (x < 500 ? 1 : -1), 470, 56, c);
    }
    // crossed swords clash
    const cl = Math.sin(u * 8);
    save(() => { ctx.translate(540, 380); ctx.rotate(0.7 + cl * 0.08); line(0, -150, 0, 150, PAL.light, 14); line(-40, 90, 40, 90, PAL.c, 10); });
    save(() => { ctx.translate(540, 380); ctx.rotate(-0.7 - cl * 0.08); line(0, -150, 0, 150, PAL.light, 14); line(-40, 90, 40, 90, PAL.c, 10); });
    // year counter + half-built tower with cobwebs
    const yrs = Math.floor(lerp(0, 98, ss(0.15, 0.95, k)));
    rrect(330, 700, 420, 140, 24); path(PAL.dark, INK, 5); chalk('+' + yrs + ' YEARS', 540, 772, 72, PAL.c);
    tower(540, 1060, 0.55, 0.12, 3.5, {});
    sign('WORK STOPPED', 540, 1520, { size: 52, fill: PAL.a, color: PAL.dark, rot: -0.05 });
    bean('mason', 230, 1795, 1.15, { t, eyes: 'happy', mouth: 'flat', la: 10, ra: 10, tilt: 0.25, bounce: 0.3 });
    if (k > 0.3) chalk('z z z', 330 + Math.sin(t * 2) * 10, 1300 - (u * 40) % 60, 60, PAL.light);
  },
  saved(u, k, d, t) {
    sunburst(W / 2, 700, t, PAL.bg1, PAL.bg2, 18);
    const p = backOut(k * 2.5);
    tower(540, 1060, 1.0, 0.1, 8, { flag: true });
    // halo
    ell(540 + 70, 380 + Math.sin(t * 3) * 8, 120, 30); path(null, PAL.c, 10);
    save(() => { ctx.translate(540, 250); ctx.scale(p, p); ctx.rotate(-0.06); text('SAVED!', 0, 0, 130, PAL.d, 'Fredoka', PAL.dark, 14); });
    for (let i = 0; i < 6; i++) sparkle(150 + i * 160, 600 + Math.sin(i * 2 + t * 3) * 50, 30, t + i);
    bean('mason', 260, 1795, 1.2, { t, eyes: 'happy', mouth: 'grin', la: 170, ra: 170, hop: true });
    bean('engy', 820, 1795, 1.15, { t, eyes: 'happy', mouth: 'grin', la: 160, ra: 40, flip: true });
  },
  squeeze(u, k, d, t) {
    board(PAL.bg2, PAL.bg1, 6);
    // split screen: before / after soil grains
    line(540, 250, 540, 1060, PAL.light, 6);
    chalk('SOFT', 270, 290, 70, PAL.a); chalk('FIRM', 810, 290, 70, PAL.d);
    const r = rnd(21);
    for (let i = 0; i < 40; i++) {
      const gx = r() * 380, gy = r() * 520;
      circle(80 + gx, 420 + gy + Math.sin(t * 3 + i) * 6, 12); path(PAL.c, null);
      const tight = ss(0, 0.8, k);
      circle(620 + lerp(gx, (i % 8) * 46, tight), lerp(420 + gy, 760 + Math.floor(i / 8) * 46, tight), 12); path(PAL.c, null);
    }
    // weight pressing down
    const wy = lerp(330, 600, easeOut(k));
    arrow(810, wy - 10, 810, wy + 120, PAL.light, 10);
    // slow clock
    circle(270, 1000, 60); path(PAL.dark, INK, 5); line(270, 1000, 270 + Math.cos(t * 4) * 45, 1000 + Math.sin(t * 4) * 45, PAL.c, 6); line(270, 1000, 270 + Math.cos(t * 0.5) * 30, 1000 + Math.sin(t * 0.5) * 30, PAL.c, 8);
    bean('engy', 300, 1795, 1.2, { t, eyes: 'normal', mouth: 'smile', talk: true, ra: 150, la: 20, prop: 'pointer' });
    pigeon(800, 1650, 1.3, t, false);
  },
  curved(u, k, d, t) {
    board(PAL.bg1, '#244a33', 7);
    const z = lerp(1.0, 1.12, k);
    save(() => { ctx.translate(480, 700); ctx.scale(z, z); ctx.translate(-480, -700); tower(480, 1060, 1.05, 0.13, 8, { curve: ss(0.15, 0.6, k) * 1.4, tall: k > 0.3 }); });
    if (k > 0.3) { chalk('TALLER', 820, 520, 56, PAL.a, 0.1); arrow(790, 560, 650, 640, PAL.a, 8); }
    // banana doodle
    if (k > 0.65) save(() => { const p = backOut((k - 0.65) * 4); ctx.translate(860, 300); ctx.scale(p, p); ctx.rotate(0.4);
      ctx.beginPath(); ctx.moveTo(-90, -40); ctx.quadraticCurveTo(0, 90, 100, -50); ctx.quadraticCurveTo(0, 40, -90, -40); path(PAL.c, INK, 5); });
    bean('mason', 830, 1795, 1.2, { t, eyes: 'wide', mouth: 'grin', la: 30, ra: 165, flip: true });
  },
  closed(u, k, d, t) {
    board('#1a3326', PAL.bg2, 8);
    chalk('1990', 540, 260, 120, PAL.c, -0.05);
    const tilt = lerp(0.13, 0.17, ss(0, 0.6, k)) + Math.sin(u * 5) * 0.005;
    tower(470, 1060, 0.95, tilt, 8, { flag: true });
    // barrier tape
    save(() => { ctx.translate(540, 980); ctx.rotate(-0.05); rrect(-480, -35, 960, 70, 8); path(PAL.c, INK, 5);
      for (let i = 0; i < 10; i++) { ctx.beginPath(); ctx.moveTo(-470 + i * 100, -33); ctx.lineTo(-430 + i * 100, -33); ctx.lineTo(-470 + i * 100 + 30, 33); ctx.lineTo(-510 + i * 100 + 30, 33); ctx.closePath(); path(PAL.a, null); }
      text('CLOSED', 0, 4, 54, PAL.dark, 'Fredoka', null); });
    pigeon(780, 420 + Math.sin(t * 6) * 20, 1.1, t, true);
    bean('engy', 780, 1795, 1.25, { t, eyes: 'wide', mouth: 'o', la: 160, ra: 160, worry: true, flip: true });
  },
  fix(u, k, d, t) {
    board(PAL.bg2, PAL.bg1, 9);
    soilLayers(1060, k, t);
    const back = ss(0.2, 0.85, k);
    tower(420, 1060, 0.9, lerp(0.17, 0.12, back), 8, {});
    // drill pulling soil from the high (left/north) side
    line(140, 1060, 300, 1240, PAL.light, 12);
    for (let i = 0; i < 6; i++) { const q = ((u * 0.9 + i / 6) % 1); circle(lerp(300, 140, q), lerp(1240, 1060, q) - 10, 9); path(PAL.c, null); }
    rrect(60, 960, 120, 100, 12); path(PAL.b, INK, 5);
    // ruler with the gain
    if (k > 0.5) { line(760, 380, 760, 620, PAL.d, 8); line(730, 380, 790, 380, PAL.d, 8); line(730, 620, 790, 620, PAL.d, 8); chalk('~ HALF', 900, 470, 54, PAL.d); chalk('A METRE', 900, 540, 54, PAL.d); }
    arrow(560, 330, 440, 300, PAL.c, 9);
    bean('engy', 820, 1795, 1.2, { t, eyes: 'happy', mouth: 'grin', la: 165, ra: 30, flip: true, hop: k > 0.8 });
  },
  photo(u, k, d, t) {
    board(PAL.bg1, PAL.bg2, 10);
    tower(560, 1060, 1.0, 0.12, 8, { flag: true });
    // camera frame
    const fz = lerp(1.08, 1, easeOut(k));
    save(() => { ctx.translate(540, 980); ctx.scale(fz, fz); const L = 90;
      for (const [sx, sy] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) { line(sx * 470, sy * 760, sx * 470 - sx * L, sy * 760, PAL.light, 10); line(sx * 470, sy * 760, sx * 470, sy * 760 - sy * L, PAL.light, 10); } });
    circle(980, 300, 16); path(k > 0.6 && (t * 3) % 1 < 0.5 ? PAL.a : PAL.bg2, null);
    if (k > 0.7) { ctx.fillStyle = `rgba(255,255,255,${0.5 * (1 - ss(0.7, 0.85, k))})`; ctx.fillRect(0, 0, W, H); }
    bean('mason', 830, 1795, 1.2, { t, eyes: 'happy', mouth: 'grin', la: 170, ra: 175, flip: true, tilt: -0.08 });
    bean('engy', 250, 1795, 1.1, { t, eyes: 'normal', mouth: 'smile', la: 20, ra: 120 });
  },
});
