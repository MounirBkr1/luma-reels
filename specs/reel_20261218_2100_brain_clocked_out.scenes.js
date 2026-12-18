// Why rest after work doesn't recharge you (stress-work, mistake-vs-solution). Look: comic-pop
// (bold comic panels, thick black ink, POW bursts, speed lines, halftone, bright primaries).
// New cast for this reel only: Moss, a tired green sloth office worker with a red tie,
// and Zap, a blue striped raccoon "recovery hero" with a red cape and ringed tail.
CAST.moss = { body: PAL.b, belly: PAL.light, hat: 'none', hair: PAL.dark, shape: 'bean', eyes: 'sleepy' };
CAST.zap = { body: PAL.a, belly: PAL.light, hat: 'none', hair: PAL.dark, shape: 'blob', pattern: 'stripes' };

// ---------- comic helpers ----------
function comicBg(t, c1, c2, cx = W / 2, cy = 700) {
  ctx.fillStyle = c1; ctx.fillRect(-200, -200, W + 400, H + 400);
  save(() => { ctx.globalAlpha = 0.5; sunburst(cx, cy, t * 0.3, c1, c2, 22); });
  // halftone dots corner
  ctx.fillStyle = 'rgba(0,0,0,0.12)';
  for (let y = 0; y < 520; y += 34) for (let x = 0; x < 520 - y; x += 34) { circle(W - x - 20, H - 360 - y, 9 - y / 80); ctx.fill(); }
}
function panelFrame(x, y, w, h, fill) { rrect(x, y, w, h, 6); path(fill, INK, 14); }
function burst(x, y, r, str, color, k, rot = -0.12, size) {
  const s = backOut(clamp(k));
  if (s <= 0.01) return;
  save(() => { ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s);
    ctx.beginPath(); for (let i = 0; i < 24; i++) { const a = i * Math.PI / 12, rr = i % 2 ? r * 0.68 : r; ctx.lineTo(Math.cos(a) * rr * 1.25, Math.sin(a) * rr); } ctx.closePath();
    path(color, INK, 10);
    text(str, 0, 10, size || r * 0.55, PAL.light, 'Fredoka', INK, 12);
  });
}
function tie(x, y, s, t, swing = 0) {
  save(() => { ctx.translate(x, y + Math.sin(t * 6 + 4) * 4 * s); ctx.scale(s, s); ctx.rotate(Math.sin(t * 3) * swing);
    ctx.beginPath(); ctx.moveTo(-16, -170); ctx.lineTo(16, -170); ctx.lineTo(10, -150); ctx.lineTo(22, -80); ctx.lineTo(0, -55); ctx.lineTo(-22, -80); ctx.lineTo(-10, -150); ctx.closePath(); path(PAL.d, INK, 6);
  });
}
// sloth claws + eye bags for Moss (call after bean)
function slothBits(x, y, s, t, o = {}) {
  save(() => { ctx.translate(x, y + Math.sin(t * 6 + 4) * 4 * s); ctx.scale(s * (o.flip ? -1 : 1), s);
    for (const sd of [-1, 1]) { ctx.beginPath(); ctx.arc(sd * 34, -196, 22, 0.15 * Math.PI, 0.85 * Math.PI); path(null, PAL.dark, 4); }
  });
  tie(x, y, s, t, o.swing || 0);
}
function raccoonBits(x, y, s, t, o = {}) {
  save(() => { ctx.translate(x, y + Math.sin(t * 6 + 3) * 4 * s); ctx.scale(s * (o.flip ? -1 : 1), s);
    for (const sd of [-1, 1]) { ctx.beginPath(); ctx.moveTo(sd * 50, -290); ctx.lineTo(sd * 95, -360); ctx.lineTo(sd * 112, -262); ctx.closePath(); path(PAL.a, INK, 7); }
  });
}
function cape(x, y, s, t) { // draw BEFORE bean
  save(() => { ctx.translate(x, y); ctx.scale(s, s); const w = Math.sin(t * 7) * 30;
    ctx.beginPath(); ctx.moveTo(-90, -250); ctx.quadraticCurveTo(-170 - w, -120, -150 - w, 10); ctx.lineTo(150 + w, 10); ctx.quadraticCurveTo(170 + w, -120, 90, -250); ctx.closePath(); path(PAL.d, INK, 8);
    // ringed tail
    save(() => { ctx.translate(120, -60); ctx.rotate(-0.6 + Math.sin(t * 5) * 0.25);
      for (let i = 0; i < 5; i++) { ell(40 + i * 34, 0, 26, 30 - i * 2); path(i % 2 ? PAL.dark : PAL.light, INK, 5); } });
  });
}
function couch(cx, y, w, color) {
  rrect(cx - w / 2, y - 260, w, 170, 40); path(color, INK, 12);
  rrect(cx - w / 2 - 40, y - 200, 110, 200, 34); path(color, INK, 12);
  rrect(cx + w / 2 - 70, y - 200, 110, 200, 34); path(color, INK, 12);
  rrect(cx - w / 2 + 40, y - 110, w - 80, 110, 20); path(color, INK, 12);
  line(cx, y - 100, cx, y, INK, 8);
}
function phone(x, y, s, rot, fn) {
  save(() => { ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s);
    rrect(-150, -280, 300, 560, 40); path(PAL.dark, INK, 12);
    rrect(-128, -250, 256, 490, 20); path(PAL.light, INK, 6);
    save(() => { rrect(-128, -250, 256, 490, 20); ctx.clip(); fn && fn(); });
  });
}
function battery(x, y, s, level, color) {
  save(() => { ctx.translate(x, y); ctx.scale(s, s);
    rrect(-170, -80, 320, 160, 26); path(PAL.light, INK, 12); rrect(150, -36, 34, 72, 10); path(INK, INK, 6);
    if (level > 0) { rrect(-150, -60, 280 * clamp(level), 120, 14); path(color, null); }
  });
}

Object.assign(SCENES, {
  hook(u, k, d, t) {
    comicBg(t, PAL.bg1, PAL.c, W / 2, 520);
    speedLines(t, 'rgba(0,0,0,0.12)');
    battery(W / 2, 460, 1.5 + 0.08 * Math.sin(t * 9), 0.06 + 0.03 * Math.sin(t * 12), PAL.d);
    burst(820, 230, 150, '1%', PAL.d, ss(0.3, 0.6, k) * 1.0, 0.15, 90);
    // big clock "8 PM" off work sign
    sign('OFF WORK', 250, 760, { size: 70, fill: PAL.a, color: PAL.light, rot: -0.08 });
    couch(W / 2, 1800, 760, PAL.a);
    bean('moss', 540, 1795, 1.25, { t, eyes: 'sleepy', mouth: 'o', la: 40, ra: 40, tilt: 0.12 * Math.sin(t * 2), bounce: 0.4 });
    slothBits(540, 1795, 1.25, t);
  },
  couch(u, k, d, t) {
    comicBg(t, PAL.a, '#4aa3df', W / 2, 600);
    panelFrame(60, 180, 960, 860, PAL.c);
    // clock on the wall
    save(() => { circle(820, 380, 110); path(PAL.light, INK, 12); const a = t * 2; line(820, 380, 820 + Math.sin(a) * 70, 380 - Math.cos(a) * 70, INK, 10); line(820, 380, 870, 380, INK, 10); });
    text('6:00', 820, 560, 64, PAL.d, 'Fredoka', INK, 10);
    // shoes flying off
    const f = easeOut(clamp(k * 1.8));
    for (const [i, sx] of [[0, 300], [1, 520]]) save(() => { ctx.translate(sx + i * 40 * f, lerp(900, 330 + i * 120, f)); ctx.rotate(f * (i ? 5 : -4)); ell(0, 0, 70, 34); path(PAL.d, INK, 9); });
    if (k > 0.35) burst(300, 760, 120, 'FLOP!', PAL.d, ss(0.35, 0.6, k), -0.1, 62);
    couch(W / 2, 1800, 820, PAL.d);
    bean('moss', 540, 1795 + Math.sin(clamp(k * 3) * Math.PI) * 30, 1.25, { t, eyes: 'happy', mouth: 'grin', la: 150, ra: 150 });
    slothBits(540, 1795, 1.25, t);
  },
  peek(u, k, d, t) {
    comicBg(t, PAL.light, PAL.bg1, W / 2, 560);
    const pz = lerp(0.9, 1.25, easeOut(k));
    phone(W / 2, 600, pz, -0.05 + Math.sin(t * 3) * 0.02, () => {
      rrect(-128, -250, 256, 60, 0); path(PAL.a, null); text('WORK CHAT', 0, -214, 34, PAL.light, 'Fredoka', null);
      const msgs = ['Quick q?', 'Urgent!!', 'Did you see?', 'Ping'];
      msgs.forEach((m, i) => { const a = ss(0.1 + i * 0.15, 0.25 + i * 0.15, k); if (a <= 0) return;
        save(() => { ctx.globalAlpha = a; rrect(-110 + (i % 2) * 30, -160 + i * 95, 190, 70, 18); path(i % 2 ? PAL.c : PAL.b, INK, 5); text(m, -15 + (i % 2) * 30, -116 + i * 95, 32, INK, 'Fredoka', null); }); });
    });
    if (k > 0.45) burst(850, 300, 110, 'PING!', PAL.d, ss(0.45, 0.65, k), 0.18, 56);
    // giant thumb
    const ty = 980 - Math.abs(Math.sin(t * 8)) * 40;
    save(() => { ctx.translate(320, ty); ctx.rotate(-0.4); rrect(-55, -120, 110, 220, 55); path(PAL.b, INK, 10); ell(0, -80, 36, 30); path(PAL.light, INK, 6); });
    bean('moss', 800, 1795, 1.1, { t, eyes: 'wide', mouth: 'flat', la: 30, ra: 120, look: -1, flip: true });
    slothBits(800, 1795, 1.1, t, { flip: true });
  },
  replay(u, k, d, t) {
    comicBg(t, PAL.bg2, '#ff8a8e', W / 2, 500);
    // thought bubble with film strip + endless list
    save(() => { for (const [x, y, r] of [[600, 1200, 22], [650, 1120, 34]]) { circle(x, y, r); path(PAL.light, INK, 8); }
      ell(540, 620, 470, 420); path(PAL.light, INK, 12); });
    // film strip scrolling (the meeting)
    save(() => { ell(540, 620, 450, 400); ctx.clip();
      const off = (t * 220) % 240;
      rrect(90, 300, 900, 200, 0); path(PAL.dark, null);
      for (let i = -1; i < 5; i++) { const x = 100 + i * 240 + off; rrect(x, 330, 210, 140, 10); path(PAL.c, INK, 5);
        bean({ body: PAL.a, belly: PAL.light, hat: 'none' }, x + 70, 465, 0.3, { t, mouth: 'frown' }); bean({ body: PAL.d, belly: PAL.light, hat: 'none' }, x + 145, 465, 0.3, { t, mouth: 'o', talk: true }); }
      // to-do list growing
      const n = Math.floor(1 + ss(0.4, 1, k) * 6);
      rrect(260, 540, 560, 420, 16); path(PAL.light, INK, 8);
      text('TOMORROW:', 540, 590, 44, PAL.d, 'Fredoka', null);
      for (let i = 0; i < n; i++) { rrect(300, 625 + i * 52, 30, 30, 6); path(PAL.light, INK, 4); line(350, 640 + i * 52, 350 + 300 + (i * 53) % 120, 640 + i * 52, INK, 8); }
    });
    text('REPLAY', 220, 240, 70, PAL.c, 'Fredoka', INK, 14);
    bean('moss', 540, 1795, 1.25, { t, eyes: 'wide', mouth: 'frown', worry: true, brow: -1, la: 25, ra: 25 });
    slothBits(540, 1795, 1.25, t);
  },
  split(u, k, d, t) {
    ctx.fillStyle = PAL.dark; ctx.fillRect(-200, -200, W + 400, H + 400);
    // left panel: body on sofa (calm) | right panel: brain at the office desk
    const g = 16, sl = lerp(-300, 0, easeOut(clamp(k * 2.5)));
    save(() => { ctx.translate(sl, 0); panelFrame(30, 80, 500, 1760, PAL.a); text('BODY', 280, 200, 70, PAL.light, 'Fredoka', INK, 12);
      couch(280, 1800, 420, PAL.d);
      bean('moss', 280, 1795, 0.95, { t, eyes: 'sleepy', mouth: 'flat', la: 30, ra: 30, bounce: 0.3 }); slothBits(280, 1795, 0.95, t); });
    save(() => { ctx.translate(-sl, 0); panelFrame(550, 80, 500, 1760, PAL.c); text('BRAIN', 800, 200, 70, PAL.d, 'Fredoka', INK, 12);
      // desk + laptop
      rrect(590, 1300, 420, 40, 8); path(PAL.d, INK, 10); line(620, 1340, 620, 1800, INK, 14); line(980, 1340, 980, 1800, INK, 14);
      rrect(700, 1130, 220, 170, 10); path(PAL.dark, INK, 8); rrect(715, 1145, 190, 130, 6); path(PAL.a, null);
      // brain character with tie, typing frantically
      const bx = 800, by = 760 + Math.sin(t * 20) * 6;
      ell(bx, by, 170, 130); path('#ff9ebb', INK, 12);
      for (let i = -2; i <= 2; i++) { ctx.beginPath(); ctx.arc(bx + i * 60, by - 20, 40, Math.PI * 1.1, Math.PI * 1.9); path(null, INK, 6); }
      for (const sd of [-1, 1]) { circle(bx + sd * 50, by + 20, 22); path(PAL.light, INK, 6); circle(bx + sd * 50, by + 24, 9); ctx.fillStyle = INK; ctx.fill(); }
      tie(bx, by + 330, 1.2, t, 0.3);
      for (const sd of [-1, 1]) line(bx + sd * 120, by + 60, bx + sd * 110, 1120 + Math.sin(t * 30 + sd) * 20, INK, 12);
      for (let i = 0; i < 3; i++) line(700 + i * 50, 1060, 690 + i * 50, 1010 - Math.abs(Math.sin(t * 9 + i)) * 30, INK, 6);
    });
    if (k > 0.55) burst(800, 470, 120, 'STILL AT WORK!', PAL.d, ss(0.55, 0.75, k), 0.1, 34);
  },
  switch(u, k, d, t) {
    comicBg(t, PAL.b, '#b5e655', W / 2, 650);
    speedLines(t, 'rgba(255,255,255,0.5)');
    // giant wall switch: ON -> OFF
    const flip = ss(0.45, 0.65, k);
    save(() => { ctx.translate(W / 2, 640);
      rrect(-230, -340, 460, 680, 40); path(PAL.light, INK, 14);
      rrect(-90, -230, 180, 460, 30); path(PAL.dark, INK, 10);
      const ky = lerp(-110, 110, flip); rrect(-80, ky - 100, 160, 200, 26); path(flip > 0.5 ? PAL.d : PAL.c, INK, 10);
      text('ON', 0, -280, 50, INK, 'Fredoka', null); text('OFF', 0, 305, 50, INK, 'Fredoka', null);
    });
    burst(830, 1000, 130, 'CLICK!', PAL.d, ss(0.6, 0.8, k), 0.15, 60);
    cape(260, 1795, 1.15, t);
    bean('zap', 260, 1795, 1.15, { t, eyes: 'normal', mouth: 'grin', la: 30, ra: 150, talk: true }); raccoonBits(260, 1795, 1.15, t);
  },
  science(u, k, d, t) {
    comicBg(t, PAL.light, PAL.bg1, W / 2, 600);
    panelFrame(80, 200, 920, 860, PAL.light);
    text('DETACHMENT', 540, 290, 78, PAL.a, 'Fredoka', INK, 14);
    // two bars: switched-off vs stuck-on, drained meter
    const grow = easeOut(clamp(k * 1.6));
    const bars = [[330, 'SWITCHED OFF', PAL.b, 0.35], [750, 'STILL ON', PAL.d, 0.9]];
    for (const [x, lab, c, h] of bars) { const hh = 520 * h * grow; rrect(x - 90, 960 - hh, 180, hh, 10); path(c, INK, 10); text(lab, x, 1010, 36, INK, 'Fredoka', null); }
    text('TIREDNESS', 540, 380, 40, INK, 'Fredoka', null);
    line(140, 960, 940, 960, INK, 10);
    cape(820, 1795, 1.1, t);
    bean('zap', 820, 1795, 1.1, { t, eyes: 'normal', mouth: 'smile', talk: true, la: 40, ra: 160, prop: 'pointer', flip: true }); raccoonBits(820, 1795, 1.1, t, { flip: true });
    bean('moss', 280, 1795, 1.05, { t, eyes: 'sleepy', mouth: 'o', la: 20, ra: 20, look: 1 }); slothBits(280, 1795, 1.05, t);
  },
  charger(u, k, d, t) {
    comicBg(t, PAL.a, '#5bb8f0', W / 2, 600);
    // phone on charger with app icons flashing, battery stuck
    phone(W / 2, 560, 1.15, 0, () => {
      const r = rnd(7);
      for (let i = 0; i < 12; i++) { const x = -90 + (i % 3) * 90, y = -180 + Math.floor(i / 3) * 95; const on = Math.sin(t * 12 + i * 1.7) > 0;
        rrect(x - 35, y - 35, 70, 70, 16); path(on ? [PAL.d, PAL.c, PAL.b, PAL.a][i % 4] : '#ddd', INK, 4); }
      rrect(-100, 190, 200, 40, 10); path(PAL.light, INK, 5);
      const lv = 0.08 + 0.04 * Math.sin(t * 2); rrect(-96, 194, 192 * lv, 32, 8); path(PAL.d, null);
    });
    // cable
    ctx.beginPath(); ctx.moveTo(W / 2, 890); ctx.bezierCurveTo(W / 2, 1000, 200, 980, 140, 1060); path(null, INK, 16);
    for (let i = 0; i < 3; i++) { const yy = 230 + i * 120; sparkle(860 + Math.sin(t * 5 + i) * 20, yy, 30, t + i); }
    burst(860, 260, 120, 'BARELY!', PAL.d, ss(0.55, 0.8, k), 0.15, 50);
    bean('moss', 270, 1795, 1.15, { t, eyes: 'sleepy', mouth: 'frown', la: 20, ra: 20 }); slothBits(270, 1795, 1.15, t);
    cape(820, 1795, 1.1, t);
    bean('zap', 820, 1795, 1.1, { t, eyes: 'wide', mouth: 'o', la: 20, ra: 150, flip: true }); raccoonBits(820, 1795, 1.1, t, { flip: true });
  },
  fix(u, k, d, t) {
    ctx.fillStyle = PAL.dark; ctx.fillRect(-200, -200, W + 400, H + 400);
    // three comic panels pop in: walk, game, cooking
    const items = [['WALK', PAL.b], ['GAME', PAL.a], ['COOK', PAL.c]];
    items.forEach(([lab, c], i) => { const p = backOut(ss(0.3 + i * 0.18, 0.45 + i * 0.18, k)); if (p <= 0.01) return;
      save(() => { const x = 190 + i * 350, y = 640; ctx.translate(x, y); ctx.scale(p, p); ctx.rotate((i - 1) * 0.05);
        panelFrame(-160, -330, 320, 560, c);
        if (i === 0) { for (let j = 0; j < 3; j++) { ell(-40 + j * 40, 120 - j * 120 + Math.sin(t * 6 + j) * 10, 26, 40, 0.3); path(PAL.dark, INK, 4); } circle(70, -220, 40); path(PAL.c, INK, 6); }
        if (i === 1) { rrect(-110, -60, 220, 130, 50); path(PAL.dark, INK, 8); circle(-55, 5, 22); path(PAL.d, INK, 5); circle(60, -15, 14); path(PAL.c, INK, 4); circle(60, 25, 14); path(PAL.b, INK, 4); }
        if (i === 2) { ell(0, 40, 110, 50); path(PAL.dark, INK, 8); line(100, 40, 170, 10, INK, 14); for (let j = 0; j < 3; j++) { const sy = -40 - ((t * 80 + j * 50) % 150); ctx.beginPath(); ctx.moveTo(-40 + j * 40, sy); ctx.quadraticCurveTo(-20 + j * 40, sy - 30, -40 + j * 40, sy - 60); path(null, PAL.light, 8); } }
        text(lab, 0, 180, 60, PAL.light, 'Fredoka', INK, 12);
      }); });
    burst(540, 220, 130, 'FIX!', PAL.d, ss(0.02, 0.2, k), -0.1, 80);
    cape(540, 1795, 1.25, t);
    bean('zap', 540, 1795, 1.25, { t, eyes: 'happy', mouth: 'grin', la: 160, ra: 160, hop: true }); raccoonBits(540, 1795, 1.25, t);
  },
  puzzle(u, k, d, t) {
    comicBg(t, PAL.c, PAL.bg1, W / 2, 700);
    // top-down puzzle, pieces snapping in; work icons fading out above
    const fade = 1 - ss(0.3, 0.9, k);
    save(() => { ctx.globalAlpha = fade; sign('EMAIL', 220, 260, { size: 50, fill: PAL.a, color: PAL.light, rot: -0.1 }); sign('MEETING', 540, 200, { size: 50, fill: PAL.d, color: PAL.light, rot: 0.05 }); sign('TO-DO', 860, 270, { size: 50, fill: PAL.b, color: PAL.dark, rot: 0.1 }); });
    save(() => { ctx.translate(W / 2, 680); ctx.rotate(-0.04);
      rrect(-330, -250, 660, 500, 16); path(PAL.light, INK, 12);
      const r = rnd(11);
      for (let i = 0; i < 12; i++) { const cx = -250 + (i % 4) * 165, cy = -170 + Math.floor(i / 4) * 165; const p = ss(i / 14, i / 14 + 0.12, k);
        const ox = (r() - 0.5) * 900 * (1 - p), oy = (r() - 0.5) * 700 * (1 - p);
        rrect(cx - 78 + ox, cy - 78 + oy, 156, 156, 14); path([PAL.a, PAL.b, PAL.d, PAL.c][i % 4], INK, 6); circle(cx + 78 + ox, cy + oy, 22); path([PAL.a, PAL.b, PAL.d, PAL.c][i % 4], INK, 6); }
    });
    bean('moss', 540, 1795, 1.25, { t, eyes: k > 0.5 ? 'happy' : 'normal', mouth: k > 0.5 ? 'grin' : 'smile', la: 70, ra: 70, look: 0 }); slothBits(540, 1795, 1.25, t);
  },
  morning(u, k, d, t) {
    comicBg(t, PAL.bg1, PAL.light, W / 2, 420);
    // sunrise + battery filling to full
    const s = easeOut(k); circle(W / 2, 520 - s * 120, 180); path(PAL.c, INK, 12);
    battery(W / 2, 880, 1.4, ss(0.1, 0.7, k), PAL.b);
    burst(830, 280, 140, '100%!', PAL.b, ss(0.65, 0.85, k), 0.12, 70);
    bean('moss', 540, 1795, 1.3, { t, eyes: 'happy', mouth: 'grin', la: 170, ra: 170, hop: k > 0.6 }); slothBits(540, 1795, 1.3, t);
  },
  loop(u, k, d, t) {
    comicBg(t, PAL.a, PAL.bg2, W / 2, 600);
    speedLines(t, 'rgba(255,255,255,0.35)');
    const q = backOut(ss(0.2, 0.6, k));
    save(() => { ctx.translate(W / 2, 560); ctx.scale(q, q); ctx.rotate(Math.sin(t * 4) * 0.08); text('?', 0, 120, 460, PAL.c, 'Fredoka', INK, 22); });
    couch(W / 2, 1800, 820, PAL.d);
    bean('moss', 540, 1795, 1.25, { t, eyes: 'normal', mouth: 'o', la: 40, ra: 140, look: 0 }); slothBits(540, 1795, 1.25, t);
  },
});
