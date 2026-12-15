// 03:00 stress-rumination (mistake-vs-solution): clock-watching at night fuels worry -> turn the clock away, get up if wide awake
function night(t, top = '#1b1f4b', bot = '#4c3f91') {
  sky(top, bot);
  for (let i = 0; i < 22; i++) { const r = rnd(i + 3); const x = r() * W, y = r() * 900; save(() => { ctx.globalAlpha = 0.4 + 0.4 * Math.sin(t * 2 + i); circle(x, y, 4 + r() * 4); ctx.fillStyle = '#fff'; ctx.fill(); }); }
}
function moon(x, y, r) { circle(x, y, r); path('#fff3bf', INK, 8); circle(x + r * 0.35, y - r * 0.2, r * 0.82); ctx.fillStyle = 'rgba(27,31,75,0.0)'; ctx.fill(); circle(x - r * 0.3, y + r * 0.2, r * 0.15); ctx.fillStyle = '#ffe066'; ctx.fill(); }
function winMoon(x, y, t) { rrect(x - 170, y - 170, 340, 340, 20); path('#23285e', INK, 12); moon(x + 30, y - 20, 70 + Math.sin(t) * 3); line(x, y - 170, x, y + 170, INK, 10); line(x - 170, y, x + 170, y, INK, 10); }
function clock(x, y, s, str, o = {}) {
  save(() => {
    ctx.translate(x, y); ctx.rotate(o.rot || 0); ctx.scale(s * (o.sx ?? 1), s);
    rrect(-200, -120, 400, 240, 50); path(o.back ? '#adb5bd' : '#343a40', INK, 12);
    if (!o.back) { rrect(-165, -85, 330, 170, 26); path('#111', INK, 6); text(str, 0, 8, 130, o.color || '#ff6b6b', 'Montserrat', null); }
    else { circle(0, 0, 34); path('#868e96', INK, 6); }
    rrect(-170, 115, 50, 30, 8); path('#495057', INK, 6); rrect(120, 115, 50, 30, 8); path('#495057', INK, 6);
  });
}
function bedFrame(x, y, s, col = '#9775fa') {
  save(() => { ctx.translate(x, y); ctx.scale(s, s);
    rrect(-330, -330, 70, 420, 20); path('#b08968', INK, 9);
    rrect(-300, -40, 640, 130, 20); path('#b08968', INK, 9);
  });
}
function blanket(x, y, s, t, col = '#9775fa') {
  save(() => { ctx.translate(x, y); ctx.scale(s, s);
    ctx.beginPath(); ctx.moveTo(-290, -140 + Math.sin(t * 2) * 4); ctx.quadraticCurveTo(0, -190 + Math.sin(t * 2) * 6, 330, -130); ctx.lineTo(330, 10); ctx.lineTo(-290, 10); ctx.closePath(); path(col, INK, 9);
    for (let i = 0; i < 4; i++) { circle(-200 + i * 150, -80, 18); ctx.fillStyle = 'rgba(255,255,255,0.35)'; ctx.fill(); }
  });
}
function inBed(t, o = {}) {
  bedFrame(560, 1720, 1.15);
  bean('kid', 440, 1690, 1.1, Object.assign({ t, bounce: 0.4 }, o));
  blanket(560, 1720, 1.15, t);
}
function zz(x, y, t, n = 3) { for (let i = 0; i < n; i++) { const p = (t * 0.6 + i / n) % 1; save(() => { ctx.globalAlpha = 1 - p; text('Z', x + p * 120 + i * 10, y - p * 260, 60 + i * 18, '#e5dbff', 'Fredoka', INK, 8); }); } }

Object.assign(SCENES, {
  hook(u, k, d, t) {
    night(t); winMoon(220, 380, t);
    const sh = Math.sin(u * 50) * 8 * ss(0.3, 0.6, k);
    clock(620 + sh, 620, lerp(0.6, 1.3, backOut(clamp(k * 2.5))), '3:00', { rot: sh * 0.004 });
    if (k > 0.5) badge('!?', 930, 430, '#ffd43b', 130, 0.2);
    inBed(t, { eyes: 'wide', mouth: 'o', worry: true, look: 1, la: 20, ra: 40 });
  },
  bed(u, k, d, t) {
    night(t, '#22285c', '#5f4bb6'); winMoon(860, 380, t);
    const pop = backOut(clamp(k * 2.2));
    save(() => { ctx.translate(380, 600); ctx.scale(pop, pop); ctx.translate(-380, -600);
      rrect(220, 440, 320, 330, 30); path('#fff', INK, 10); rrect(220, 440, 320, 90, [30, 30, 0, 0]); path('#ff6b6b', INK, 10);
      text('BIG', 380, 615, 80, INK, 'Fredoka', null); text('DAY', 380, 705, 80, INK, 'Fredoka', null); });
    for (let i = 0; i < 3; i++) { const p = clamp(k * 1.6 - i * 0.2); save(() => { ctx.globalAlpha = p * (1 - p) * 4; text('z', 760 + i * 50, 900 - p * 150, 70, '#adb5bd', 'Fredoka', INK, 6); }); }
    if (k > 0.55) { line(740, 760, 900, 900, '#ff6b6b', 16); line(900, 760, 740, 900, '#ff6b6b', 16); }
    inBed(t, { eyes: 'normal', mouth: 'flat', brow: -0.5, look: -1 });
  },
  check1(u, k, d, t) {
    sky('#2b2d42', '#3d405b');
    const z = lerp(1.1, 1.55, easeOut(k));
    clock(540, 560, z, '2:40');
    if (k > 0.45) { const p = backOut(clamp((k - 0.45) * 3)); save(() => { ctx.translate(540, 920); ctx.scale(p, p); sign('ONLY 4 HOURS LEFT!', 0, 0, { size: 64, fill: '#ffd43b', rot: -0.04 }); }); }
    bean('kid', 540, 1795, 1.25, { t, eyes: 'wide', mouth: 'o', worry: true, la: 150, ra: 150, bounce: 2 });
  },
  stack(u, k, d, t) {
    night(t, '#2a1f4f', '#6741d9');
    clock(780, 330, 0.75, '2:55');
    const words = ['LATE?', 'TIRED!', 'WHAT IF...?', 'MISTAKES!', 'NO SLEEP!'], cols = ['#ff8787', '#ffa94d', '#ffd43b', '#74c0fc', '#da77f2'];
    for (let i = 0; i < words.length; i++) {
      const a = clamp(k * 6 - i * 0.9); if (a <= 0) continue;
      const yy = lerp(-200, 1040 - i * 140, easeOut(a)), wob = Math.sin(t * 3 + i) * (0.03 + i * 0.012);
      save(() => { ctx.translate(330 + Math.sin(i * 2) * 20, yy); ctx.rotate(wob); rrect(-200, -60, 400, 120, 20); path(cols[i], INK, 9); text(words[i], 0, 4, 54, INK, 'Fredoka', null); });
    }
    bean('kid', 780, 1795, 1.15, { t, eyes: 'wide', mouth: 'frown', worry: true, look: -1, la: 40, ra: 120 });
  },
  countdown(u, k, d, t) {
    sky('#7a1f2b', '#2b2d42'); sunburst(540, 620, t, 'rgba(255,107,107,0.25)', 'rgba(255,107,107,0.05)');
    const r = 300 + Math.sin(t * 10) * 6 * k;
    ring(540, 620, r, 1 - k * 0.8, '#ff6b6b');
    const secs = Math.max(0, 9 - Math.floor(k * 9));
    text('0' + secs + ':00', 540, 650, 150, '#fff', 'Montserrat', INK, 12);
    badge('TICK', 200, 300 + Math.sin(t * 8) * 10, '#ffd43b', 80, -0.2);
    badge('TOCK', 880, 330 + Math.cos(t * 8) * 10, '#ffd43b', 80, 0.2);
    bean('kid', 540, 1795, 1.2, { t, eyes: 'wide', mouth: 'o', worry: true, la: 160, ra: 160, bounce: 2.5 });
  },
  study(u, k, d, t) {
    sky('#e7f5ff', '#d0ebff');
    const a = backOut(clamp(k * 3));
    save(() => { ctx.translate(540, 260); ctx.scale(a, a); sign('OXFORD STUDY', 0, 0, { size: 70, fill: '#fff', color: '#1c7ed6' }); });
    // left: clock watcher
    rrect(70, 430, 440, 560, 30); path('#ffe3e3', INK, 9);
    clock(290, 540, 0.45, '1:12');
    for (let i = 0; i < 3; i++) { const p = (t * 0.7 + i / 3) % 1; save(() => { ctx.globalAlpha = 1 - p; text('?', 160 + i * 110, 880 - p * 200, 80, '#e03131', 'Fredoka', INK, 6); }); }
    bean('kid', 290, 1795, 1.0, { t, eyes: 'wide', mouth: 'frown', worry: true, look: 1 });
    // right: no clock
    rrect(570, 430, 440, 560, 30); path('#d3f9d8', INK, 9);
    if (k > 0.4) { zz(780, 900, t); }
    bean('cap', 790, 1795, 1.0, { t, eyes: k > 0.4 ? 'happy' : 'normal', mouth: 'smile', look: -1, bounce: 0.4 });
    if (k > 0.3) { badge('MORE WORRY', 290, 1030, '#ff6b6b', 60, -0.05); }
  },
  turn(u, k, d, t) {
    sky('#fff0f6', '#ffdeeb'); sunburst(540, 600, t, '#ffe3ec', '#fcc2d7');
    const f = ss(0.15, 0.6, k), sx = Math.cos(f * Math.PI);
    clock(540, 620, 1.3, '3:05', { sx: Math.abs(sx) < 0.02 ? 0.02 : Math.abs(sx), back: f > 0.5 });
    rrect(60, 820, 960, 40, 10); path('#d9a066', INK, 9);
    if (f > 0.5) { badge('FACE THE WALL', 540, 330, '#40c057', 74, -0.04); sparkle(210, 520, 40, t); sparkle(880, 520, 40, t + 1); }
    bean('kid', 540, 1795, 1.2, { t, eyes: f > 0.5 ? 'happy' : 'normal', mouth: f > 0.5 ? 'grin' : 'flat', la: 120, ra: 120 });
  },
  getup(u, k, d, t) {
    room('#3b3563', '#6f5b3e', 1560);
    // lamp glow
    save(() => { const g = ctx.createRadialGradient(830, 640, 20, 830, 640, 520); g.addColorStop(0, 'rgba(255,212,59,0.55)'); g.addColorStop(1, 'rgba(255,212,59,0)'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H); });
    line(830, 700, 830, 1560, INK, 14); ctx.beginPath(); ctx.moveTo(740, 700); ctx.lineTo(920, 700); ctx.lineTo(870, 560); ctx.lineTo(790, 560); ctx.closePath(); path('#ffd43b', INK, 9);
    // armchair
    rrect(120, 1380, 420, 200, 40); path('#e599f7', INK, 9);
    const x = lerp(-150, 420, easeOut(clamp(k * 1.6)));
    bean('kid', x, 1795, 1.15, { t, eyes: 'normal', mouth: 'smile', la: 70, ra: 70, look: 1 });
    // book in hands
    save(() => { ctx.translate(x, 1520); ctx.rotate(Math.sin(t * 2) * 0.05); rrect(-90, -60, 180, 120, 10); path('#4dabf7', INK, 8); line(0, -60, 0, 60, INK, 6); });
    if (k > 0.4) sign('LIGHTS LOW', 300, 380, { size: 64, fill: '#fff9db', rot: -0.05 });
    if (k > 0.7) sign('SOMETHING CALM', 600, 980, { size: 56, fill: '#e6fcf5', rot: 0.04 });
  },
  sleepy(u, k, d, t) {
    night(t, '#1f2a5c', '#3b5bdb'); winMoon(850, 380, t);
    bedFrame(640, 1720, 1.0);
    const x = lerp(160, 470, easeOut(k));
    bean('kid', x, 1795, 1.15, { t, eyes: 'happy', mouth: Math.sin(t * 3) > 0.3 ? 'o' : 'smile', la: 150, ra: 20, tilt: Math.sin(t * 2) * 0.05 });
    zz(x + 80, 1200 - 300, t);
    if (k > 0.3) badge('SLEEPY? NOW GO.', 480, 620, '#ffd43b', 70, -0.05);
  },
  end(u, k, d, t) {
    night(t, '#1b1f4b', '#364fc7');
    clock(780, 560, 0.9, '', { back: true });
    const peek = ss(0.3, 0.7, k);
    if (peek > 0) badge('?', 780, 350 - peek * 60, '#ffd43b', 140, 0.1);
    inBed(t, { eyes: k > 0.5 ? 'normal' : 'happy', mouth: 'smile', look: 1, la: 20, ra: 20 });
    zz(500, 1150, t);
  },
});
