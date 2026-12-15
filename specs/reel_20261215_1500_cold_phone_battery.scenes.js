// Why phones die in the cold (lithium-ion batteries slow down; charge returns when warm)
function snowfall(t, n, sd, sp) {
  for (let i = 0; i < n; i++) {
    const x = ((i * 197 + sd * 53) % 1180) - 50 + Math.sin(t * 1.3 + i) * 30;
    const y = ((i * 311 + t * (sp || 120) * (0.6 + (i % 5) * 0.12)) % 2100) - 100;
    circle(x, y, 6 + (i % 4) * 3); path('rgba(255,255,255,0.9)', null);
  }
}
function batt(x, y, w, h, lvl, col) {
  rrect(x - w / 2, y - h / 2, w, h, h * 0.22); path('#ffffff', INK, 8);
  rrect(x + w / 2, y - h * 0.2, w * 0.08, h * 0.4, 4); path(INK, null);
  const iw = (w - 24) * clamp(lvl);
  if (iw > 1) { rrect(x - w / 2 + 12, y - h / 2 + 12, iw, h - 24, h * 0.14); path(col, null); }
}
function phone(x, y, s, o) {
  o = o || {};
  save(() => {
    ctx.translate(x, y); ctx.scale(s, s); ctx.rotate(o.rot || 0);
    rrect(-160, -280, 320, 560, 50); path('#343a40', INK, 12);
    rrect(-135, -245, 270, 490, 28);
    if (o.black) { path('#0b0b10', null); }
    else {
      const g = ctx.createLinearGradient(0, -245, 0, 245); g.addColorStop(0, o.warm ? '#ffd8a8' : '#a5d8ff'); g.addColorStop(1, o.warm ? '#ffa94d' : '#e7f5ff'); path(g, null);
      const p = Math.round(o.pct);
      const col = p <= 15 ? '#ff6b6b' : p <= 45 ? '#ffd43b' : '#51cf66';
      batt(0, -40, 170, 80, p / 100, col);
      text(p + '%', 0, 90, 84, p <= 15 ? '#ff6b6b' : '#ffffff', 'Fredoka', INK, 12);
    }
    if (o.frost) { save(() => { ctx.globalAlpha = 0.55 * o.frost; rrect(-135, -245, 270, 490, 28); path('#e7f5ff', null); for (let i = 0; i < 6; i++) { const a = i * 1.05; line(-80, -150, -80 + Math.cos(a) * 60, -150 + Math.sin(a) * 60, '#ffffff', 6); line(70, 160, 70 + Math.cos(a) * 45, 160 + Math.sin(a) * 45, '#ffffff', 6); } }); }
    circle(0, -262, 7); path('#868e96', null);
  });
}
function ionDots(x0, x1, y0, y1, u, speed, col, wob) {
  for (let i = 0; i < 9; i++) {
    const ph = (u * speed + i * 0.37) % 2, f = ph < 1 ? ph : 2 - ph;
    const x = lerp(x0, x1, f), y = y0 + ((i * 97) % (y1 - y0)) + Math.sin(u * 3 + i) * (wob || 10);
    circle(x, y, 30); path(col, INK, 6); text('Li+', x, y + 2, 26, INK, 'Fredoka', null);
  }
}
function cellBox(cold) {
  rrect(90, 300, 900, 640, 50); path(cold ? '#d0ebff' : '#fff3bf', INK, 12);
  rrect(120, 330, 150, 580, 24); path('#495057', INK, 8); text('−', 195, 620, 110, '#fff', 'Fredoka', INK, 10);
  rrect(810, 330, 150, 580, 24); path('#ff8787', INK, 8); text('+', 885, 620, 110, '#fff', 'Fredoka', INK, 10);
}
Object.assign(SCENES, {
  hook(u, k, d, t) {
    sky('#1c3d7a', '#74c0fc'); snowfall(t, 40, 1, 140); ground(1500, '#f8f9fa');
    const dead = k > 0.72, sh = dead ? 0 : Math.sin(u * 40) * 6 * ss(0.5, 0.72, k);
    const pop = backOut(ss(0, 0.2, k));
    phone(W / 2 + sh, 560, 0.95 * pop, { pct: 40, black: dead, frost: 0.6 });
    if (dead) badge('DEAD?!', W / 2, 220, '#ff6b6b', 120, -0.08);
    else badge('40%', W / 2 + 290, 300, '#ffd43b', 110, 0.12);
    bean('kid', 270, 1795, 1.25, { t, eyes: 'wide', mouth: dead ? 'o' : 'frown', worry: true, la: 150, ra: 40, look: 1, bounce: dead ? 2 : 0 });
    bean('pip', 830, 1795, 1.05, { t, eyes: 'wide', mouth: 'o', la: 20, ra: 160, look: -1, flip: true, hat: true });
  },
  back(u, k, d, t) {
    sunburst(W / 2, 600, t, '#ffd8a8', '#ffc078', 18);
    const p = lerp(0, 40, ss(0.2, 0.7, k));
    phone(W / 2, 600, 1.0 + 0.04 * Math.sin(u * 4), { pct: p, black: k < 0.2, warm: true });
    for (let i = 0; i < 4; i++) sparkle(240 + i * 200, 250 + Math.sin(i * 3 + t * 2) * 40, 34, t + i);
    if (k > 0.55) badge('?!', W / 2 - 300, 420, '#ffffff', 130, -0.2);
    bean('kid', 760, 1795, 1.25, { t, eyes: k > 0.55 ? 'happy' : 'wide', mouth: k > 0.55 ? 'grin' : 'o', la: 160, ra: 160, hop: k > 0.6, flip: true });
  },
  snow(u, k, d, t) {
    sky('#4dabf7', '#e7f5ff'); clouds(t, 40, 2, 4); snowfall(t, 25, 3, 90); ground(1450, '#ffffff');
    const s = backOut(ss(0, 0.35, k));
    save(() => { ctx.translate(760, 1450); ctx.scale(s, s);
      circle(0, -150, 160); path('#fff', INK, 10); circle(0, -400, 120); path('#fff', INK, 10); circle(0, -600, 90); path('#fff', INK, 10);
      circle(-30, -620, 10); path(INK, null); circle(30, -620, 10); path(INK, null);
      ctx.beginPath(); ctx.moveTo(0, -600); ctx.lineTo(70, -585); ctx.lineTo(0, -575); ctx.closePath(); path('#ff922b', INK, 5);
      rrect(-80, -720, 160, 40, 10); path('#e03131', INK, 6); rrect(-55, -800, 110, 90, 10); path('#e03131', INK, 6);
      line(-110, -420, -250, -520, '#8b5a2b', 14); line(110, -420, 250, -520, '#8b5a2b', 14); });
    bean('kid', 290, 1795, 1.2, { t, eyes: 'happy', mouth: 'grin', la: 20, ra: 120, look: 1 });
    phone(470, 1180, 0.33, { pct: 60, rot: 0.2 });
    if (Math.sin(t * 6) > 0) { circle(470, 300, 28); path('#ff3b3b', INK, 6); }
    text('REC', 560, 300, 60, '#ff3b3b', 'Fredoka', INK, 8);
  },
  drain(u, k, d, t) {
    sky('#364fc7', '#91a7ff'); snowfall(t, 30, 5, 160);
    const p = k < 0.3 ? 20 : k < 0.6 ? 10 : 3;
    const z = lerp(1.0, 1.12, k), sh = Math.sin(u * 50) * 8 * (k > 0.2 && k < 0.85 ? 1 : 0);
    phone(W / 2 + sh, 600, z, { pct: p, black: k > 0.85, frost: 0.8 });
    if (k > 0.1 && k < 0.85) badge('BEEP!', W / 2 + 280, 240, '#ffe066', 100, 0.15);
    bean('kid', 300, 1795, 1.25, { t, eyes: 'wide', mouth: k > 0.85 ? 'o' : 'frown', worry: true, la: 160, ra: 160, look: 1, bounce: 2 });
  },
  ions(u, k, d, t) {
    ctx.fillStyle = '#fff9db'; ctx.fillRect(-100, -100, W + 200, H + 200);
    cellBox(false);
    ionDots(300, 780, 380, 860, u, 0.9, '#ffd43b', 10);
    badge('POWER', W / 2, 250, '#51cf66', 100, -0.05);
    for (let i = 0; i < 3; i++) sparkle(200 + i * 340, 1000 + Math.sin(t * 3 + i) * 20, 30, t + i);
    bean('pip', 760, 1795, 1.22, { t, eyes: 'normal', mouth: 'smile', talk: true, ra: 175, prop: 'pointer', flip: true });
  },
  honey(u, k, d, t) {
    ctx.fillStyle = '#e7f5ff'; ctx.fillRect(-100, -100, W + 200, H + 200);
    snowfall(t, 18, 7, 50);
    cellBox(true);
    // thick honey-like goo creeping in
    save(() => { ctx.globalAlpha = 0.6; rrect(280, 340, 520, 560 * ss(0, 0.5, k), 30); path('#fab005', null); });
    ionDots(300, 780, 380, 860, u, 0.12, '#74c0fc', 4);
    badge('SLOW...', W / 2, 240, '#74c0fc', 110, 0.06);
    // thermometer
    rrect(940, 980, 60, 220, 30); path('#fff', INK, 8); rrect(955, 1150 - 40, 30, 60, 15); path('#4dabf7', null); circle(970, 1200, 45); path('#4dabf7', INK, 8);
    bean('cap', 280, 1795, 1.2, { t, eyes: 'normal', mouth: 'flat', worry: true, la: 40, ra: 40, look: 1, tilt: 0.04 * Math.sin(t * 8) });
  },
  thinks(u, k, d, t) {
    sky('#9775fa', '#e5dbff');
    phone(380, 620, 0.85, { pct: lerp(30, 0, ss(0.1, 0.7, k)), frost: 0.5 });
    const n = ss(0, 0.8, k);
    save(() => { ctx.translate(800, 560); circle(0, 0, 170); path('#fff', INK, 10); ctx.rotate(lerp(-0.9, 0.9, 1 - n) - Math.PI / 2 + Math.PI / 2); line(0, 0, Math.sin(lerp(0.9, -0.9, n)) * 130, -Math.cos(lerp(0.9, -0.9, n)) * 130, '#e03131', 14); circle(0, 0, 18); path(INK, null); });
    text('VOLTS', 800, 790, 54, '#fff', 'Fredoka', INK, 8);
    if (k > 0.65) bubble('EMPTY?', 560, 240, 420, 330, { size: 80, think: true });
    bean('pip', 760, 1795, 1.2, { t, eyes: 'normal', brow: 1, mouth: 'flat', la: 30, ra: 150, flip: true, tilt: -0.08 });
  },
  shut(u, k, d, t) {
    ctx.fillStyle = '#212529'; ctx.fillRect(-100, -100, W + 200, H + 200);
    phone(W / 2, 600, 1.0, { black: true });
    // x-ray: charge still inside
    const g = ss(0.4, 0.7, k);
    if (g > 0) save(() => { ctx.globalAlpha = g; batt(W / 2, 560, 190, 90, 0.4, '#51cf66'); text('40%', W / 2, 690, 80, '#51cf66', 'Fredoka', INK, 10); });
    if (k < 0.45) { save(() => { ctx.translate(W / 2, 560); ctx.scale(backOut(ss(0, 0.2, k)), backOut(ss(0, 0.2, k))); ctx.beginPath(); ctx.moveTo(0, -110); ctx.lineTo(100, -70); ctx.lineTo(90, 40); ctx.lineTo(0, 120); ctx.lineTo(-90, 40); ctx.lineTo(-100, -70); ctx.closePath(); path('#4dabf7', INK, 10); }); }
    if (k > 0.6) for (let i = 0; i < 4; i++) sparkle(W / 2 - 240 + i * 160, 220 + Math.sin(t * 3 + i) * 20, 30, t + i);
    bean('cap', 290, 1795, 1.22, { t, eyes: k > 0.6 ? 'happy' : 'normal', mouth: 'smile', talk: true, ra: 160, la: 20, prop: 'pointer', look: 1 });
  },
  pocket(u, k, d, t) {
    sunburst(W / 2, 600, t, '#ffe8cc', '#ffd8a8', 16);
    const py = lerp(220, 620, easeOut(ss(0, 0.45, k)));
    phone(W / 2, py, 0.75, { pct: 40, warm: true });
    // coat pocket in front
    rrect(220, 640, 640, 420, 60); path('#e8590c', INK, 12); line(240, 700, 840, 700, '#c2410c', 10);
    for (let i = 0; i < 4; i++) { const yy = 600 - ((u * 120 + i * 90) % 360); ctx.beginPath(); ctx.moveTo(300 + i * 160, yy); ctx.quadraticCurveTo(330 + i * 160, yy - 30, 300 + i * 160, yy - 60); path(null, '#ff922b', 8); }
    if (k > 0.5) { heart(240, 330, 1.0 + 0.1 * Math.sin(t * 6)); heart(850, 360, 0.8); }
    bean('kid', 540, 1795, 1.2, { t, eyes: 'happy', mouth: 'grin', la: 120, ra: 120, hop: k > 0.5 });
  },
  nocharge(u, k, d, t) {
    sky('#d0ebff', '#f8f9fa'); snowfall(t, 15, 9, 60);
    phone(380, 600, 0.85, { pct: 5, frost: 1 });
    const cx = lerp(1150, 760, easeOut(ss(0, 0.3, k)));
    rrect(cx - 60, 560, 160, 90, 16); path('#f8f9fa', INK, 8); line(cx - 60, 590, cx - 110, 590, '#adb5bd', 12); line(cx - 60, 620, cx - 110, 620, '#adb5bd', 12); line(cx + 100, 605, cx + 300, 640, INK, 12);
    if (k > 0.3) { const s = backOut(ss(0.3, 0.45, k)); save(() => { ctx.translate(620, 600); ctx.scale(s, s); line(-110, -110, 110, 110, '#e03131', 34); line(110, -110, -110, 110, '#e03131', 34); }); }
    if (k > 0.6) badge('WAIT!', W / 2, 230, '#ffd43b', 120, -0.06);
    bean('pip', 760, 1795, 1.2, { t, eyes: 'normal', brow: -1, mouth: 'flat', talk: true, la: 20, ra: 175, prop: 'pointer', flip: true });
  },
  end(u, k, d, t) {
    sky('#1c3d7a', '#a5d8ff'); snowfall(t, 35, 11, 120); ground(1500, '#f8f9fa');
    const z = lerp(1, 1.15, ss(0.3, 1, k));
    phone(W / 2, 560, 0.85 * z, { pct: 40, frost: 0.4 });
    bean('kid', 300, 1795, 1.25, { t, eyes: 'normal', mouth: 'smile', la: 30, ra: 150, look: 1 });
    bean('cap', 800, 1795, 1.1, { t, eyes: 'normal', mouth: 'smile', talk: true, la: 30, ra: 120, flip: true });
  },
});
