// Why can't you tickle yourself? (Blakemore, Wolpert & Frith, UCL)
CAST.doc = { body: '#9775fa', belly: '#b197fc', hat: 'grad' };
function feather(x, y, s, rot) {
  save(() => { ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s);
    ctx.beginPath(); ctx.moveTo(0, 120); ctx.quadraticCurveTo(-70, 0, 0, -130); ctx.quadraticCurveTo(70, 0, 0, 120); path('#ffffff', INK, 7);
    for (let i = -3; i <= 3; i++) line(0, i * 30, (i % 2 ? -1 : 1) * 35, i * 30 - 20, '#ced4da', 4);
    line(0, 170, 0, -120, INK, 6); });
}
function wiggles(x, y, t, n = 3, c = INK) { for (let i = 0; i < n; i++) { const a = -1.2 + i * 1.2, r = 90 + 15 * Math.sin(t * 14 + i); save(() => { ctx.translate(x + Math.cos(a) * r, y + Math.sin(a) * r); ctx.rotate(a); ctx.beginPath(); ctx.moveTo(-18, 0); for (let j = 0; j < 4; j++) ctx.quadraticCurveTo(-9 + j * 12, (j % 2 ? 1 : -1) * 12, j * 12, 0); path(null, c, 6); }); } }
function hand(x, y, s, c = '#fff3e6') { save(() => { ctx.translate(x, y); ctx.scale(s, s); rrect(-70, -50, 140, 110, 40); path(c, INK, 7); for (let i = 0; i < 4; i++) { rrect(-62 + i * 34, -130, 28, 90, 14); path(c, INK, 6); } rrect(60, -20, 70, 30, 15); path(c, INK, 6); }); }
function brainShape(x, y, s, glow) {
  save(() => { ctx.translate(x, y); ctx.scale(s, s);
    ctx.beginPath(); ctx.moveTo(-230, 40); ctx.bezierCurveTo(-280, -120, -150, -230, 0, -220); ctx.bezierCurveTo(170, -230, 280, -120, 240, 20); ctx.bezierCurveTo(230, 90, 150, 110, 80, 100); ctx.lineTo(-180, 110); ctx.closePath(); path('#ffc9de', INK, 9);
    for (let i = 0; i < 5; i++) { ctx.beginPath(); ctx.arc(-160 + i * 80, -60 + (i % 2) * 50, 45, 0.2, 2.6); path(null, '#e64980', 6); }
    ell(150, 130, 95, 60); path(glow ? '#ffd43b' : '#f783ac', INK, 8);
    for (let i = 0; i < 4; i++) line(80 + i * 35, 95, 90 + i * 35, 170, INK, 4);
    line(60, 130, 40, 250, INK, 9); });
}
Object.assign(SCENES, {
  hook(u, k, d, t) {
    sunburst(W / 2, 700, t, '#ffe8a3', '#ffd66b');
    const z = 1 + 0.06 * Math.sin(t * 2);
    save(() => { ctx.translate(W / 2, 600); ctx.scale(z, z); feather(0, 0, 1.6, 0.4 + 0.35 * Math.sin(u * 9)); });
    if (k > 0.6) save(() => { const p = backOut((k - 0.6) * 4); ctx.translate(820, 330); ctx.scale(p, p); text('...?', 0, 0, 130, '#ffffff'); });
    bean('kid', 540, 1795, 1.3, { t, eyes: 'normal', mouth: k > 0.6 ? 'flat' : 'smile', la: 150 + 25 * Math.sin(u * 22), ra: 150 - 25 * Math.sin(u * 22), brow: k > 0.6 ? 1 : 0 });
  },
  other(u, k, d, t) {
    sky('#ffa8a8', '#ffe3e3');
    for (let i = 0; i < 6; i++) { const p = ss(i * 0.12, i * 0.12 + 0.2, k); if (p > 0) save(() => { ctx.translate(180 + (i % 3) * 360, 380 + Math.floor(i / 3) * 280 + 15 * Math.sin(t * 8 + i)); ctx.scale(p, p); ctx.rotate((i % 2 ? 1 : -1) * 0.2); text('HA!', 0, 0, 120, i % 2 ? '#ffe066' : '#ffffff'); }); }
    feather(700, 1480 + 30 * Math.sin(u * 14), 0.7, -0.8 + 0.3 * Math.sin(u * 14));
    bean('pip', 860, 1795, 1.15, { t, eyes: 'happy', mouth: 'grin', ra: 60, la: 100 + 20 * Math.sin(u * 14), flip: true });
    bean('kid', 380, 1795, 1.25, { t, eyes: 'happy', mouth: 'grin', la: 170, ra: 160, tilt: 0.12 * Math.sin(u * 16), hop: true });
    wiggles(380, 1550, t, 3);
  },
  lab(u, k, d, t) {
    room('#d0ebff', '#a5b4c8', 1450);
    rrect(140, 260, 800, 520, 30); path('#2b2d42', INK, 12);
    text('WHY?', W / 2, 470, 200, '#ffe066'); text('UCL LAB', W / 2, 660, 80, '#ffffff', 'Fredoka', null);
    for (let i = 0; i < 3; i++) { const bx = 200 + i * 60, by = 900; rrect(bx, by - 40 - i * 10, 40, 140 + i * 10, 12); path(['#63e6be', '#ffa94d', '#da77f2'][i], INK, 6); circle(bx + 20, by - 70 - i * 10 - ((u * 120 + i * 40) % 80), 10); path('rgba(255,255,255,0.8)', INK, 3); }
    bean('doc', 700, 1795, 1.25, { t, eyes: 'normal', mouth: 'o', talk: true, ra: 160, la: 20, prop: 'pointer', brow: 1, look: -1 });
    if (k > 0.7) sparkle(900, 280, 50, t);
  },
  robot(u, k, d, t) {
    sky('#c3fae8', '#e6fcf5');
    const p = backOut(k * 2.2);
    save(() => { ctx.translate(W / 2, 760); ctx.scale(p, p);
      rrect(-260, 120, 520, 160, 30); path('#868e96', INK, 10);
      for (let i = 0; i < 3; i++) { circle(-150 + i * 150, 200, 22); path(['#ff6b6b', '#ffd43b', '#51cf66'][i], INK, 6); }
      const a = Math.sin(t * 4) * 0.4;
      save(() => { ctx.translate(-120, 120); ctx.rotate(-0.6 + a); rrect(-25, -300, 50, 300, 25); path('#adb5bd', INK, 8); ctx.translate(0, -300); circle(0, 0, 40); path('#ffd43b', INK, 8); });
      save(() => { ctx.translate(140, 120); ctx.rotate(0.5 - a); rrect(-20, -260, 40, 260, 20); path('#adb5bd', INK, 8); ctx.translate(0, -260); circle(0, 0, 45); path('#ffec99', INK, 8); });
    });
    sign('TICKLE-BOT 3000', W / 2, 320, { size: 70, fill: '#fff', color: '#0ca678', rot: -0.04 });
    bean('pip', 300, 1795, 1.2, { t, eyes: 'happy', mouth: 'grin', ra: 140, la: 20, look: 1 });
    bean('kid', 800, 1795, 1.1, { t, eyes: 'wide', mouth: 'o', la: 30, ra: 30, look: -1, flip: true });
  },
  boring(u, k, d, t) {
    room('#e9ecef', '#ced4da', 1450);
    hand(W / 2 + 60, 700, 1.6);
    const sx = W / 2 - 60 + 120 * Math.sin(u * 4);
    rrect(sx - 18, 380, 36, 240, 18); path('#adb5bd', INK, 7); circle(sx, 620, 40); path('#ffec99', INK, 7);
    if (k > 0.65) save(() => { const p = backOut((k - 0.65) * 4); ctx.translate(W / 2, 330); ctx.scale(p, p); sign('meh.', 0, 0, { size: 90, fill: '#f1f3f5', color: '#868e96', rot: 0.05 }); });
    bean('kid', 330, 1795, 1.25, { t, eyes: k > 0.65 ? 'happy' : 'normal', mouth: 'flat', la: 120 + 20 * Math.sin(u * 4), ra: 20, bounce: 0.3, look: 1 });
  },
  delay(u, k, d, t) {
    sky('#ffd8a8', '#fff4e6');
    // stopwatch
    save(() => { ctx.translate(W / 2, 560); const p = backOut(k * 3); ctx.scale(p, p);
      circle(0, 0, 210); path('#ffffff', INK, 12); rrect(-30, -270, 60, 60, 12); path('#ff922b', INK, 8);
      ctx.beginPath(); ctx.moveTo(0, 0); ctx.arc(0, 0, 180, -Math.PI / 2, -Math.PI / 2 + Math.PI * 1.2 * ss(0, 0.7, k)); ctx.closePath(); path('rgba(255,146,43,0.55)', null);
      const a = -Math.PI / 2 + Math.PI * 1.2 * ss(0, 0.7, k); line(0, 0, Math.cos(a) * 160, Math.sin(a) * 160, INK, 12); circle(0, 0, 16); path(INK, null); });
    if (k > 0.72) { for (let i = 0; i < 4; i++) { const p = ss(0.72 + i * 0.05, 0.85 + i * 0.05, k); save(() => { ctx.translate(170 + i * 250, 930 + 20 * Math.sin(t * 9 + i)); ctx.scale(p, p); text('HA', 0, 0, 100, '#ffe066'); }); } }
    bean('kid', 540, 1795, 1.28, { t, eyes: k > 0.72 ? 'happy' : 'normal', mouth: k > 0.72 ? 'grin' : 'o', la: k > 0.72 ? 160 : 30, ra: k > 0.72 ? 160 : 30, tilt: k > 0.72 ? 0.1 * Math.sin(u * 18) : 0, hop: k > 0.72 });
    if (k > 0.72) wiggles(540, 1550, t, 3);
  },
  longer(u, k, d, t) {
    sky('#e5dbff', '#f8f0fc');
    // meter
    rrect(160, 380, 760, 110, 55); path('#fff', INK, 10);
    const f = ss(0.05, 0.9, k);
    save(() => { rrect(160, 380, 760, 110, 55); ctx.clip(); const g = ctx.createLinearGradient(160, 0, 920, 0); g.addColorStop(0, '#74c0fc'); g.addColorStop(1, '#ff6b6b'); ctx.fillStyle = g; ctx.fillRect(160, 380, 760 * f, 110); });
    rrect(160, 380, 760, 110, 55); path(null, INK, 10);
    text('DELAY', 300, 330, 70, '#7048e8'); text('TICKLE', 780, 590, 70, '#e8590c');
    const fs = 60 + 120 * f;
    text('HA'.repeat(1 + Math.floor(f * 3)), W / 2, 820, Math.min(fs, 150), '#ffe066');
    bean('kid', 540, 1795, 1.15 + 0.15 * f, { t, eyes: f > 0.4 ? 'happy' : 'normal', mouth: f > 0.3 ? 'grin' : 'smile', la: 40 + 130 * f, ra: 40 + 130 * f, tilt: 0.12 * f * Math.sin(u * 16) });
  },
  brain(u, k, d, t) {
    ctx.fillStyle = '#1c1f3a'; ctx.fillRect(-100, -100, W + 200, H + 200);
    for (let i = 0; i < 30; i++) { const r = rnd(i + 3); circle(r() * W, r() * 1100, 3 + r() * 3); path('rgba(255,255,255,0.5)', null); }
    const z = lerp(0.9, 1.1, easeOut(k));
    brainShape(W / 2 - 40, 620, 1.35 * z, k > 0.4);
    if (k > 0.4) { const p = backOut((k - 0.4) * 3); save(() => { ctx.translate(880, 1000); ctx.scale(p, p); sign('CEREBELLUM', -80, 0, { size: 56, fill: '#ffd43b', rot: -0.05 }); }); arrow(820, 960, 760, 880, '#ffd43b', 12); circle(W / 2 - 40 + 150 * 1.35 * z, 620 + 130 * 1.35 * z, 170 + 10 * Math.sin(t * 8)); path(null, '#ffd43b', 10); }
    bean('doc', 220, 1795, 1.1, { t, eyes: 'normal', mouth: 'smile', talk: true, ra: 150, prop: 'pointer', look: 1 });
  },
  spoiler(u, k, d, t) {
    room('#ffe3e3', '#c0eb75', 1500);
    // TV screen
    rrect(150, 300, 780, 520, 30); path('#343a40', INK, 12); rrect(190, 340, 700, 440, 16); path('#4dabf7', INK, 6);
    const p = backOut(ss(0.1, 0.4, k));
    save(() => { ctx.translate(W / 2, 560); ctx.scale(p, p); text('THE END', 0, 0, 130, '#ffffff'); });
    if (k > 0.5) { save(() => { ctx.translate(W / 2 + 150, 740); ctx.rotate(-0.15); const q = backOut((k - 0.5) * 3); ctx.scale(q, q); sign('SPOILER!', 0, 0, { size: 90, fill: '#ff6b6b', color: '#fff' }); }); }
    bean({ body: '#ffa94d', belly: '#ffc078', hat: 'none' }, 330, 1795, 1.0, { t, seed: 2, eyes: 'normal', mouth: 'flat', la: 20, ra: 20, brow: -0.5, look: 1 });
    brainShape(780, 1430, 0.55 + 0.03 * Math.sin(t * 6), true);
    bubble('KNEW IT', 790, 1000, 780, 1300, { size: 50, think: true });
  },
  payoff(u, k, d, t) {
    sunburst(W / 2, 700, t, '#b2f2bb', '#d3f9d8', 18);
    // mystery box
    const sh = Math.sin(u * 30) * 8 * (1 - ss(0.5, 0.6, k));
    save(() => { ctx.translate(W / 2 + sh, 640);
      const lid = ss(0.55, 0.75, k);
      rrect(-200, -100, 400, 300, 20); path('#ff922b', INK, 10); text('?', 0, 60, 180, '#ffffff');
      save(() => { ctx.translate(-220, -100); ctx.rotate(-1.1 * lid); rrect(0, -70, 440, 70, 16); path('#ffa94d', INK, 10); });
      if (lid > 0.3) feather(0, -160 - 120 * lid, 1.1 * lid, 0.3 * Math.sin(t * 8)); });
    if (k > 0.75) sparkle(260, 380, 60, t), sparkle(820, 420, 50, t + 1);
    bean('kid', 330, 1795, 1.2, { t, eyes: k > 0.6 ? 'happy' : 'wide', mouth: k > 0.6 ? 'grin' : 'o', la: 160, ra: 150, hop: k > 0.6 });
    bean('pip', 800, 1795, 1.15, { t, eyes: 'normal', mouth: 'smile', talk: true, ra: 120, flip: true });
  },
  end(u, k, d, t) {
    sunburst(W / 2, 700, t * 1.5, '#ffe8a3', '#ffd66b');
    feather(W / 2 + 40 * Math.sin(u * 5), 520, 1.3 * lerp(0.8, 1.1, easeOut(k)), 0.4 * Math.sin(u * 8));
    save(() => { const p = backOut(k * 2); ctx.translate(W / 2, 900); ctx.scale(p, p); sign('YOUR TURN', 0, 0, { size: 80, fill: '#fff', color: '#e8590c', rot: 0.04 }); });
    bean('kid', 540, 1795, 1.3, { t, eyes: 'normal', mouth: 'smile', la: 150 + 20 * Math.sin(u * 20), ra: 150 - 20 * Math.sin(u * 20), look: -0.5 });
  },
});
