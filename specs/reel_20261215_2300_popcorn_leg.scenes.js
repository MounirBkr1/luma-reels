// Why popcorn grows a leg and jumps (science-why). Original Luma bean art.
function kernel(x, y, s, o = {}) {
  save(() => {
    ctx.translate(x, y); ctx.rotate(o.rot || 0); ctx.scale(s * (o.sx || 1), s * (o.sy || 1));
    ctx.beginPath(); ctx.moveTo(0, -120); ctx.bezierCurveTo(95, -110, 105, 40, 55, 100); ctx.quadraticCurveTo(0, 140, -55, 100);
    ctx.bezierCurveTo(-105, 40, -95, -110, 0, -120); ctx.closePath(); path(o.color || '#ffb627', INK, 10);
    ctx.beginPath(); ctx.moveTo(-30, 70); ctx.quadraticCurveTo(0, 120, 30, 70); ctx.quadraticCurveTo(0, 95, -30, 70); path('#fff3bf', null);
    ell(-35, -55, 16, 34); path('rgba(255,255,255,0.55)', null);
    if (o.face) { circle(-28, -10, 11); path(INK, null); circle(28, -10, 11); path(INK, null);
      if (o.face === 'o') { ell(0, 30, 12, 16); path(INK, null); } else { ctx.beginPath(); ctx.arc(0, 18, 22, 0.2, Math.PI - 0.2); path(null, INK, 7); } }
    if (o.crack) { const c = o.crack; ctx.beginPath(); ctx.moveTo(-60, -40); ctx.lineTo(-60 + 40 * c, -20); ctx.lineTo(-60 + 70 * c, -45); ctx.lineTo(-60 + 110 * c, -15); path(null, INK, 8); }
  });
}
function puff(x, y, s, rot, t) {
  save(() => { ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s);
    const b = [[0, -40, 70], [-60, 0, 58], [60, 0, 58], [-30, 50, 55], [35, 50, 55], [0, 10, 60]];
    for (const [bx, by, r] of b) { circle(bx, by, r + Math.sin(t * 3 + bx) * 3); path('#fffdf5', INK, 9); }
    for (const [bx, by, r] of b) { circle(bx, by, r - 6); path('#fffdf5', null); }
    ell(-10, 95, 34, 22); path('#ffb627', INK, 8); });
}
function pan(x, y, w) {
  rrect(x + w / 2 - 10, y - 10, 380, 44, 22); path('#495057', INK, 10);
  ell(x, y, w / 2, 70); path('#343a40', INK, 12); ell(x, y - 12, w / 2 - 30, 48); path('#5c636a', null);
}
function flame(x, y, s, t) {
  for (let i = 0; i < 5; i++) { const fx = x + (i - 2) * 70 * s, h = (90 + 30 * Math.sin(t * 12 + i * 2)) * s;
    ctx.beginPath(); ctx.moveTo(fx - 28 * s, y); ctx.quadraticCurveTo(fx - 30 * s, y - h * 0.6, fx, y - h); ctx.quadraticCurveTo(fx + 30 * s, y - h * 0.6, fx + 28 * s, y); ctx.closePath(); path('#ff922b', INK, 6);
    ctx.beginPath(); ctx.moveTo(fx - 13 * s, y); ctx.quadraticCurveTo(fx, y - h * 0.7, fx + 13 * s, y); path('#ffe066', null); }
}
function gauge(x, y, r, v) {
  circle(x, y, r); path('#ffffff', INK, 12);
  for (let i = 0; i <= 8; i++) { const a = Math.PI * (0.8 + 1.4 * i / 8); line(x + Math.cos(a) * (r - 20), y + Math.sin(a) * (r - 20), x + Math.cos(a) * (r - 45), y + Math.sin(a) * (r - 45), i > 5 ? '#ff6b6b' : INK, 8); }
  const a = Math.PI * (0.8 + 1.4 * v); line(x, y, x + Math.cos(a) * (r - 50), y + Math.sin(a) * (r - 50), '#ff3b3b', 14); circle(x, y, 18); path(INK, null);
}
Object.assign(SCENES, {
  hook(u, k, d, t) {
    sunburst(W / 2, 700, t * 2, '#ffd43b', '#ffe066', 18);
    pan(W / 2, 1000, 640);
    const j = ss(0.55, 1, k), hop = Math.sin(j * Math.PI) * 420;
    const legH = ss(0.25, 0.55, k) * 110 * (1 - j * 0.6);
    save(() => { ctx.translate(W / 2, 930 - hop - legH); ctx.rotate(j * Math.PI * 2);
      if (legH > 2) { rrect(-28, 90, 56, legH + 20, 26); path('#fffdf5', INK, 9); }
      kernel(0, 0, 1.15, { face: k > 0.5 ? 'o' : 'smile' }); });
    if (k > 0.6) badge('BOING!', W / 2 + 250, 360, '#ff6b6b', 110, 0.15);
    bean('kid', 230, 1795, 1.2, { t, eyes: 'wide', mouth: 'o', la: 160, ra: 150, look: 1 });
  },
  drop(u, k, d, t) {
    sky('#a5d8ff', '#e7f5ff');
    const z = lerp(0.9, 1.25, easeOut(k));
    save(() => { ctx.translate(W / 2, 650); ctx.scale(z, z); kernel(0, 0, 2.6, {});
      ctx.save(); circle(0, 30, 120); ctx.clip(); ctx.fillStyle = '#fff3bf'; ctx.fillRect(-130, -100, 260, 260); ctx.restore(); circle(0, 30, 120); path(null, INK, 8);
      const dy = Math.sin(t * 4) * 8; ctx.beginPath(); ctx.moveTo(0, -30 + dy); ctx.quadraticCurveTo(55, 50 + dy, 0, 85 + dy); ctx.quadraticCurveTo(-55, 50 + dy, 0, -30 + dy); path('#4dabf7', INK, 7); });
    if (k > 0.5) sign('ROCK-HARD SHELL', W / 2, 220, { size: 60, fill: '#fff', color: INK, rot: -0.04 });
    bean('pip', 820, 1795, 1.2, { t, eyes: 'normal', mouth: 'smile', talk: true, la: 150, prop: 'pointer', flip: true });
  },
  steam(u, k, d, t) {
    room('#ffe8cc', '#d9a679', 1500);
    flame(W / 2, 1060, 1.1, t); pan(W / 2, 980, 620);
    kernel(W / 2, 880 + Math.sin(t * 20) * 4 * k, 0.9, { color: lerp(0, 1, k) > 0.5 ? '#ff922b' : '#ffb627' });
    for (let i = 0; i < 6; i++) { const p = (u * 0.6 + i / 6) % 1; save(() => { ctx.globalAlpha = (1 - p) * ss(0, 0.3, k); circle(W / 2 - 200 + i * 80 + Math.sin(p * 9 + i) * 30, 760 - p * 450, 30 + p * 40); path('#ffffff', null); }); }
    sign('STEAM', W / 2, 260, { size: 80, fill: '#fff', color: '#4dabf7', rot: 0.05 });
    bean('cap', 220, 1795, 1.15, { t, eyes: 'normal', mouth: 'grin', la: 30, ra: 120, look: 1 });
  },
  pressure(u, k, d, t) {
    sky('#ffc9c9', '#fff5f5');
    const swell = 1 + 0.12 * ss(0, 1, k) + 0.03 * Math.sin(u * 20) * k;
    kernel(W / 2 + 150, 650, 1.9, { sx: swell, sy: swell, face: 'o', color: '#ff922b' });
    for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4 + t, r = 230 - 30 * Math.sin(u * 6); arrow(W / 2 + 150 + Math.cos(a) * (r + 90), 650 + Math.sin(a) * (r + 90), W / 2 + 150 + Math.cos(a) * r, 650 + Math.sin(a) * r, '#ffe066', 10); }
    gauge(230, 420, 150, ss(0, 1, k) * 0.95 + 0.02 * Math.sin(t * 30));
    bean('pip', 760, 1795, 1.2, { t, eyes: 'wide', worry: true, mouth: 'frown', la: 160, ra: 160, flip: true });
  },
  crack(u, k, d, t) {
    sunburst(W / 2, 700, t * 3, '#ff8787', '#ffa8a8', 20);
    const sh = k > 0.4 ? Math.sin(u * 60) * 12 : 0;
    const temp = Math.round(lerp(120, 180, ss(0, 0.7, k)));
    rrect(W / 2 - 230, 190, 460, 150, 30); path('#212529', INK, 10); text(temp + '°C', W / 2, 268, 96, temp >= 180 ? '#ff6b6b' : '#69db7c', 'Fredoka', null);
    kernel(W / 2 + sh, 740, 2.0, { crack: ss(0.7, 0.9, k), face: 'o', color: '#ff922b' });
    if (k > 0.85) badge('CRACK!', W / 2 + 230, 520, '#ffe066', 120, 0.12);
    bean('cap', 230, 1795, 1.15, { t, eyes: 'wide', mouth: 'o', la: 150, ra: 160, look: 1, bounce: 2 });
  },
  foam(u, k, d, t) {
    sky('#d0bfff', '#f3f0ff'); clouds(t, 60, 4, 5, 0.7);
    const g = backOut(ss(0.2, 0.6, k));
    if (g < 0.3) kernel(W / 2, 700, 1.8, { crack: 1, color: '#ff922b' });
    if (g > 0) puff(W / 2, 680, 2.4 * g, Math.sin(t * 2) * 0.1, t);
    for (let i = 0; i < 6; i++) if (k > 0.4) sparkle(W / 2 + Math.cos(i) * 400, 680 + Math.sin(i * 1.7) * 300, 30, t + i);
    if (k > 0.6) sign('INSIDE OUT!', W / 2, 250, { size: 70, fill: '#fff', color: '#7048e8', rot: -0.05 });
    bean('kid', 260, 1795, 1.2, { t, eyes: 'happy', mouth: 'grin', la: 170, ra: 170, hop: true });
    bean('pip', 820, 1795, 1.1, { t, eyes: 'wide', mouth: 'o', la: 120, flip: true });
  },
  camera(u, k, d, t) {
    room('#e9ecef', '#adb5bd', 1450);
    // camera on tripod
    const cx = 380, cy = 640;
    line(cx, cy + 120, cx - 120, 1450, INK, 14); line(cx, cy + 120, cx + 120, 1450, INK, 14); line(cx, cy + 120, cx, 1450, INK, 14);
    rrect(cx - 170, cy - 110, 300, 230, 30); path('#495057', INK, 10); circle(cx + 160, cy, 95); path('#212529', INK, 10); circle(cx + 160, cy, 55); path('#4dabf7', INK, 8);
    circle(cx - 120, cy - 80, 18); path(Math.sin(t * 8) > 0 ? '#ff3b3b' : '#862e2e', null);
    text('REC', cx - 50, cy - 70, 44, '#fff', 'Fredoka', null);
    // film strip of a kernel popping
    const fx = 690, n = 3;
    for (let i = 0; i < n; i++) { const y = 330 + i * 230 - ((u * 120) % 230); rrect(fx, y, 300, 210, 14); path('#1c1c1c', INK, 6); rrect(fx + 30, y + 20, 240, 170, 10); path('#fff4e6', null); const ph = (i + Math.floor(u * 120 / 230)) % 3;
      if (ph === 0) kernel(fx + 150, y + 105, 0.55, {}); else if (ph === 1) kernel(fx + 150, y + 105, 0.55, { crack: 1 }); else puff(fx + 150, y + 100, 0.55, 0, t); }
    badge('1000s fps', 330, 330, '#ffe066', 80, -0.08);
    bean('pip', 760, 1795, 1.15, { t, eyes: 'normal', mouth: 'grin', la: 40, ra: 150, flip: true, talk: true });
  },
  leg(u, k, d, t) {
    sky('#74c0fc', '#e7f5ff');
    pan(W / 2, 1020, 700);
    const legK = ss(0, 0.45, k), j = ss(0.45, 1, k);
    const hop = Math.sin(Math.min(1, j * 1.1) * Math.PI) * 330 + j * 40;
    save(() => { ctx.translate(W / 2 - 60 + j * 120, 900 - hop - legK * 60); ctx.rotate(-j * Math.PI * 2);
      puff(0, -30, 1.25 * ss(0, 0.3, k) + 0.01, 0, t);
      rrect(-34, 40, 68, 60 + legK * 140, 30); path('#fffdf5', INK, 10); ell(0, 100 + legK * 140, 50, 22); path('#fffdf5', INK, 9); });
    if (k > 0.5) { arrow(W / 2 - 330, 820, W / 2 - 330, 560, '#ff922b', 14); badge('FLIP!', W / 2 + 290, 340, '#ff6b6b', 110, 0.12); }
    bean('kid', 220, 1795, 1.15, { t, eyes: 'wide', mouth: 'grin', la: 170, ra: 170, look: 1, hop: k > 0.55 });
    bean('cap', 860, 1795, 1.05, { t, eyes: 'happy', mouth: 'grin', la: 160, ra: 40, flip: true });
  },
  sound(u, k, d, t) {
    sky('#b2f2bb', '#ebfbee');
    kernel(W / 2, 700, 1.7, { crack: 1, color: '#ff922b' });
    if (k < 0.5) { line(W / 2 - 150, 520, W / 2 + 150, 880, '#ff3b3b', 22); line(W / 2 + 150, 520, W / 2 - 150, 880, '#ff3b3b', 22); }
    const e = ss(0.45, 1, k);
    for (let i = 0; i < 6; i++) { const p = (u * 0.8 + i / 6) % 1; save(() => { ctx.globalAlpha = e * (1 - p); circle(W / 2 + 40 + Math.sin(i * 3) * 40, 540 - p * 380, 40 + p * 50); path('#ffffff', INK, 5); }); }
    if (e > 0) { ring(W / 2, 700, 260 + 60 * Math.sin(t * 6), 1, '#ffe066'); badge('POP!', W / 2 + 300, 330, '#ffe066', 130, 0.1); }
    bean('pip', 260, 1795, 1.2, { t, eyes: e > 0 ? 'happy' : 'normal', brow: -0.5, mouth: e > 0 ? 'grin' : 'flat', ra: 160, la: 20, prop: 'pointer', talk: true });
  },
  end(u, k, d, t) {
    room('#fff0f6', '#c2255c', 1500);
    // bowl of popcorn
    ell(W / 2, 980, 330, 70); path('#e03131', INK, 10);
    for (let i = 0; i < 9; i++) puff(W / 2 - 240 + i * 60, 900 - (i % 3) * 50 + Math.sin(t * 3 + i) * 6, 0.6, i, t);
    ctx.beginPath(); ctx.moveTo(W / 2 - 330, 980); ctx.lineTo(W / 2 - 250, 1180); ctx.lineTo(W / 2 + 250, 1180); ctx.lineTo(W / 2 + 330, 980); path('#fa5252', INK, 10);
    for (let i = 0; i < 4; i++) rrect(W / 2 - 240 + i * 130, 1000, 50, 170, 20), path('#ffffff', null);
    const z = lerp(1, 1.25, ss(0.3, 1, k));
    save(() => { ctx.translate(W / 2, 400); ctx.scale(z, z); circle(0, 0, 120); path('rgba(255,255,255,0.6)', INK, 14); line(85, 85, 170, 170, '#8b5a2b', 26); kernel(0, 0, 0.6, { face: 'smile' }); });
    bean('kid', 230, 1795, 1.2, { t, eyes: 'normal', mouth: 'smile', la: 20, ra: 150, look: 1 });
  },
});
