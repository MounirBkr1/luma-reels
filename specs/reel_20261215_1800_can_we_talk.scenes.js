// "Can we talk later?" - why uncertainty stresses us more than bad news (stress-work, why-explainer)
function phoneCard(x, y, s, msg, o = {}) {
  save(() => {
    ctx.translate(x, y); ctx.rotate(o.rot || 0); ctx.scale(s, s);
    rrect(-190, -330, 380, 660, 54); path('#343a40', INK, 12);
    rrect(-160, -290, 320, 580, 30); path(o.screen || '#e7f5ff', null);
    rrect(-60, -312, 120, 18, 9); ctx.fillStyle = '#868e96'; ctx.fill();
    if (msg) {
      const pop = backOut(clamp(o.pop ?? 1));
      save(() => { ctx.translate(0, -90); ctx.scale(pop, pop);
        rrect(-140, -80, 280, 160, 30); path('#ffffff', INK, 6);
        text('BOSS', -70, -48, 30, '#ff6b6b', 'Fredoka', null);
        msg.split('\n').forEach((l, i) => text(l, 0, -2 + i * 46, 40, INK, 'Fredoka', null)); });
    }
  });
}
function brain(x, y, s, o = {}) {
  save(() => {
    ctx.translate(x, y); ctx.scale(s, s); ctx.rotate(o.rot || 0);
    ell(-60, 0, 120, 100); path('#ffa8c5', INK, 10);
    ell(60, 0, 120, 100); path('#ffa8c5', INK, 10);
    ell(0, -40, 110, 80); path('#ffa8c5', null);
    line(-90, -20, -40, 20, '#e64980', 7); line(40, -30, 90, 20, '#e64980', 7); line(-10, -60, 10, 40, '#e64980', 7);
    const ey = o.sleepy ? 'sleep' : 'open';
    if (ey === 'open') { circle(-40, 10, 16); path(INK, null); circle(40, 10, 16); path(INK, null); }
    else { line(-56, 14, -24, 14, INK, 7); line(24, 14, 56, 14, INK, 7); }
  });
}
function bell(x, y, s, swing) {
  save(() => {
    ctx.translate(x, y); ctx.rotate(swing); ctx.scale(s, s);
    ctx.beginPath(); ctx.moveTo(-70, 60); ctx.quadraticCurveTo(-70, -80, 0, -80); ctx.quadraticCurveTo(70, -80, 70, 60); ctx.lineTo(90, 80); ctx.lineTo(-90, 80); ctx.closePath(); path('#ffd43b', INK, 9);
    circle(0, 92, 18); path('#f59f00', INK, 7);
  });
}
Object.assign(SCENES, {
  hook(u, k, d, t) {
    sky('#d0ebff', '#fff0f6');
    const buzz = k < 0.4 ? Math.sin(u * 70) * 10 : 0;
    phoneCard(W / 2 + buzz, 560, 1.05, 'Can we talk\nlater?', { pop: k * 4, rot: -0.05 });
    if (k > 0.55) { const dy = easeOut(ss(0.55, 1, k)) * 120; arrow(860, 300 + dy, 860, 480 + dy, '#ff6b6b'); badge('GULP', 870, 230, '#ffe066', 70, 0.15); }
    bean('pip', 330, 1795, 1.2, { t, eyes: 'wide', mouth: k > 0.5 ? 'o' : 'flat', worry: k > 0.5, la: 30, ra: 120, look: 1, tilt: -0.04 });
  },
  msg(u, k, d, t) {
    room('#fff3bf', '#e9c46a', 1460);
    // clock
    const hr = lerp(10, 16, ss(0.15, 0.85, k));
    save(() => { ctx.translate(320, 520); circle(0, 0, 190); path('#ffffff', INK, 12);
      for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6; line(Math.sin(a) * 150, -Math.cos(a) * 150, Math.sin(a) * 170, -Math.cos(a) * 170, INK, 8); }
      const ah = (hr % 12) / 12 * Math.PI * 2, am = hr * Math.PI * 2;
      line(0, 0, Math.sin(ah) * 90, -Math.cos(ah) * 90, INK, 16); line(0, 0, Math.sin(am) * 140, -Math.cos(am) * 140, '#ff6b6b', 10); circle(0, 0, 14); path(INK, null); });
    const p = backOut(ss(0.5, 0.75, k));
    save(() => { ctx.translate(780, 520); ctx.scale(p, p); ctx.rotate(0.06); rrect(-180, -170, 360, 340, 30); path('#ffffff', INK, 10); rrect(-180, -170, 360, 100, [30, 30, 0, 0]); path('#ff6b6b', INK, 10); text('MEETING', 0, -118, 50, '#fff', 'Fredoka', null); text('4 PM', 0, 50, 120, INK, 'Fredoka', null); });
    rrect(120, 1300, 840, 40, 10); path('#a0522d', INK, 8);
    bean('pip', 540, 1795, 1.15, { t, eyes: 'normal', mouth: 'flat', look: k < 0.5 ? -1 : 1, la: 20, ra: 20, worry: true });
  },
  imagine(u, k, d, t) {
    sky('#e5dbff', '#f8f0fc');
    const a = backOut(ss(0.25, 0.45, k)), b = backOut(ss(0.7, 0.9, k));
    if (a > 0) save(() => { ctx.translate(320, 420); ctx.scale(a, a); bubble('FIRED?!', 0, 0, 110, 280, { size: 80, think: true }); });
    if (b > 0) save(() => { ctx.translate(740, 640); ctx.scale(b, b); bubble('FIRED\nAGAIN?!', 0, 0, -160, 220, { size: 70, think: true, fill: '#ffe3e3' }); });
    for (let i = 0; i < 3; i++) { circle(470 + i * 40, 900 - i * 60 + Math.sin(t * 4 + i) * 6, 16 + i * 6); path('#fff', INK, 6); }
    bean('pip', 460, 1795, 1.25, { t, eyes: 'wide', mouth: 'frown', worry: true, la: 160, ra: 160, bounce: 2 });
  },
  twist(u, k, d, t) {
    sunburst(W / 2, 600, t, '#c3fae8', '#96f2d7');
    const p = backOut(ss(0, 0.3, k));
    save(() => { ctx.translate(W / 2, 330); ctx.scale(p, p); badge('TWIST!', 0, 0, '#ffe066', 150, -0.08); });
    const q = backOut(ss(0.4, 0.7, k));
    save(() => { ctx.translate(W / 2, 700); ctx.scale(q, q); sign('BAD NEWS', 0, 0, { size: 90, fill: '#ffc9c9' }); });
    if (k > 0.7) { line(W / 2 - 280, 620, W / 2 + 280, 780, '#ff6b6b', 20); text('NOT #1', W / 2, 900, 70, '#ff6b6b', 'Fredoka', INK, 10); }
    bean('kid', 300, 1795, 1.1, { t, eyes: 'wide', mouth: 'o', la: 140, ra: 30, look: 1 });
    bean('pip', 780, 1795, 1.2, { t, eyes: 'normal', brow: -1, mouth: 'smile', talk: true, ra: 160, prop: 'pointer', flip: true });
  },
  rocks(u, k, d, t) {
    sky('#ffe8cc', '#fff4e6'); ground(1050, '#c0eb75');
    sign('LONDON STUDY', W / 2, 280, { size: 64, fill: '#d0ebff', rot: -0.03 });
    const xs = [220, 540, 860];
    xs.forEach((x, i) => {
      const lift = i === 1 ? easeOut(ss(0.55, 0.8, k)) * 130 : Math.abs(Math.sin(t * 3 + i)) * 8;
      if (i === 1 && k > 0.7) save(() => { ctx.translate(x, 960); const s = 1 + 0.15 * Math.sin(t * 30); ctx.scale(s, s); ctx.beginPath(); ctx.moveTo(-20, -120); ctx.lineTo(30, -50); ctx.lineTo(0, -50); ctx.lineTo(30, 20); ctx.lineTo(-30, -60); ctx.lineTo(0, -60); ctx.closePath(); path('#ffe066', INK, 7); });
      save(() => { ctx.translate(x, 1000 - lift); ell(0, 0, 130, 80); path('#adb5bd', INK, 10); text('?', 0, 8, 80, '#fff', 'Fredoka', INK, 8); });
    });
    bean('kid', 540, 1795, 1.1, { t, eyes: k > 0.75 ? 'wide' : 'normal', mouth: k > 0.75 ? 'o' : 'smile', la: 120, ra: 120, hop: k > 0.75 });
  },
  meter(u, k, d, t) {
    sky('#fff0f6', '#ffdeeb');
    const labels = ['NO\nSHOCK', '50/50', 'SURE\nSHOCK'], hs = [140, 520, 260], cols = ['#69db7c', '#ff6b6b', '#ffa94d'];
    line(140, 1000, 940, 1000, INK, 10);
    labels.forEach((l, i) => {
      const x = 260 + i * 280, h = hs[i] * easeOut(ss(0.1 + i * 0.15, 0.5 + i * 0.15, k)) + (i === 1 ? Math.sin(t * 8) * 6 : 0);
      rrect(x - 90, 1000 - h, 180, h, [20, 20, 0, 0]); path(cols[i], INK, 9);
    });
    labels.forEach((l, i) => { const x = 260 + i * 280; const ls = l.split('\n'); ls.forEach((s, j) => text(s, x, 300 + j * 52, 46, INK, 'Fredoka', null)); });
    text('STRESS', W / 2, 200, 80, '#ff6b6b', 'Fredoka', INK, 10);
    if (k > 0.6) badge('MOST!', 540, 400, '#ffe066', 70, -0.1);
    bean('pip', 820, 1795, 1.1, { t, eyes: 'wide', mouth: 'o', ra: 170, prop: 'pointer', flip: true });
    bean('kid', 260, 1795, 1.0, { t, eyes: 'normal', mouth: 'smile', la: 30, ra: 30 });
  },
  alarm(u, k, d, t) {
    sky('#ffc9c9', '#fff5f5');
    const sh = Math.sin(t * 40) * 6;
    brain(W / 2 + sh, 640, 1.6, { rot: Math.sin(t * 20) * 0.03 });
    bell(W / 2, 330, 1.0, Math.sin(t * 25) * 0.35);
    for (let i = 0; i < 3; i++) { const r = 160 + ((u * 300 + i * 80) % 240); ctx.globalAlpha = 1 - (r - 160) / 240; ctx.beginPath(); ctx.arc(W / 2, 330, r, -2.6, -0.5); path(null, '#ff6b6b', 10); ctx.globalAlpha = 1; }
    if (k > 0.5) badge('RING RING', W / 2, 960, '#ffe066', 74, 0.06);
    bean('pip', 300, 1795, 1.15, { t, eyes: 'wide', mouth: 'frown', la: 165, ra: 165, worry: true });
    bean('cap', 800, 1795, 1.05, { t, eyes: 'wide', mouth: 'o', la: 20, ra: 140, flip: true });
  },
  loading(u, k, d, t) {
    sky('#e7f5ff', '#d0ebff');
    rrect(140, 300, 800, 600, 40); path('#ffffff', INK, 12); rrect(140, 300, 800, 90, [40, 40, 0, 0]); path('#74c0fc', INK, 12);
    for (let i = 0; i < 3; i++) { circle(200 + i * 50, 345, 14); path(['#ff6b6b', '#ffd43b', '#69db7c'][i], INK, 4); }
    save(() => { ctx.translate(540, 590); ctx.rotate(t * 6); for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4; circle(Math.cos(a) * 90, Math.sin(a) * 90, 18); path(`rgba(77,171,247,${0.2 + i / 10})`, null); } });
    const pr = 0.9 + 0.08 * (1 - Math.exp(-u)); rrect(240, 760, 600, 50, 25); path('#e9ecef', INK, 8); rrect(240, 760, 600 * pr, 50, 25); path('#4dabf7', null);
    text(Math.floor(pr * 100) + '%', 540, 860, 50, INK, 'Fredoka', null);
    bean('pip', 540, 1795, 1.2, { t, eyes: 'normal', mouth: 'flat', la: 20, ra: 20, tilt: Math.sin(t * 2) * 0.05 });
  },
  nameit(u, k, d, t) {
    sky('#d3f9d8', '#f4fce3');
    const p = backOut(ss(0.0, 0.3, k));
    save(() => { ctx.translate(W / 2, 300); ctx.scale(p, p); sign('NAME IT', 0, 0, { size: 100, fill: '#ffe066', rot: -0.04 }); });
    const q = backOut(ss(0.45, 0.7, k));
    save(() => { ctx.translate(560, 680); ctx.scale(q, q); bubble("I'm anxious\nabout this meeting.", 0, 0, -120, 260, { size: 58 }); });
    if (k > 0.8) heart(860, 960 + Math.sin(t * 5) * 10, 1.1);
    bean('pip', 400, 1795, 1.22, { t, eyes: 'normal', mouth: 'smile', talk: k > 0.45, la: 120, ra: 20 });
  },
  calm(u, k, d, t) {
    sky('#c5f6fa', '#f3f0ff'); clouds(t, 30, 7, 4, 0.9);
    const calmK = ss(0.2, 0.8, k);
    brain(W / 2, 620, 1.5, { sleepy: calmK > 0.5, rot: Math.sin(t * 20) * 0.03 * (1 - calmK) });
    bell(W / 2, 330, 0.9, Math.sin(t * 25) * 0.35 * (1 - calmK));
    if (calmK > 0.5) { text('z', 790, 460 - (u * 40) % 60, 70, '#5c7cfa', 'Fredoka', INK, 6); text('z', 850, 380 - (u * 40) % 60, 50, '#5c7cfa', 'Fredoka', INK, 6); }
    for (let i = 0; i < 4; i++) sparkle(200 + i * 230, 960 + Math.sin(t * 2 + i) * 20, 30, t + i);
    bean('pip', 330, 1795, 1.15, { t, eyes: 'happy', mouth: 'grin', la: 30, ra: 30, bounce: 0.6 });
    bean('kid', 770, 1795, 1.0, { t, eyes: 'happy', mouth: 'smile', la: 150, ra: 150, flip: true });
  },
  end(u, k, d, t) {
    sky('#d0ebff', '#fff0f6');
    const buzz = Math.sin(u * 70) * 10 * ss(0.3, 0.5, k);
    phoneCard(W / 2 + buzz, 560, lerp(0.8, 1.05, easeOut(k)), k > 0.4 ? 'Can we...' : null, { pop: (k - 0.4) * 4, rot: 0.04 });
    if (k > 0.3) { badge('BZZ', 230, 330, '#ffe066', 70, -0.2); badge('BZZ', 860, 420, '#ffe066', 60, 0.2); }
    bean('pip', 760, 1795, 1.15, { t, eyes: 'wide', mouth: 'o', la: 120, ra: 20, flip: true });
  },
});
