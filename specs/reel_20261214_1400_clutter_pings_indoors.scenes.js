// 3 quiet stress habits: clutter, notifications, never going outside (stress-habits, mistake-vs-solution). Original Luma beans cast.
function desk2(y, c) { rrect(140, y, 800, 40, 12); path(c || '#a9715a', INK, 8); rrect(180, y + 40, 40, 220, 8); path('#8a5a44', INK, 6); rrect(860, y + 40, 40, 220, 8); path('#8a5a44', INK, 6); }
function junk(t, k, seed, n, y0, spread) {
  const R = rnd(seed), cols = ['#ffffff', '#ffd8a8', '#a5d8ff', '#b2f2bb', '#fcc2d7', '#ffec99'];
  for (let i = 0; i < n; i++) {
    const x = 200 + R() * 680, y = y0 - R() * spread, w = 60 + R() * 90, h = 30 + R() * 60, r = (R() - 0.5) * 0.8 + Math.sin(t * 2 + i) * 0.04;
    const a = ss(i / n * 0.6, i / n * 0.6 + 0.2, k);
    if (a <= 0) continue;
    save(() => { ctx.translate(x, y - (1 - a) * 300); ctx.rotate(r); rrect(-w / 2, -h / 2, w, h, 8); path(cols[i % cols.length], INK, 6); });
  }
}
function phone(x, y, s, t, buzz, muted) {
  save(() => {
    ctx.translate(x + (buzz ? Math.sin(t * 60) * 8 : 0), y); ctx.scale(s, s);
    rrect(-90, -170, 180, 340, 30); path('#343a40', INK, 10);
    rrect(-72, -140, 144, 270, 14); path(muted ? '#d3f9d8' : '#e7f5ff', null);
    if (muted) { text('🔕', 0, 20, 90, INK); }
    else for (let i = 0; i < 3; i++) { rrect(-62, -125 + i * 80, 124, 60, 12); path(['#ff8787', '#ffd43b', '#74c0fc'][i], INK, 5); }
  });
}
function tree(x, y, s, t) {
  save(() => { ctx.translate(x, y); ctx.scale(s, s); ctx.rotate(Math.sin(t * 1.5 + x) * 0.03);
    rrect(-22, -200, 44, 200, 10); path('#8a5a44', INK, 7);
    circle(0, -260, 120); path('#51cf66', INK, 9); circle(-80, -210, 80); path('#40c057', INK, 8); circle(80, -210, 80); path('#40c057', INK, 8); });
}
function pop2(x, y, k, a, b, fn) { const p = backOut(ss(a, b, k)); if (p <= 0) return; save(() => { ctx.translate(x, y); ctx.scale(p, p); fn(); }); }
function meter(x, y, v, label) {
  rrect(x - 60, y - 300, 120, 340, 60); path('#ffffff', INK, 9);
  const h = 300 * v; rrect(x - 40, y + 20 - h, 80, h, 40); path(v > 0.6 ? '#ff6b6b' : '#69db7c', null);
  text(label, x, y + 110, 54, INK);
}

Object.assign(SCENES, {
  hook(u, k, d, t) {
    sky('#fff0f6', '#fff9db');
    desk2(1000);
    junk(t, 0.4 + k, 7, 14, 980, 260);
    pop2(540, 330, k, 0.25, 0.5, () => badge('STRESS +', 0, 0, '#ff8787', 96, -0.06));
    bean('pip', 760, 1795, 1.2, { t, eyes: 'wide', mouth: 'o', worry: true, la: 150, ra: 40, look: -0.6 });
  },
  pile(u, k, d, t) {
    room('#e5dbff', '#d0bfff', 1560);
    desk2(1000, '#b08968');
    junk(t, 1, 11, 18, 980, 360);
    const sx = lerp(-200, 260, easeOut(ss(0, 0.4, k)));
    bean('pip', sx, 1795, 1.15, { t, eyes: 'happy', mouth: 'grin', la: 20, ra: 120, hop: 1 });
    if (k > 0.55) bubble('out of sight!', 760, 420, 600, 760, { size: 64 });
  },
  cortisol(u, k, d, t) {
    sky('#ffe3e3', '#fff5f5');
    // day line: a healthy curve that drops vs a flat high one
    save(() => {
      rrect(110, 230, 860, 700, 30); path('#ffffff', INK, 9);
      text('morning', 230, 880, 44, '#868e96'); text('night', 860, 880, 44, '#868e96');
      const p = ss(0.1, 0.8, k);
      ctx.beginPath(); for (let i = 0; i <= 40 * p; i++) { const x = 170 + i * 18, y = 330 + 440 * (i / 40) ** 0.8; i ? ctx.lineTo(x, y) : ctx.moveTo(x, y); } path(null, '#69db7c', 14);
      ctx.beginPath(); for (let i = 0; i <= 40 * p; i++) { const x = 170 + i * 18, y = 330 + 90 * (i / 40) + Math.sin(i + t * 4) * 6; i ? ctx.lineTo(x, y) : ctx.moveTo(x, y); } path(null, '#fa5252', 14);
    });
    pop2(760, 470, k, 0.6, 0.8, () => sign('CLUTTER', 0, 0, { size: 56, fill: '#ffa8a8' }));
    bean('kid', 280, 1795, 1.1, { t, eyes: 'normal', mouth: 'smile', talk: 1, la: 40, ra: 150, prop: 'pointer' });
    bean('pip', 800, 1795, 1.1, { t, eyes: 'wide', mouth: 'o', worry: true, la: 10, ra: 10, flip: true });
  },
  tidy(u, k, d, t) {
    sky('#d3f9d8', '#ebfbee');
    desk2(1000, '#c69c72');
    junk(t, 1 - ss(0, 0.5, k), 11, 18, 980, 360);
    const c = ss(0.45, 0.7, k);
    if (c > 0) { ctx.globalAlpha = c; circle(540, 930, 60); path('#fff3bf', INK, 6); text('☕', 540, 950, 60, INK); ctx.globalAlpha = 1; sparkle(400, 820, 40 * c, t); sparkle(700, 760, 30 * c, t + 1); }
    pop2(540, 380, k, 0.55, 0.8, () => badge('CALM SPOT', 0, 0, '#69db7c', 88, 0.05));
    bean('pip', 820, 1795, 1.15, { t, eyes: 'happy', mouth: 'grin', la: 160, ra: 160, bounce: 1 });
  },
  pings(u, k, d, t) {
    sunburst(540, 600, t, '#fff3bf', '#ffe066');
    phone(540, 620, 1.3 + 0.1 * Math.sin(t * 8), t, true, false);
    for (let i = 0; i < 3; i++) pop2(260 + i * 280, 300 + (i % 2) * 140, k, 0.15 + i * 0.25, 0.3 + i * 0.25, () => badge(['BUZZ', 'BEEP', 'PING'][i], 0, 0, ['#ff8787', '#74c0fc', '#ffa94d'][i], 70, (i - 1) * 0.15));
    bean('cap', 540, 1795, 1.2, { t, eyes: 'wide', mouth: 'o', worry: true, la: 120, ra: 120, tilt: Math.sin(t * 25) * 0.03 });
  },
  students(u, k, d, t) {
    sky('#e7f5ff', '#f8f9fa');
    pop2(540, 280, k, 0.05, 0.3, () => sign('1 WEEK: ALERTS ON', 0, 0, { size: 64, fill: '#a5d8ff' }));
    for (let i = 0; i < 3; i++) { const x = 230 + i * 310; phone(x, 650, 0.55, t + i, k > 0.3, false); if (k > 0.5) bubble('?!', x + 70, 470, x + 30, 560, { size: 54, think: true }); }
    bean('kid', 250, 1795, 1.0, { t, eyes: 'wide', mouth: 'flat', worry: true, look: Math.sin(t * 6), la: 30, ra: 30 });
    bean('pip', 540, 1795, 1.0, { t, eyes: 'wide', mouth: 'o', look: -Math.sin(t * 7), la: 100, ra: 20 });
    bean('cap', 830, 1795, 1.0, { t, eyes: 'normal', mouth: 'frown', worry: true, look: Math.sin(t * 5), la: 20, ra: 100, flip: true });
  },
  mute(u, k, d, t) {
    sky('#d3f9d8', '#e6fcf5'); clouds(t, 20, 5, 4);
    const m = k > 0.35;
    phone(540, 620, 1.3, t, !m, m);
    if (m) pop2(820, 330, k, 0.4, 0.6, () => badge('MUTED', 0, 0, '#69db7c', 80, 0.08));
    if (k > 0.65) { heart(260, 420 - 20 * Math.sin(t * 3), 1); text('Mom', 260, 560, 54, INK); }
    bean('cap', 540, 1795, 1.2, { t, eyes: m ? 'happy' : 'normal', mouth: m ? 'grin' : 'flat', la: 30, ra: 150 });
  },
  indoors(u, k, d, t) {
    room('#ffe8cc', '#ffd8a8', 1560);
    const stops = ['BED', 'DESK', 'SOFA'], i = Math.min(2, Math.floor(k * 3));
    for (let j = 0; j < 3; j++) { const x = 220 + j * 320; rrect(x - 120, 820, 240, 120, 20); path(j === i ? '#ffd43b' : '#ffffff', INK, 8); text(stops[j], x, 900, 60, INK); }
    // window with sun outside, closed
    rrect(370, 230, 340, 300, 16); path('#a5d8ff', INK, 10); circle(540 + 30 * Math.sin(t), 340, 50); path('#ffe066', INK, 6); line(540, 230, 540, 530, INK, 10);
    const x = lerp(220, 860, ss(0, 1, k));
    bean('kid', x, 1795, 1.15, { t, eyes: 'normal', mouth: 'flat', la: 10, ra: 10, bounce: 1 });
  },
  park(u, k, d, t) {
    sky('#74c0fc', '#d0ebff'); clouds(t, 40, 9, 5); ground(1600, '#8ce99a');
    tree(180, 1600, 1.2, t); tree(900, 1600, 1.0, t);
    const z = 1 + 0.15 * easeOut(k);
    save(() => { ctx.translate(540, 520); ctx.scale(z, z); circle(0, 0, 170); path('#ffffff', INK, 10); text('20', 0, 20, 140, INK); text('min', 0, 100, 50, '#868e96');
      ctx.beginPath(); ctx.arc(0, 0, 150, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * ss(0, 0.8, k)); path(null, '#40c057', 18); });
    pop2(540, 860, k, 0.55, 0.8, () => badge('CORTISOL ↓', 0, 0, '#69db7c', 80, -0.05));
    bean('kid', 540, 1795, 1.15, { t, eyes: 'happy', mouth: 'grin', la: 150, ra: 150, hop: 1 });
  },
  weather(u, k, d, t) {
    sky('#e5dbff', '#f3f0ff');
    // brain head with a forecast screen
    rrect(240, 250, 600, 420, 36); path('#ffffff', INK, 10);
    const sun = k > 0.5;
    if (sun) { circle(540, 440, 90 + 6 * Math.sin(t * 4)); path('#ffd43b', INK, 8); for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4 + t; line(540 + Math.cos(a) * 120, 440 + Math.sin(a) * 120, 540 + Math.cos(a) * 160, 440 + Math.sin(a) * 160, '#fab005', 12); } }
    else { cloud(500, 420, 1.3); for (let i = 0; i < 5; i++) line(420 + i * 50, 520 + ((t * 300 + i * 40) % 100), 410 + i * 50, 550 + ((t * 300 + i * 40) % 100), '#4dabf7', 8); }
    text(sun ? 'CALM' : 'STORMY', 540, 760, 72, sun ? '#2f9e44' : '#e03131');
    arrow(300, 900, 420, 700, '#7048e8');
    bean('pip', 280, 1795, 1.15, { t, eyes: sun ? 'happy' : 'normal', mouth: sun ? 'grin' : 'flat', la: 40, ra: 160, prop: 'pointer', talk: 1 });
    bean('cap', 820, 1795, 1.05, { t, eyes: 'normal', mouth: 'smile', la: 10, ra: 10, flip: true });
  },
  end(u, k, d, t) {
    sky('#fff9db', '#fff0f6');
    const z = 1 + 0.25 * easeOut(k);
    save(() => { ctx.translate(540, 900); ctx.scale(z, z); ctx.translate(-540, -900); desk2(1000); junk(t, 1, 7, 14, 980, 260); });
    arrow(860, 380, 640, 780, '#e8590c');
    bean('kid', 830, 1795, 1.1, { t, eyes: 'normal', mouth: 'smile', la: 150, ra: 30, prop: 'pointer', flip: true });
  },
});
