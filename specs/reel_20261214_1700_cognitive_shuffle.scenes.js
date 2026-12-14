// 17:00 stress-rumination: why worries start at bedtime + cognitive shuffling
const night = (a, b) => { sky(a, b); for (let i = 0; i < 26; i++) { const r = rnd(i * 7 + 3); sparkle(60 + r * 960, 120 + rnd(i * 13 + 1) * 900, 10 + 6 * Math.sin(T_ + i), T_ + i); } };
let T_ = 0;
function bedroom(t, lamp) {
  ctx.fillStyle = '#3b3a6b'; ctx.fillRect(-100, -100, W + 200, H + 200);
  // window with moon
  rrect(640, 260, 300, 360, 30); path('#232250', INK, 10);
  circle(800, 380, 60); path('#fff3bf', INK, 6); circle(825, 365, 52); path('#232250', null);
  rrect(-100, 1420, W + 200, 700, 0); path('#2b2a52', INK, 8);
  if (lamp) { circle(170, 560, 220); path('rgba(255,224,102,0.18)', null); }
}
function bed(x, y, s) {
  save(() => { ctx.translate(x, y); ctx.scale(s, s);
    rrect(-420, -60, 840, 200, 30); path('#8e7cc3', INK, 10);
    rrect(-440, -260, 60, 400, 20); path('#6c5ba8', INK, 10);
    rrect(-370, -120, 220, 90, 40); path('#ffffff', INK, 8);
    rrect(-170, -90, 590, 120, 40); path('#b197fc', INK, 8);
  });
}
function sleeper(x, y, s, t, eyes, mouth, worry) {
  save(() => { ctx.translate(x, y); ctx.scale(s, s);
    circle(0, 0, 70); path('#ff9f43', INK, 9);
    if (eyes === 'closed') { line(-35, -5, -12, -5, INK, 7); line(12, -5, 35, -5, INK, 7); }
    else { circle(-24, -8, 13); path('#fff', INK, 5); circle(24, -8, 13); path('#fff', INK, 5); circle(-24 + Math.sin(t * 3) * 4, -8, 6); path(INK, null); circle(24 + Math.sin(t * 3) * 4, -8, 6); path(INK, null); }
    if (worry) { line(-40, -38, -12, -30, INK, 6); line(40, -38, 12, -30, INK, 6); }
    if (mouth === 'o') { ell(0, 32, 11, 14); path(INK, null); } else if (mouth === 'flat') line(-16, 32, 16, 32, INK, 6);
    else { ctx.beginPath(); ctx.arc(0, 22, 16, 0.2, Math.PI - 0.2); path(null, INK, 6); }
  });
}
function cloudWord(str, x, y, s, col) { save(() => { ctx.translate(x, y); ctx.scale(s, s); cloud(0, 0, 1.0); text(str, 0, 8, 46, col || '#5f3dc4', 'Fredoka', null); }); }
Object.assign(SCENES, {
  hook(u, k, d, t) {
    T_ = t; bedroom(t, false);
    bed(560, 1520, 1.0);
    sleeper(250, 1380, 1.0, t, 'wide', k > 0.5 ? 'o' : 'flat', k > 0.5);
    const words = ['EMAIL?', 'MONEY?', 'WHAT IF?'];
    for (let i = 0; i < 3; i++) { const a = ss(0.3 + i * 0.15, 0.5 + i * 0.15, k); if (a <= 0) continue;
      save(() => { ctx.globalAlpha = a; cloudWord(words[i], 260 + i * 270, 820 - i * 140 + Math.sin(t * 2 + i) * 20, backOut(a) * 1.1, '#c92a2a'); }); }
    if (k > 0.55) badge('?!', 200, 1120 - 140, '#ffe066', 110, -0.15);
  },
  busy(u, k, d, t) {
    const dark = ss(0.65, 0.85, k);
    sky('#ffd8a8', '#fff4e6');
    const items = ['PING!', 'TO-DO', 'CALL', 'NEWS'];
    for (let i = 0; i < 4; i++) { const r = 1 - dark; save(() => { ctx.globalAlpha = r; badge(items[i], 220 + (i % 2) * 640, 380 + Math.floor(i / 2) * 400 + Math.sin(t * 6 + i) * 25, ['#74c0fc', '#ff8787', '#69db7c', '#ffd43b'][i], 90, Math.sin(t * 4 + i) * 0.1); }); }
    bean('kid', 540, 1795, 1.25, { t, eyes: dark > 0.5 ? 'wide' : 'normal', mouth: dark > 0.5 ? 'o' : 'grin', la: 120 + Math.sin(t * 8) * 30, ra: 120 - Math.sin(t * 8) * 30, bounce: 2 });
    // switch + darkness
    rrect(900, 900, 110, 170, 20); path('#f1f3f5', INK, 8); rrect(930, dark > 0.3 ? 990 : 925, 50, 55, 10); path('#868e96', INK, 6);
    ctx.fillStyle = `rgba(20,18,50,${dark * 0.85})`; ctx.fillRect(-100, -100, W + 200, H + 200);
    if (dark > 0.5) text('CLICK', 955, 840, 60, '#ffe066', 'Fredoka', INK, 8);
  },
  stage(u, k, d, t) {
    ctx.fillStyle = '#1c1b3a'; ctx.fillRect(-100, -100, W + 200, H + 200);
    // curtains
    for (const s of [-1, 1]) { const off = lerp(0, 300, easeOut(k * 1.5)); rrect(s < 0 ? -100 - off : W - 330 + off, 150, 430, 1250, 30); path('#c92a2a', INK, 10); }
    // spotlight cone
    ctx.beginPath(); ctx.moveTo(500, 100); ctx.lineTo(580, 100); ctx.lineTo(820, 1100); ctx.lineTo(260, 1100); ctx.closePath(); path('rgba(255,243,191,0.35)', null);
    ell(540, 1080, 280, 50); path('rgba(255,243,191,0.5)', null);
    const p = backOut(ss(0.15, 0.5, k));
    save(() => { ctx.translate(540, 760); ctx.scale(p, p); cloud(0, 0, 1.5); text('WORRY', 0, 10, 80, '#5f3dc4', 'Fredoka', null); circle(-60, -30, 10); path(INK, null); circle(60, -30, 10); path(INK, null); });
    rrect(-100, 1100, W + 200, 40, 0); path('#8b5a2b', INK, 8);
    bean('cap', 540, 1795, 1.15, { t, eyes: 'wide', mouth: 'flat', la: 20, ra: 20, worry: true });
  },
  alarm(u, k, d, t) {
    sunburst(540, 700, t * 3, '#ffc9c9', '#ffe3e3', 18);
    const sh = Math.sin(u * 50) * 12 * ss(0.5, 0.7, k);
    save(() => { ctx.translate(540 + sh, 640);
      circle(0, 0, 230); path('#ff6b6b', INK, 12); circle(0, 0, 180); path('#fff', INK, 8);
      line(0, 0, 0, -130, INK, 14); line(0, 0, Math.cos(t * 4) * 100, Math.sin(t * 4) * 100, INK, 10);
      circle(-170, -200, 60); path('#ffd43b', INK, 10); circle(170, -200, 60); path('#ffd43b', INK, 10); });
    if (k > 0.55) badge('SOLVE IT NOW!', 540, 1000, '#ffe066', 80, -0.05);
    bean('pip', 820, 1795, 1.15, { t, eyes: 'wide', mouth: 'o', la: 160, ra: 160, worry: true, flip: true, bounce: 3 });
  },
  loop(u, k, d, t) {
    sky('#d0bfff', '#e5dbff');
    save(() => { ctx.translate(540, 680); ctx.rotate(t * 2.2);
      ctx.beginPath(); ctx.arc(0, 0, 280, 0.3, Math.PI * 2 - 0.3); path(null, '#7048e8', 34);
      ctx.beginPath(); ctx.moveTo(280 * Math.cos(-0.3) - 40, 280 * Math.sin(-0.3) - 30); ctx.lineTo(280 * Math.cos(-0.3) + 50, 280 * Math.sin(-0.3) - 40); ctx.lineTo(280 * Math.cos(-0.3) + 10, 280 * Math.sin(-0.3) + 50); ctx.closePath(); path('#7048e8', INK, 6);
      cloudWord('WHAT IF?', 0, -280, 0.8, '#c92a2a'); });
    text(String(Math.floor(lerp(1, 99, k))) + 'x', 540, 700, 120, '#5f3dc4', 'Fredoka', '#fff', 10);
    bed(540, 1600, 0.8); sleeper(320, 1500, 0.9, t, 'wide', 'flat', true);
  },
  drift(u, k, d, t) {
    T_ = t; night('#364fc7', '#748ffc');
    const pics = ['#ffd43b', '#ff8787', '#69db7c', '#4dabf7', '#f783ac'];
    for (let i = 0; i < 5; i++) { const x = ((i * 260 + u * 70) % 1300) - 100, y = 380 + (i % 3) * 230 + Math.sin(t + i) * 30;
      save(() => { ctx.translate(x, y); ctx.rotate(Math.sin(t + i) * 0.2); rrect(-90, -90, 180, 180, 30); path('#fff', INK, 8); circle(0, 0, 50); path(pics[i], INK, 6); }); }
    bed(540, 1600, 0.8); sleeper(320, 1500, 0.9, t, 'closed', 'smile', false);
    text('z', 450 + Math.sin(t * 2) * 20, 1300 - (u * 60) % 120, 70, '#fff', 'Fredoka', INK, 6);
  },
  trick(u, k, d, t) {
    sunburst(540, 650, t, '#c3fae8', '#e6fcf5', 16);
    // shuffling cards
    for (let i = 0; i < 5; i++) { const a = Math.sin(t * 3 + i * 1.3) * 0.5 * (1 - ss(0.6, 0.9, k)) + (i - 2) * 0.12;
      save(() => { ctx.translate(540, 760); ctx.rotate(a); rrect(-110, -330, 220, 330, 24); path(['#ffd43b', '#ff8787', '#69db7c', '#74c0fc', '#da77f2'][i], INK, 8); }); }
    const p = backOut(ss(0.55, 0.85, k));
    if (p > 0) save(() => { ctx.translate(540, 300); ctx.scale(p, p); rrect(-380, -80, 760, 160, 40); path('#fff', INK, 10); text('COGNITIVE SHUFFLE', 0, 10, 62, '#0ca678', 'Fredoka', null); });
    bean('pip', 250, 1795, 1.2, { t, eyes: 'happy', mouth: 'grin', ra: 150, la: 30, prop: 'pointer' });
    bean('kid', 820, 1795, 1.05, { t, eyes: 'wide', mouth: 'o', la: 160, ra: 160, look: -1 });
  },
  letterb(u, k, d, t) {
    sky('#fff3bf', '#ffe8cc');
    text('BED', 540, 300, 150, '#adb5bd', 'Fredoka', INK, 8);
    text('B', 445, 300, 150, '#f59f00', 'Fredoka', INK, 8);
    // banana
    const a1 = backOut(ss(0.35, 0.5, k)), a2 = backOut(ss(0.5, 0.65, k)), a3 = backOut(ss(0.7, 0.85, k));
    if (a1 > 0) save(() => { ctx.translate(230, 700); ctx.scale(a1, a1); ctx.rotate(Math.sin(t * 2) * 0.15); ctx.beginPath(); ctx.arc(0, -80, 140, 0.5, 2.6); ctx.arc(0, -120, 120, 2.5, 0.6, true); ctx.closePath(); path('#ffe066', INK, 8); });
    if (a2 > 0) save(() => { ctx.translate(540, 760 + Math.sin(t * 2) * 15); ctx.scale(a2, a2); ctx.beginPath(); ctx.moveTo(-130, 0); ctx.lineTo(130, 0); ctx.lineTo(90, 70); ctx.lineTo(-90, 70); ctx.closePath(); path('#e8590c', INK, 8); line(0, 0, 0, -160, INK, 8); ctx.beginPath(); ctx.moveTo(8, -150); ctx.lineTo(100, -20); ctx.lineTo(8, -20); ctx.closePath(); path('#fff', INK, 6); });
    if (a3 > 0) save(() => { ctx.translate(850, 650 + Math.sin(t * 2.5) * 25); ctx.scale(a3, a3); line(0, 100, 10, 260, INK, 4); ell(0, 0, 90, 110); path('#f783ac', INK, 8); });
    bean('kid', 540, 1795, 1.15, { t, eyes: 'happy', mouth: 'smile', talk: true, la: 40, ra: 140 });
  },
  lettere(u, k, d, t) {
    sky('#d3f9d8', '#ebfbee');
    text('BED', 540, 300, 150, '#adb5bd', 'Fredoka', INK, 8);
    text('E', 540, 300, 150, '#2f9e44', 'Fredoka', INK, 8);
    const a1 = backOut(ss(0.05, 0.25, k)), a2 = backOut(ss(0.25, 0.45, k));
    if (a1 > 0) save(() => { ctx.translate(280, 720); ctx.scale(a1, a1); ell(0, 0, 100, 130); path('#fff', INK, 8); circle(0, 20, 48); path('#ffd43b', null); });
    if (a2 > 0) save(() => { ctx.translate(760, 740 + Math.sin(t * 2) * 10); ctx.scale(a2, a2); ell(0, 0, 170, 120); path('#adb5bd', INK, 8); circle(-150, -40, 80); path('#adb5bd', INK, 8);
      ctx.beginPath(); ctx.moveTo(-210, -10); ctx.quadraticCurveTo(-260 + Math.sin(t * 3) * 20, 120, -200, 170); path(null, INK, 26); ctx.beginPath(); ctx.moveTo(-210, -10); ctx.quadraticCurveTo(-260 + Math.sin(t * 3) * 20, 120, -200, 170); path(null, '#adb5bd', 14);
      circle(-170, -60, 10); path(INK, null); for (const x of [-90, 90]) { rrect(x - 25, 80, 50, 80, 10); path('#adb5bd', INK, 8); } });
    if (k > 0.6) { line(380, 980, 700, 980, '#c92a2a', 0); badge('NO STORY', 540, 1010, '#ffffff', 70, 0.04); }
    bean('cap', 540, 1795, 1.15, { t, eyes: 'normal', mouth: 'smile', la: 20, ra: 20, tilt: Math.sin(t * 1.5) * 0.05 });
  },
  sleepy(u, k, d, t) {
    T_ = t; night('#3b5bdb', '#91a7ff');
    circle(860, 300, 90); path('#fff3bf', INK, 8);
    bed(540, 1600, 0.85);
    sleeper(310, 1490, 0.95, t, k > 0.3 ? 'closed' : 'normal', 'smile', false);
    for (let i = 0; i < 3; i++) { const z = (u * 0.6 + i / 3) % 1; save(() => { ctx.globalAlpha = 1 - z; text('Z', 420 + z * 220, 1300 - z * 400, 60 + z * 60, '#fff', 'Fredoka', INK, 6); }); }
    if (k > 0.5) { const p = backOut(ss(0.5, 0.7, k)); save(() => { ctx.translate(540, 600); ctx.scale(p, p); rrect(-300, -80, 600, 160, 40); path('#fff', INK, 10); text('SLEEP: EASIER', 0, 10, 60, '#4263eb', 'Fredoka', null); }); }
  },
  end(u, k, d, t) {
    bedroom(t, true);
    // lamp
    rrect(130, 560, 80, 200, 10); path('#ced4da', INK, 6); ctx.beginPath(); ctx.moveTo(90, 560); ctx.lineTo(250, 560); ctx.lineTo(210, 440); ctx.lineTo(130, 440); ctx.closePath(); path('#ffe066', INK, 8);
    bed(560, 1520, 1.0);
    sleeper(250, 1380, 1.0, t, k > 0.6 ? 'closed' : 'normal', 'smile', false);
    const p = backOut(ss(0.2, 0.5, k)); save(() => { ctx.translate(620, 860); ctx.scale(p, p); cloudWord('B... E... D...', 0, 0, 1.3, '#5f3dc4'); });
  },
});
