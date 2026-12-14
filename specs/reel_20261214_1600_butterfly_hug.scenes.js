// Butterfly hug (stress-somatic, do-this-now). Original Luma beans cast.
CAST.mo = { body: '#f783ac', belly: '#ffd6e5', hat: 'none' };
// crossed "hug" arms drawn over a bean (same local coordinates as bean())
function hugArms(x, y, s, color, t, tap, k = 1) {
  save(() => {
    ctx.translate(x, y); ctx.scale(s, s);
    const bob = Math.sin(t * 6 + 2) * 4;
    ctx.translate(0, bob);
    for (const sd of [-1, 1]) {
      const lift = Math.max(0, Math.sin(t * Math.PI * 2 * tap + (sd > 0 ? Math.PI : 0))) * 22 * (tap > 0 ? 1 : 0);
      const sx = sd * 82, sy = -150;
      const ex = lerp(sx + sd * 10, -sd * 70, k), ey = lerp(-60, -168 - lift, k);
      line(sx, sy, lerp(sx, 0, k), lerp(-60, -110, k), INK, 26); line(sx, sy, lerp(sx, 0, k), lerp(-60, -110, k), color, 14);
      line(lerp(sx, 0, k), lerp(-60, -110, k), ex, ey, INK, 26); line(lerp(sx, 0, k), lerp(-60, -110, k), ex, ey, color, 14);
      circle(ex, ey, 20); path('#fff3e6', INK, 6);
    }
  });
}
function butterfly(x, y, s, t, c1 = '#ffd43b', c2 = '#ff922b') {
  save(() => {
    ctx.translate(x, y); ctx.scale(s, s);
    const f = 0.35 + 0.65 * Math.abs(Math.sin(t * 7));
    for (const sd of [-1, 1]) {
      save(() => { ctx.scale(sd * f, 1);
        ell(55, -35, 60, 48, -0.4); path(c1, INK, 6);
        ell(45, 40, 42, 34, 0.5); path(c2, INK, 6);
        circle(60, -40, 14); path('#fff', null);
      });
    }
    ell(0, 0, 12, 60); path(INK, null);
    line(0, -55, -20, -95, INK, 5); line(0, -55, 20, -95, INK, 5);
  });
}
function pop(x, y, k, a, b, fn) { const p = backOut(ss(a, b, k)); if (p <= 0) return; save(() => { ctx.translate(x, y); ctx.scale(p, p); fn(); }); }
function softBg(top, bot, t, seed) {
  sky(top, bot);
  const R = rnd(seed);
  for (let i = 0; i < 9; i++) { const x = R() * W, y = 150 + R() * 1500 + Math.sin(t * 0.6 + i) * 30, r = 40 + R() * 90;
    ctx.globalAlpha = 0.18; circle(x, y, r); path('#ffffff', null); ctx.globalAlpha = 1; }
}

Object.assign(SCENES, {
  hook(u, k, d, t) {
    softBg('#ffd8a8', '#fff4e6', t, 1);
    // tangled tension scribble shrinking as the hug starts
    const g = 1 - ss(0.45, 0.8, k);
    if (g > 0) save(() => { ctx.globalAlpha = g; ctx.translate(540, 560); ctx.rotate(t * 2);
      ctx.beginPath(); for (let i = 0; i < 60; i++) { const a = i * 0.7, r = 120 + Math.sin(i * 1.7) * 90; ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r); } path(null, '#e03131', 10); });
    pop(540, 560, k, 0.5, 0.75, () => { heart(0, 0, 2.2 + 0.15 * Math.sin(t * 5)); });
    pop(540, 260, k, 0.5, 0.75, () => badge('HUG TIME', 0, 0, '#ffd43b', 100, -0.05));
    const hk = ss(0.45, 0.7, k);
    bean('mo', 540, 1795, 1.3, { t, eyes: hk > 0.5 ? 'happy' : 'wide', mouth: hk > 0.5 ? 'smile' : 'o', worry: hk < 0.5, la: 0, ra: 0, tilt: (1 - hk) * Math.sin(t * 25) * 0.03 });
    hugArms(540, 1795, 1.3, CAST.mo.body, t, 0, hk);
  },
  name(u, k, d, t) {
    sunburst(540, 600, t, '#e5dbff', '#d0bfff', 14);
    butterfly(540 + Math.sin(t * 1.5) * 200, 520 + Math.sin(t * 3) * 60, 1.6, t);
    pop(540, 900, k, 0.35, 0.6, () => sign('BUTTERFLY HUG', 0, 0, { size: 78, fill: '#ffd43b' }));
    bean('kid', 270, 1795, 1.1, { t, mouth: 'smile', talk: 1, la: 40, ra: 150, prop: 'pointer' });
    bean('mo', 800, 1795, 1.15, { t, eyes: 'wide', mouth: 'o', la: 0, ra: 0, look: -1 });
  },
  cross(u, k, d, t) {
    softBg('#c3fae8', '#e6fcf5', t, 2);
    const ck = easeOut(ss(0.05, 0.6, k));
    bean('mo', 540, 1795, 1.35, { t, mouth: 'smile', la: 0, ra: 0 });
    hugArms(540, 1795, 1.35, CAST.mo.body, t, 0, ck);
    // big X diagram showing the crossing
    save(() => { ctx.translate(540, 560); const p = ss(0.2, 0.7, k);
      arrow(-260, 260, lerp(-260, 200, p), lerp(260, -200, p), '#20c997');
      arrow(260, 260, lerp(260, -200, p), lerp(260, -200, p), '#4c6ef5'); });
    pop(540, 260, k, 0.6, 0.85, () => badge('HANDS ON SHOULDERS', 0, 0, '#ffffff', 64));
  },
  tap(u, k, d, t) {
    softBg('#fff3bf', '#fff9db', t, 3);
    const left = Math.sin(t * Math.PI * 2 * 0.9) > 0;
    bean('mo', 540, 1795, 1.35, { t, eyes: 'happy', mouth: 'smile', la: 0, ra: 0 });
    hugArms(540, 1795, 1.35, CAST.mo.body, t, 0.9, 1);
    text(left ? 'LEFT' : 'RIGHT', left ? 300 : 780, 650, 110, left ? '#4c6ef5' : '#f76707');
    butterfly(540, 420, 1.4, t * 0.5);
    sparkle(left ? 330 : 750, 1500, 30, t);
  },
  breathe(u, k, d, t) {
    softBg('#d0ebff', '#e7f5ff', t, 4);
    const inP = ss(0, 0.5, k), outP = ss(0.5, 1, k), r = 150 + 120 * (inP - outP);
    circle(540, 600, r + 40); ctx.globalAlpha = 0.25; path('#74c0fc', null); ctx.globalAlpha = 1;
    ring(540, 600, 190, k, '#339af0');
    text(k < 0.5 ? 'IN' : 'OUT', 540, 625, 110, '#ffffff');
    text(k < 0.5 ? 'nose' : 'mouth', 540, 900, 70, '#1c7ed6', 'Fredoka', '#ffffff', 10);
    bean('mo', 540, 1795, 1.3, { t, eyes: 'happy', mouth: k < 0.5 ? 'smile' : 'o', la: 0, ra: 0 });
    hugArms(540, 1795, 1.3, CAST.mo.body, t, 0.8, 1);
    if (k > 0.5) for (let i = 0; i < 3; i++) { const q = (t * 0.8 + i / 3) % 1; ctx.globalAlpha = 1 - q; circle(560 + q * 120, 1440 - q * 80, 18 + q * 30); path('#ffffff', INK, 4); ctx.globalAlpha = 1; }
  },
  rhythm(u, k, d, t) {
    sky('#e5dbff', '#f3f0ff');
    // metronome pendulum
    const a = Math.sin(t * Math.PI * 0.9) * 0.5;
    save(() => { ctx.translate(540, 900); path; ctx.beginPath(); ctx.moveTo(-170, 0); ctx.lineTo(170, 0); ctx.lineTo(90, -520); ctx.lineTo(-90, -520); ctx.closePath(); path('#b197fc', INK, 10);
      ctx.rotate(a); line(0, -40, 0, -470, INK, 14); rrect(-45, -360, 90, 70, 12); path('#ffd43b', INK, 8); });
    for (let i = 0; i < 4; i++) { const on = Math.floor(t * 0.9) % 4 === i; circle(300 + i * 160, 1000, on ? 34 : 24); path(on ? (i % 2 ? '#f76707' : '#4c6ef5') : '#ffffff', INK, 6); }
    bean('kid', 300, 1795, 1.05, { t, eyes: 'happy', mouth: 'smile', la: 0, ra: 0 });
    hugArms(300, 1795, 1.05, CAST.kid.body, t, 0.9, 1);
    bean('mo', 780, 1795, 1.15, { t, eyes: 'happy', mouth: 'smile', la: 0, ra: 0, seed: 5 });
    hugArms(780, 1795, 1.15, CAST.mo.body, t + 0.3, 0.9, 1);
  },
  bilateral(u, k, d, t) {
    sunburst(540, 600, t, '#d3f9d8', '#b2f2bb', 12);
    // simple body outline with alternating pulses
    save(() => { ctx.translate(540, 620);
      ell(0, -200, 110, 110); path('#ffffff', INK, 10);
      rrect(-170, -80, 340, 380, 120); path('#ffffff', INK, 10);
      const left = Math.sin(t * Math.PI * 2 * 0.9) > 0;
      for (const sd of [-1, 1]) { const on = (sd < 0) === left; const q = (t * 1.8) % 1;
        circle(sd * 120, -30, 40); path(on ? (sd < 0 ? '#4c6ef5' : '#f76707') : '#e9ecef', INK, 7);
        if (on) { ctx.globalAlpha = 1 - q; circle(sd * 120, -30, 40 + q * 90); path(null, sd < 0 ? '#4c6ef5' : '#f76707', 8); ctx.globalAlpha = 1; } }
      arrow(-60, 120, 60, 120, INK); });
    pop(540, 1030, k, 0.3, 0.6, () => sign('BILATERAL', 0, 0, { size: 70, fill: '#69db7c' }));
    bean('pip', 880, 1795, 1.05, { t, mouth: 'smile', talk: 1, la: 150, ra: 30, prop: 'pointer', flip: true });
  },
  rock(u, k, d, t) {
    room('#fff0f6', '#e6c9a8', 1560);
    // window with moon
    rrect(700, 300, 260, 300, 20); path('#364fc7', INK, 10); circle(860, 390, 45); path('#fff3bf', null);
    // rocking cradle
    const a = Math.sin(t * 2.2) * 0.18;
    save(() => { ctx.translate(380, 900); ctx.rotate(a);
      ctx.beginPath(); ctx.arc(0, -60, 200, 0.15 * Math.PI, 0.85 * Math.PI); path(null, '#a9715a', 18);
      rrect(-170, -220, 340, 170, 60); path('#ffd8a8', INK, 10);
      ell(0, -230, 75, 65); path('#ffe8cc', INK, 8);
      ctx.beginPath(); ctx.arc(-25, -230, 12, 0.1, Math.PI - 0.1); path(null, INK, 6);
      ctx.beginPath(); ctx.arc(25, -230, 12, 0.1, Math.PI - 0.1); path(null, INK, 6); });
    for (let i = 0; i < 3; i++) { const q = (t * 0.5 + i / 3) % 1; ctx.globalAlpha = 1 - q; text('z', 460 + q * 80, 600 - q * 200, 60 + q * 30, '#748ffc'); ctx.globalAlpha = 1; }
    bean('cap', 760, 1795, 1.2, { t, eyes: 'happy', mouth: 'smile', la: 60, ra: 60, tilt: Math.sin(t * 2.2) * 0.05, flip: true });
    pop(540, 1000, k, 0.55, 0.8, () => badge('STEADY BEAT', 0, 0, '#ffd43b', 72));
  },
  study(u, k, d, t) {
    softBg('#e3fafc', '#c5f6fa', t, 6);
    // before/after bars
    const p = easeOut(ss(0.15, 0.7, k));
    rrect(230, 950 - 500, 200, 500, 16); path('#ff8787', INK, 10);
    const h2 = lerp(500, 270, p); rrect(650, 950 - h2, 200, h2, 16); path('#69db7c', INK, 10);
    line(180, 950, 900, 950, INK, 10);
    text('BEFORE', 330, 1020, 56, '#ffffff'); text('AFTER', 750, 1020, 56, '#ffffff');
    text('ANXIETY', 540, 300, 80, '#ff8787');
    if (k > 0.65) sparkle(750, 600, 40, t);
    bean('kid', 330, 1795, 1.05, { t, eyes: 'wide', mouth: 'o', worry: true, la: 30, ra: 30 });
    bean('kid', 760, 1795, 1.05, { t, eyes: 'happy', mouth: 'grin', la: 0, ra: 0, seed: 9 });
    hugArms(760, 1795, 1.05, CAST.kid.body, t, 0.9, 1);
  },
  minutes(u, k, d, t) {
    softBg('#fff0f6', '#ffdeeb', t, 7);
    // timer ring that fills
    ring(540, 560, 230, k, '#f06595');
    text('FEW MIN', 540, 585, 80, '#ffffff');
    butterfly(240 + Math.sin(t) * 40, 330, 0.9, t, '#da77f2', '#9775fa');
    butterfly(840, 880 + Math.sin(t * 1.3) * 40, 0.8, t + 1);
    bean('mo', 540, 1795, 1.3, { t, eyes: 'happy', mouth: 'smile', la: 0, ra: 0 });
    hugArms(540, 1795, 1.3, CAST.mo.body, t, 0.6, 1);
    if (k > 0.5) bubble('ahh...', 820, 1020, 650, 1400, { size: 70, think: true });
  },
  loop(u, k, d, t) {
    softBg('#ffd8a8', '#fff4e6', t, 1);
    pop(540, 560, k, 0.1, 0.45, () => heart(0, 0, 2.2 + 0.15 * Math.sin(t * 5)));
    bean('mo', 540, 1795, 1.3 + 0.05 * easeOut(k), { t, eyes: 'happy', mouth: 'grin', la: 0, ra: 0 });
    hugArms(540, 1795, 1.3 + 0.05 * easeOut(k), CAST.mo.body, t, 0.9, 1);
    for (let i = 0; i < 5; i++) sparkle(200 + i * 170, 330 + (i % 2) * 120, 26, t + i);
  },
});
