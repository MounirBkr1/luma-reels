// Why your brain freezes before a deadline (stress-work, why-explainer). Original Luma beans cast.
CAST.boss = { body: '#7950f2', belly: '#b197fc', hat: 'none', glasses: true };
// cartoon brain seen from the side, front = left. glow 0..1 on front lobe, alarm 0..1 on the amygdala
function brain(x, y, s, o = {}) {
  save(() => {
    ctx.translate(x, y); ctx.scale(s, s);
    ell(0, 0, 330, 230); path('#ffc9d9', INK, 12);
    // folds
    const F = [[-220, -80, -120, -140], [-60, -170, 40, -120], [120, -160, 220, -60], [-240, 60, -140, 20], [60, 40, 200, 100], [-60, 120, 60, 150]];
    for (const [a, b, c, d2] of F) { ctx.beginPath(); ctx.moveTo(a, b); ctx.bezierCurveTo((a + c) / 2, b - 60, (a + c) / 2, d2 + 60, c, d2); path(null, '#e64980', 9); }
    if (o.glow != null) {
      const g = o.glow;
      ctx.globalAlpha = 0.25 + 0.6 * g; ell(-200, -40, 120, 140); path('#ffe066', null); ctx.globalAlpha = 1;
      ell(-200, -40, 120, 140); path(null, INK, 6);
    }
    if (o.alarm != null) {
      const a = o.alarm, sh = Math.sin((o.t || 0) * 40) * 6 * a;
      ell(40 + sh, 60, 55, 40, 0.4); path(a > 0.3 ? '#ff6b6b' : '#ffa8a8', INK, 7);
      if (a > 0.3) for (let i = 0; i < 3; i++) { ctx.globalAlpha = a * (1 - ((o.t * 2 + i / 3) % 1)); circle(40, 60, 60 + ((o.t * 2 + i / 3) % 1) * 140); path(null, '#fa5252', 8); ctx.globalAlpha = 1; }
    }
    rrect(120, 180, 70, 130, 30); path('#ffc9d9', INK, 10);
  });
}
function clock(x, y, r, t, fast) {
  circle(x, y, r); path('#ffffff', INK, 12);
  for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6; line(x + Math.cos(a) * r * 0.8, y + Math.sin(a) * r * 0.8, x + Math.cos(a) * r * 0.92, y + Math.sin(a) * r * 0.92, INK, 8); }
  const a1 = t * (fast ? 6 : 0.5) - Math.PI / 2, a2 = t * (fast ? 0.5 : 0.05) - Math.PI / 2;
  line(x, y, x + Math.cos(a1) * r * 0.75, y + Math.sin(a1) * r * 0.75, '#e03131', 10);
  line(x, y, x + Math.cos(a2) * r * 0.5, y + Math.sin(a2) * r * 0.5, INK, 14);
  circle(x, y, 14); path(INK, null);
}
function desk(y) { rrect(150, y, 780, 40, 12); path('#a9715a', INK, 8); rrect(190, y + 40, 40, 200, 8); path('#8a5a44', INK, 6); rrect(850, y + 40, 40, 200, 8); path('#8a5a44', INK, 6); }
function papers(t, n, seed, k) {
  const R = rnd(seed);
  for (let i = 0; i < n; i++) {
    const x = 100 + R() * 880, y = 300 + R() * 700 - k * 150 * R(), r = Math.sin(t * 3 + i) * 0.5;
    save(() => { ctx.translate(x, y); ctx.rotate(r); rrect(-50, -65, 100, 130, 6); path('#ffffff', INK, 6); for (let j = 0; j < 3; j++) line(-30, -35 + j * 28, 30, -35 + j * 28, '#adb5bd', 6); });
  }
}
function pop(x, y, k, a, b, fn) { const p = backOut(ss(a, b, k)); if (p <= 0) return; save(() => { ctx.translate(x, y); ctx.scale(p, p); fn(); }); }

Object.assign(SCENES, {
  hook(u, k, d, t) {
    sky('#ffe8cc', '#fff4e6');
    clock(540, 470, 230 + 30 * easeOut(ss(0, 0.4, k)), t, true);
    pop(540, 820, k, 0.15, 0.4, () => sign('DUE TODAY', 0, 0, { size: 80, fill: '#ff8787' }));
    desk(1520);
    for (let i = 0; i < 4; i++) { rrect(260 + i * 14, 1470 - i * 26, 170, 30, 5); path('#ffffff', INK, 5); }
    bean('pip', 640, 1795, 1.25, { t, eyes: 'wide', mouth: 'o', worry: true, la: 150, ra: 150, tilt: Math.sin(t * 30) * 0.02 * ss(0.3, 0.5, k) });
    if (k > 0.5) bubble('???', 830, 1020, 720, 1350, { size: 90, think: true });
  },
  alarm(u, k, d, t) {
    sunburst(W / 2, 650, t, '#ffe3e3', '#ffc9c9');
    brain(540, 620, 1.2 + 0.1 * easeOut(k), { alarm: 1, t, glow: 0.1 });
    pop(540, 260, k, 0.4, 0.65, () => badge('NOT LAZY', 0, 0, '#69db7c', 90, -0.08));
    bean('kid', 270, 1795, 1.1, { t, eyes: 'normal', mouth: 'talk' ? 'smile' : 'smile', talk: 1, la: 40, ra: 150, prop: 'pointer' });
    bean('pip', 820, 1795, 1.15, { t, eyes: 'wide', mouth: 'o', worry: true, la: 170, ra: 170, flip: true });
  },
  planner(u, k, d, t) {
    sky('#d0ebff', '#e7f5ff'); clouds(t, 30, 3, 4, 0.7);
    brain(540, 560, 1.15, { glow: 0.5 + 0.5 * Math.sin(t * 3) ** 2 });
    arrow(250, 900, 330, 650, '#4263eb');
    pop(250, 960, k, 0.1, 0.35, () => sign('PLANNER', 0, 0, { size: 66, fill: '#74c0fc' }));
    // checklist
    save(() => { ctx.translate(820, 980); rrect(-150, -170, 300, 300, 18); path('#ffffff', INK, 8);
      for (let i = 0; i < 3; i++) { rrect(-120, -130 + i * 85, 50, 50, 8); path('#fff', INK, 6); line(-50, -105 + i * 85, 110, -105 + i * 85, '#adb5bd', 10);
        if (k > 0.35 + i * 0.18) { ctx.beginPath(); ctx.moveTo(-110, -105 + i * 85); ctx.lineTo(-95, -90 + i * 85); ctx.lineTo(-65, -130 + i * 85); path(null, '#2f9e44', 10); } } });
    bean('cap', 300, 1795, 1.2, { t, eyes: 'happy', mouth: 'grin', la: 30, ra: 160 });
  },
  amygdala(u, k, d, t) {
    sky('#2b2d42', '#4a4e69');
    const z = 1.0 + 0.35 * easeOut(ss(0, 0.6, k));
    brain(540 - 40 * z * (z - 1), 600, z, { alarm: ss(0.3, 0.5, k) * 0.25, t, glow: 0.05 });
    // spotlight
    ctx.globalAlpha = 0.25; ell(540 + 40 * z, 600 + 60 * z, 140, 110); path('#ffe066', null); ctx.globalAlpha = 1;
    pop(540, 230, k, 0.2, 0.45, () => sign('ALARM', 0, 0, { size: 80, fill: '#ff8787' }));
    // scanning eyes on the alarm
    const lx = Math.sin(t * 4) * 8; circle(540 + 30 * z + lx, 590 + 60 * z, 9); path(INK, null); circle(540 + 55 * z + lx, 590 + 60 * z, 9); path(INK, null);
    bean('kid', 540, 1795, 1.15, { t, eyes: 'wide', mouth: 'o', la: 100, ra: 100, look: Math.sin(t * 2) });
  },
  flood(u, k, d, t) {
    sky('#e5dbff', '#f3f0ff');
    brain(540, 560, 1.1, { alarm: 1, t, glow: 0.2 });
    const lvl = 1450 - 700 * easeOut(k);
    ctx.beginPath(); ctx.moveTo(-100, H); ctx.lineTo(-100, lvl);
    for (let x = -100; x <= W + 100; x += 40) ctx.lineTo(x, lvl + Math.sin(x / 70 + t * 5) * 22);
    ctx.lineTo(W + 100, H); ctx.closePath(); ctx.globalAlpha = 0.7; path('#9775fa', INK, 8); ctx.globalAlpha = 1;
    const R = rnd(7); for (let i = 0; i < 14; i++) { const x = R() * W, y = lvl + 40 + ((R() * 600 - u * 200) % 600 + 600) % 600; circle(x, y, 10 + R() * 18); path('rgba(255,255,255,0.6)', INK, 4); }
    pop(540, 210, k, 0.3, 0.55, () => badge('STRESS CHEMICALS', 0, 0, '#ffe066', 72, 0.05));
    bean('pip', 540, 1795 + 30 * Math.sin(t * 3), 1.15, { t, eyes: 'wide', mouth: 'o', worry: true, la: 170, ra: 170 });
  },
  yale(u, k, d, t) {
    room('#fff9db', '#ffe8a1', 1500);
    const fl = k > 0.4 ? (Math.sin(t * 25) > 0 ? 0.15 : 0.05) * (1 - ss(0.7, 1, k)) : 0.9;
    brain(540, 580, 1.15, { glow: fl, alarm: 0.8, t });
    pop(540, 220, k, 0.05, 0.3, () => sign('MILD STRESS', 0, 0, { size: 70, fill: '#ffd8a8' }));
    // bulb dimming
    save(() => { ctx.translate(820, 1000); circle(0, 0, 70); path(k > 0.5 ? '#868e96' : '#ffe066', INK, 8); rrect(-35, 60, 70, 50, 8); path('#adb5bd', INK, 6); });
    papers(t, 4, 5, k);
    bean('cap', 300, 1795, 1.2, { t, eyes: 'normal', mouth: 'frown', worry: true, la: 20, ra: 140 });
  },
  smoke(u, k, d, t) {
    room('#e6fcf5', '#c3fae8', 1520);
    // ceiling smoke alarm
    const sh = Math.sin(t * 45) * 8;
    save(() => { ctx.translate(540 + sh, 300); ell(0, 0, 170, 70); path('#f8f9fa', INK, 10); circle(0, 0, 30); path('#fa5252', INK, 6); });
    for (let i = 0; i < 3; i++) { const r = ((t * 1.5 + i / 3) % 1); ctx.globalAlpha = 1 - r; ctx.beginPath(); ctx.arc(540, 300, 200 + r * 300, 0.15 * Math.PI, 0.85 * Math.PI); path(null, '#fa5252', 12); ctx.globalAlpha = 1; }
    pop(540, 150, k, 0.05, 0.25, () => text('BEEP! BEEP!', 0, 0, 90, '#fa5252'));
    // manager trying to talk, muted
    bean('boss', 760, 1795, 1.2, { t, eyes: 'normal', mouth: 'o', talk: 1, la: 150, ra: 30, flip: true });
    if (k > 0.35) bubble('the plan is...', 720, 900, 760, 1380, { size: 60 });
    if (k > 0.6) { save(() => { ctx.globalAlpha = 0.85; line(500, 820, 940, 980, '#fa5252', 16); }); }
    bean('pip', 290, 1795, 1.1, { t, eyes: 'wide', mouth: 'flat', la: 175, ra: 175, worry: true });
  },
  name(u, k, d, t) {
    sky('#d3f9d8', '#ebfbee');
    sunburst(540, 600, t * 0.4, '#d3f9d8', '#b2f2bb');
    save(() => { ctx.translate(540, 620); ctx.rotate(-0.04); rrect(-320, -260, 640, 460, 24); path('#fffdf2', INK, 10);
      for (let i = 0; i < 4; i++) line(-270, -140 + i * 90, 270, -140 + i * 90, '#d0ebff', 5);
      const n = Math.floor(easeOut(ss(0.2, 0.9, k)) * 10); text('NAME IT'.slice(0, Math.min(7, n)), 0, -170 + 50, 110, '#2f9e44', 'Fredoka', null); });
    save(() => { ctx.translate(780 + Math.sin(u * 9) * 20, 760); ctx.rotate(0.6); rrect(-14, -130, 28, 200, 6); path('#ffd43b', INK, 6); });
    bean('kid', 300, 1795, 1.15, { t, eyes: 'happy', mouth: 'smile', talk: 1, la: 30, ra: 150 });
    bean('pip', 800, 1795, 1.1, { t, eyes: 'normal', mouth: 'smile', la: 20, ra: 120, flip: true });
  },
  say(u, k, d, t) {
    sky('#fff0f6', '#ffdeeb');
    clouds(t, 25, 9, 4, 0.6);
    pop(540, 520, k, 0.05, 0.3, () => bubble('I feel panicked about this deadline.', 0, 0, -120, 560, { size: 64 }));
    pop(870, 950, k, 0.55, 0.75, () => badge('NAMED!', 0, 0, '#ffe066', 80, 0.12));
    bean('pip', 420, 1795, 1.3, { t, eyes: 'normal', mouth: 'o', talk: 1, la: 30, ra: 120, bounce: 1 });
  },
  study(u, k, d, t) {
    room('#e7f5ff', '#a5d8ff', 1500);
    rrect(200, 170, 680, 110, 30); path('#ffffff', INK, 8); text('UCLA BRAIN SCAN', 540, 228, 58, '#4263eb', 'Fredoka', null);
    const a = 1 - ss(0.25, 0.65, k), g = ss(0.5, 0.9, k);
    brain(540, 660, 1.05, { alarm: a, t, glow: g });
    if (g > 0.3) for (let i = 0; i < 4; i++) sparkle(330 + i * 40, 520 + (i % 2) * 120, 26, t + i);
    // dial
    save(() => { ctx.translate(850, 1020); circle(0, 0, 80); path('#fff', INK, 8); const ang = lerp(0.8, -0.8, ss(0.25, 0.65, k)) * Math.PI / 2; line(0, 0, Math.sin(ang) * 60, -Math.cos(ang) * 60, '#e03131', 10); text('ALARM', 0, 120, 40, INK, 'Fredoka', null); });
    bean('cap', 260, 1795, 1.15, { t, eyes: k > 0.6 ? 'happy' : 'normal', mouth: 'grin', la: 30, ra: 150, prop: 'pointer' });
  },
  payoff(u, k, d, t) {
    sunburst(540, 600, t, '#fff3bf', '#ffec99');
    brain(540, 560, 1.0, { glow: 1, alarm: 0.1, t });
    for (let i = 0; i < 6; i++) sparkle(200 + i * 140, 300 + (i % 2) * 520, 30, t + i);
    pop(540, 940, k, 0.3, 0.55, () => sign('PLANNER IS BACK', 0, 0, { size: 66, fill: '#69db7c' }));
    desk(1520);
    bean('pip', 540, 1795, 1.25, { t, eyes: 'happy', mouth: 'grin', la: 160, ra: 160, hop: 1 });
  },
  loop(u, k, d, t) {
    sky('#ffe8cc', '#fff4e6');
    clock(540, 500, 230 - 20 * easeOut(k), t, true);
    pop(540, 840, k, 0.1, 0.35, () => sign('DEADLINE', 0, 0, { size: 80, fill: '#ffa8a8' }));
    desk(1520);
    bean('pip', 640, 1795, 1.25, { t, eyes: 'normal', mouth: 'flat', worry: true, la: 20, ra: 20, look: -0.6 });
  },
});
