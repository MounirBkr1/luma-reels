// "Snapping at everyone lately?" - 3 quiet habits that make you irritable (stress-habits, mistake-vs-solution)
function zig(x, y, s, col) { // angry jagged burst
  save(() => { ctx.translate(x, y); ctx.scale(s, s); ctx.beginPath();
    for (let i = 0; i < 16; i++) { const a = i * Math.PI / 8, r = i % 2 ? 70 : 120; ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r); }
    ctx.closePath(); path(col || '#ff8787', INK, 8); });
}
function steam(x, y, t, n) { for (let i = 0; i < (n || 3); i++) { const p = ((t * 0.8 + i / 3) % 1); ctx.globalAlpha = 1 - p; circle(x + Math.sin(p * 9 + i) * 25, y - p * 160, 20 + p * 30); path('#ffffff', '#adb5bd', 5); ctx.globalAlpha = 1; } }
function apple(x, y, s, bite) {
  save(() => { ctx.translate(x, y); ctx.scale(s, s);
    ell(-35, 0, 70, 80); path('#ff6b6b', INK, 8); ell(35, 0, 70, 80); path('#ff6b6b', INK, 8); ell(0, 0, 60, 70); path('#ff6b6b', null);
    if (bite) { circle(85, -20, 40); path('#fff5f5', INK, 6); }
    line(0, -70, 10, -120, '#8d5524', 10); ell(40, -105, 35, 16); path('#69db7c', INK, 6); });
}
function phone(x, y, s, glow) {
  save(() => { ctx.translate(x, y); ctx.scale(s, s);
    if (glow) { ctx.globalAlpha = 0.35; circle(0, 0, 220); path('#74c0fc', null); ctx.globalAlpha = 1; }
    rrect(-70, -125, 140, 250, 22); path('#343a40', INK, 8); rrect(-55, -105, 110, 205, 12); path('#a5d8ff', null);
    for (let i = 0; i < 4; i++) { rrect(-40, -90 + i * 48, 80, 30, 8); path('#ffffff', null); } });
}
function clockFace(x, y, r, hr, label) {
  save(() => { ctx.translate(x, y); circle(0, 0, r); path('#ffffff', INK, 10);
    for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6; line(Math.sin(a) * r * 0.8, -Math.cos(a) * r * 0.8, Math.sin(a) * r * 0.9, -Math.cos(a) * r * 0.9, INK, 6); }
    const ah = (hr % 12) / 12 * Math.PI * 2, am = hr * Math.PI * 2;
    line(0, 0, Math.sin(ah) * r * 0.5, -Math.cos(ah) * r * 0.5, INK, 12); line(0, 0, Math.sin(am) * r * 0.75, -Math.cos(am) * r * 0.75, '#ff6b6b', 8); circle(0, 0, 10); path(INK, null);
    if (label) text(label, 0, r + 60, 52, INK, 'Fredoka', null); });
}
Object.assign(SCENES, {
  hook(u, k, d, t) {
    sunburst(W / 2, 520, t, '#ffe3e3', '#ffc9c9');
    const p = backOut(ss(0.05, 0.3, k));
    save(() => { ctx.translate(W / 2, 470); ctx.scale(p, p); zig(0, 0, 2.2 + Math.sin(t * 12) * 0.05); text('GRRR!', 0, 25, 110, '#fff', 'Fredoka', INK, 12); });
    const q = backOut(ss(0.55, 0.8, k));
    save(() => { ctx.translate(W / 2, 830); ctx.scale(q, q); badge('3 HABITS', 0, 0, '#ffe066', 90, -0.05); });
    bean('kid', 230, 1795, 1.0, { t, eyes: 'wide', mouth: 'o', la: 140, ra: 40, look: 1 });
    bean('pip', 540, 1795, 1.25, { t, eyes: 'normal', brow: 1, mouth: 'frown', la: 100, ra: 100, bounce: 2, tilt: Math.sin(t * 20) * 0.03 });
    bean('cap', 850, 1795, 1.05, { t, eyes: 'wide', mouth: 'o', la: 30, ra: 150, flip: true });
    steam(470, 1080, t, 2); steam(610, 1080, t + 0.5, 2);
  },
  skip(u, k, d, t) {
    room('#e7f5ff', '#ced4da', 1460);
    clockFace(260, 400, 150, lerp(11.8, 12.6, k), 'LUNCH TIME');
    const pull = easeOut(ss(0.35, 0.75, k));
    save(() => { ctx.translate(lerp(760, 1180, pull), 520); ell(0, 40, 170, 40); path('#ffffff', INK, 8); rrect(-110, -40, 220, 70, 30); path('#ffd8a8', INK, 8); rrect(-120, -10, 240, 22, 10); path('#8ce99a', INK, 5); });
    if (k > 0.55) save(() => { const s = backOut(ss(0.55, 0.75, k)); ctx.translate(720, 830); ctx.scale(s, s); sign('1 MORE TASK', 0, 0, { size: 70, fill: '#fff3bf', rot: 0.04 }); });
    rrect(170, 1330, 740, 36, 10); path('#a0522d', INK, 8);
    rrect(430, 1230, 220, 110, 12); path('#495057', INK, 8);
    bean('kid', 540, 1795, 1.15, { t, eyes: 'normal', mouth: 'flat', brow: 1, la: 80 + Math.sin(t * 30) * 8, ra: 80 - Math.sin(t * 30) * 8 });
  },
  hangry(u, k, d, t) {
    const red = ss(0.1, 0.7, k);
    sky(`rgb(255,${Math.round(240 - red * 80)},${Math.round(240 - red * 90)})`, '#fff5f5');
    clockFace(220, 360, 120, 15, '3 PM');
    const p = backOut(ss(0.55, 0.8, k));
    save(() => { ctx.translate(690, 420); ctx.scale(p, p); ctx.rotate(-0.06); sign('HANGRY', 0, 0, { size: 110, fill: '#ff8787' }); text('= REAL', 0, 140, 80, INK, 'Fredoka', '#fff', 10); });
    for (let i = 0; i < 3; i++) { const a = (t * 2 + i) % 1; ctx.globalAlpha = 1 - a; text('GRUMBLE', 540 + (i - 1) * 260, 960 - a * 60, 40, '#e8590c', 'Fredoka', null); ctx.globalAlpha = 1; }
    steam(470, 1100, t, 3); steam(610, 1100, t + 0.4, 3);
    bean('kid', 540, 1795, 1.2, { t, eyes: 'normal', brow: 1, mouth: 'frown', la: 30, ra: 30, tilt: Math.sin(t * 25) * 0.04 * red, bounce: 1 });
  },
  snack(u, k, d, t) {
    sky('#d3f9d8', '#f4fce3'); clouds(t, 30, 3, 4);
    const p = backOut(ss(0.05, 0.3, k));
    save(() => { ctx.translate(W / 2, 300); ctx.scale(p, p); sign('KEEP A SNACK', 0, 0, { size: 90, fill: '#ffe066', rot: -0.03 }); });
    const ay = lerp(1200, 700, easeOut(ss(0.2, 0.5, k)));
    apple(700, ay + Math.sin(t * 3) * 10, 1.4, k > 0.6);
    if (k > 0.6) { heart(300, 680 + Math.sin(t * 4) * 12, 1.2); heart(880, 560 + Math.sin(t * 4 + 1) * 12, 0.9); sparkle(220, 900, 35, t); sparkle(900, 900, 30, t + 1); }
    bean('kid', 440, 1795, 1.2, { t, eyes: k > 0.6 ? 'happy' : 'normal', mouth: k > 0.6 ? 'grin' : 'o', la: 20, ra: 140, hop: k > 0.7 });
  },
  pillow(u, k, d, t) {
    sky('#fff4e6', '#ffe8cc'); speedLines(t);
    const hit = Math.max(0, Math.sin(u * 14));
    save(() => { ctx.translate(720, 1350); ctx.scale(1 - hit * 0.15, 1 + hit * 0.1); rrect(-170, -120, 340, 240, 70); path('#e5dbff', INK, 10); line(-120, 0, 120, 0, '#b197fc', 6); });
    if (hit > 0.8) zig(840, 1180, 0.8, '#ffe066');
    const p = backOut(ss(0.0, 0.25, k));
    save(() => { ctx.translate(W / 2, 360); ctx.scale(p, p); bubble('LET IT\nOUT!', 0, 0, -140, 260, { size: 80 }); });
    steam(330, 1050, t, 3);
    bean('pip', 380, 1795, 1.2, { t, eyes: 'normal', brow: 1, mouth: 'grin', la: 30, ra: 60 + hit * 40, look: 1, bounce: 2 });
  },
  review(u, k, d, t) {
    sky('#e7f5ff', '#f8f9fa');
    const n = Math.floor(ss(0.05, 0.55, k) * 14);
    for (let i = 0; i < n; i++) { rrect(170 + (i % 2) * 14, 1000 - i * 34, 300, 30, 6); path(i % 3 ? '#ffffff' : '#fff3bf', INK, 5); }
    text(String(Math.round(ss(0.05, 0.55, k) * 154)), 320, 420, 110, '#4dabf7', 'Fredoka', INK, 10); text('STUDIES', 320, 520, 60, INK, 'Fredoka', null);
    const q = backOut(ss(0.45, 0.65, k));
    save(() => { ctx.translate(760, 560); ctx.scale(q, q); sign('VENTING', 0, 0, { size: 80, fill: '#ffc9c9' }); });
    if (k > 0.7) { const s = easeOut(ss(0.7, 0.85, k)); line(620, 460, 620 + 280 * s, 460 + 200 * s, '#e03131', 22); line(900, 460, 900 - 280 * s, 460 + 200 * s, '#e03131', 22); }
    bean('cap', 770, 1795, 1.1, { t, eyes: 'normal', mouth: 'flat', brow: -0.5, ra: 160, prop: 'pointer', flip: true, talk: true });
    bean('pip', 300, 1795, 1.05, { t, eyes: 'wide', mouth: 'o', la: 20, ra: 20 });
  },
  breathe(u, k, d, t) {
    sky('#c5f6fa', '#f3f0ff'); clouds(t, 20, 5, 4, 0.9);
    const br = 0.5 + 0.5 * Math.sin(u * 1.6 - 1.5);
    circle(W / 2, 600, 160 + br * 140); path('rgba(116,192,252,0.35)', '#4dabf7', 10);
    text(br > 0.5 ? 'IN...' : 'OUT...', W / 2, 620, 90, '#1c7ed6', 'Fredoka', '#fff', 10);
    const p = backOut(ss(0.0, 0.25, k));
    save(() => { ctx.translate(W / 2, 220); ctx.scale(p, p); badge('LOWER THE HEAT', 0, 0, '#96f2d7', 66, 0.03); });
    bean('pip', 540, 1795, 1.2, { t, eyes: 'happy', mouth: 'smile', la: 60 + br * 60, ra: 60 + br * 60, bounce: 0.4 });
  },
  scroll(u, k, d, t) {
    sky('#1b1f3b', '#364fc7');
    for (let i = 0; i < 18; i++) { const r = rnd(i); sparkle(r * 1000 + 40, rnd(i + 50) * 500 + 120, 8 + 6 * Math.sin(t * 3 + i), t + i); }
    circle(870, 260, 90); path('#fff3bf', null); circle(905, 235, 85); path('#1f2650', null);
    clockFace(220, 420, 120, lerp(23, 26, ss(0, 0.9, k)), k > 0.5 ? '2 AM' : '11 PM');
    rrect(80, 1460, 920, 200, 40); path('#748ffc', INK, 10); rrect(60, 1380, 260, 120, 40); path('#ffffff', INK, 8);
    phone(680, 760, 1.4, true);
    save(() => { ctx.translate(680, 760); ctx.scale(1.4, 1.4); const off = (u * 120) % 48; for (let i = 0; i < 4; i++) { rrect(-40, -90 + ((i * 48 - off + 192) % 192), 80, 30, 8); path('#d0ebff', null); } });
    bean('cap', 470, 1795, 1.15, { t, eyes: k > 0.6 ? 'normal' : 'wide', mouth: 'flat', la: 20, ra: 110, look: 1, blink: true });
  },
  meter(u, k, d, t) {
    sky('#fff0f6', '#ffdeeb');
    text('ANXIETY', W / 2, 220, 90, '#e64980', 'Fredoka', INK, 10);
    line(200, 1000, 880, 1000, INK, 10);
    const h1 = 300 * easeOut(ss(0.05, 0.35, k)), h2 = 390 * easeOut(ss(0.4, 0.7, k)) + Math.sin(t * 8) * 5 * (k > 0.7);
    rrect(270, 1000 - h1, 200, h1, [20, 20, 0, 0]); path('#69db7c', INK, 9);
    rrect(610, 1000 - h2, 200, Math.max(0, h2), [20, 20, 0, 0]); path('#ff6b6b', INK, 9);
    text('SLEPT', 370, 1060, 46, INK, 'Fredoka', null); text('NO SLEEP', 710, 1060, 46, INK, 'Fredoka', null);
    if (k > 0.6) save(() => { const s = backOut(ss(0.6, 0.8, k)); ctx.translate(710, 480); ctx.scale(s, s); badge('UP TO +30%', 0, 0, '#ffe066', 66, -0.08); });
    bean('cap', 540, 1795, 1.1, { t, eyes: 'normal', mouth: 'frown', worry: true, la: 20, ra: 20, tilt: Math.sin(t * 1.5) * 0.06 });
  },
  bedtime(u, k, d, t) {
    room('#e5dbff', '#b197fc', 1460);
    const ring = k > 0.25 && k < 0.6;
    save(() => { ctx.translate(290, 470); ctx.rotate(ring ? Math.sin(t * 40) * 0.15 : 0); clockFace(0, 0, 130, 22.5, null); circle(-100, -110, 40); path('#ffd43b', INK, 7); circle(100, -110, 40); path('#ffd43b', INK, 7); });
    text('BEDTIME', 290, 680, 58, '#5f3dc4', 'Fredoka', '#fff', 8);
    // door + phone outside
    rrect(660, 300, 300, 560, [20, 20, 0, 0]); path('#a9e34b', INK, 10); circle(920, 600, 16); path('#ffd43b', INK, 5);
    const slide = easeOut(ss(0.45, 0.85, k));
    if (slide > 0) { save(() => { ctx.globalAlpha = 1 - slide * 0.6; phone(lerp(560, 990, slide), 760, 0.8, false); }); ctx.globalAlpha = 1; arrow(560, 960, 900, 960, '#7048e8'); }
    if (k > 0.85) text('CHARGING', 810, 260, 50, '#2b8a3e', 'Fredoka', '#fff', 8);
    bean('cap', 380, 1795, 1.15, { t, eyes: 'happy', mouth: 'smile', la: 20, ra: 120, bounce: 0.5 });
  },
  end(u, k, d, t) {
    sunburst(W / 2, 600, t, '#fff4e6', '#ffe3e3');
    const g = ss(0.3, 0.9, k);
    if (g > 0.3) save(() => { const s = backOut(ss(0.5, 0.75, k)); ctx.translate(W / 2, 480); ctx.scale(s, s); zig(0, 0, 1.6); text('GRR...', 0, 22, 80, '#fff', 'Fredoka', INK, 10); });
    bean('kid', 230, 1795, 1.0, { t, eyes: 'normal', mouth: g > 0.5 ? 'frown' : 'smile', brow: g, la: 20, ra: 20 });
    bean('pip', 540, 1795, 1.2, { t, eyes: 'normal', mouth: g > 0.5 ? 'frown' : 'smile', brow: g, la: 20, ra: 20 });
    bean('cap', 850, 1795, 1.05, { t, eyes: 'normal', mouth: g > 0.5 ? 'frown' : 'smile', brow: g, la: 20, ra: 20, flip: true });
  },
});
