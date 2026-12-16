// Doorway effect (psychology): Radvansky et al. 2011, University of Notre Dame (event boundaries).
// Look: winter-cozy (snowy cottage, warm windows, scarves, mugs). New cast: Pengo the penguin, Frosty the snowman scientist.
CAST.pengo = { body: PAL.dark, belly: PAL.light, hat: 'beanie', hatColor: PAL.a, shape: 'drop' };
CAST.frosty = { body: PAL.light, belly: PAL.bg2, hat: 'none', hair: PAL.b, shape: 'pear', glasses: true };

function bobOf(name, t) { return Math.sin(t * 6 + name.length) * 4; }
// falling snow over the whole frame
function snow(t, n, seed, a) {
  const r = rnd(seed || 7);
  save(() => { ctx.globalAlpha = a ?? 0.9; ctx.fillStyle = PAL.light;
    for (let i = 0; i < (n || 60); i++) { const x = (r() * W + Math.sin(t * 0.8 + i) * 30) % W, y = (r() * H + t * (60 + r() * 90)) % H; circle(x, y, 4 + r() * 7); ctx.fill(); } });
}
// cosy interior: wall, wainscot, wooden floor
function cozy(wall, floorY) {
  ctx.fillStyle = wall || PAL.bg2; ctx.fillRect(-200, -200, W + 400, H + 400);
  for (let x = -40; x < W + 40; x += 90) line(x, -200, x, floorY, 'rgba(74,111,165,0.08)', 30);
  ctx.fillStyle = PAL.b; ctx.fillRect(-200, floorY - 70, W + 400, 70); line(-200, floorY - 70, W + 200, floorY - 70, INK, 6);
  ground(floorY, PAL.a); for (let x = -60; x < W + 60; x += 150) line(x, floorY, x - 80, H, 'rgba(29,53,87,0.18)', 5);
}
// warm window with snow outside
function warmWin(x, y, w, h, t) {
  rrect(x - 14, y - 14, w + 28, h + 28, 18); path(PAL.light, INK, 7);
  save(() => { rrect(x, y, w, h, 10); ctx.clip(); const g = ctx.createLinearGradient(0, y, 0, y + h); g.addColorStop(0, PAL.dark); g.addColorStop(1, PAL.b); ctx.fillStyle = g; ctx.fillRect(x, y, w, h);
    const r = rnd(3); ctx.fillStyle = PAL.light; for (let i = 0; i < 18; i++) { circle(x + r() * w, y + ((r() * h + t * 70) % h), 5); ctx.fill(); }
    ell(x + w / 2, y + h + 10, w * 0.7, 40); ctx.fillStyle = PAL.light; ctx.fill(); });
  line(x + w / 2, y, x + w / 2, y + h, INK, 7); line(x, y + h / 2, x + w, y + h / 2, INK, 7);
}
// a door seen from the front; open 0..1
function door(x, y, w, h, open, c) {
  rrect(x - 22, y - 22, w + 44, h + 22, 14); path(PAL.light, INK, 7);
  rrect(x, y, w, h, 8); path(PAL.c, INK, 6); // warm light behind
  const ww = w * (1 - 0.8 * open);
  rrect(x, y, ww, h, 8); path(c || PAL.d, INK, 7);
  if (ww > 60) { rrect(x + ww * 0.15, y + h * 0.08, ww * 0.7, h * 0.36, 8); path(null, INK, 5); rrect(x + ww * 0.15, y + h * 0.52, ww * 0.7, h * 0.4, 8); path(null, INK, 5); circle(x + ww - 26, y + h * 0.5, 12); path(PAL.c, INK, 5); }
}
function mug(x, y, s, t, c) {
  save(() => { ctx.translate(x, y); ctx.scale(s, s);
    for (let i = 0; i < 3; i++) { const o = Math.sin(t * 3 + i) * 10; ctx.beginPath(); ctx.moveTo(-30 + i * 30, -70); ctx.quadraticCurveTo(-30 + i * 30 + o, -110, -30 + i * 30, -150); path(null, 'rgba(255,255,255,0.8)', 8); }
    ctx.beginPath(); ctx.arc(62, 0, 30, -1.3, 1.3); path(null, INK, 18); ctx.beginPath(); ctx.arc(62, 0, 30, -1.3, 1.3); path(null, c || PAL.a, 9);
    rrect(-65, -60, 130, 120, 18); path(c || PAL.a, INK, 7); ell(0, -58, 62, 12); path('#6b3e26', INK, 5);
    heart(0, 8, 0.5);
  });
}
// penguin = bean + beak, flippers tint, red scarf
function pengo(x, y, s, o = {}) {
  bean('pengo', x, y, s, o);
  const b = bobOf('pengo', o.t || 0) * s;
  save(() => { ctx.translate(x, y + b); ctx.scale(s * (o.flip ? -1 : 1), s); ctx.rotate(o.tilt || 0);
    ctx.beginPath(); ctx.moveTo(-26, -196); ctx.lineTo(26, -196); ctx.lineTo(0, o.mouth === 'o' ? -150 : -166); ctx.closePath(); path(PAL.c, INK, 6);
    rrect(-108, -140, 216, 40, 20); path(PAL.d, INK, 7); rrect(40, -112, 40, 100, 14); path(PAL.d, INK, 6);
    for (let i = 0; i < 3; i++) line(52, -40 + i * 10, 68, -40 + i * 10, PAL.light, 4);
  });
}
// snowman scientist = pear bean + carrot nose, coal buttons, yellow scarf, clipboard
function frosty(x, y, s, o = {}) {
  bean('frosty', x, y, s, o);
  const b = bobOf('frosty', o.t || 0) * s;
  save(() => { ctx.translate(x, y + b); ctx.scale(s * (o.flip ? -1 : 1), s); ctx.rotate(o.tilt || 0);
    ctx.beginPath(); ctx.moveTo(-4, -206); ctx.lineTo(60, -192); ctx.lineTo(-4, -186); ctx.closePath(); path(PAL.a, INK, 5);
    rrect(-80, -150, 160, 30, 15); path(PAL.c, INK, 6);
    for (let i = 0; i < 3; i++) { circle(0, -100 + i * 32, 9); ctx.fillStyle = PAL.dark; ctx.fill(); }
    if (o.board) { save(() => { ctx.translate(-120, -120); ctx.rotate(-0.15); rrect(-55, -75, 110, 150, 12); path(PAL.b, INK, 6); rrect(-40, -55, 80, 115, 6); path(PAL.light, INK, 4); for (let i = 0; i < 4; i++) line(-28, -35 + i * 25, 28, -35 + i * 25, INK, 4); }); }
  });
}
function memBar(x, y, w, v, label) {
  text(label, x + w / 2, y - 50, 50, PAL.dark, 'Fredoka', PAL.light, 8);
  rrect(x, y, w, 60, 30); path(PAL.light, INK, 7);
  rrect(x + 8, y + 8, Math.max(0, (w - 16) * v), 44, 22); path(v > 0.5 ? PAL.b : PAL.d, null);
}

Object.assign(SCENES, {
  // side cut-away: living room | wall with door | kitchen; penguin walks through, thought pops to "?"
  hook(u, k, d, t) {
    cozy(PAL.bg2, 1600);
    ctx.fillStyle = PAL.bg1; ctx.fillRect(W / 2 + 60, -200, W, 1530);
    warmWin(110, 330, 260, 300, t);
    rrect(W - 330, 420, 260, 160, 12); path(PAL.light, INK, 7); for (let i = 0; i < 3; i++) { circle(W - 280 + i * 80, 500, 26); path(PAL.c, INK, 5); } // kitchen shelf
    rrect(W / 2 - 10, -200, 70, 1800, 0); path(PAL.b, INK, 7); // wall
    rrect(W / 2 - 30, 620, 110, 980, 10); path(PAL.c, INK, 7);  // open doorway
    const px = lerp(200, 800, ss(0, 0.55, k));
    pengo(px, 1795, 1.2, { t, hop: k < 0.55, eyes: k > 0.55 ? 'wide' : 'normal', mouth: k > 0.55 ? 'o' : 'smile', la: k > 0.55 ? 160 : 30, ra: k > 0.55 ? 160 : 30, look: k > 0.55 ? -1 : 1 });
    if (k < 0.5) { bubble('', px + 150, 1100, px + 60, 1290, { think: true }); mug(px + 150, 1120, 0.6, t); }
    else { const p = backOut(clamp((k - 0.55) * 4)); save(() => { ctx.translate(px - 40, 1000); ctx.scale(p, p); bubble('?', 0, 0, 40, 190, { think: true, size: 150 }); }); }
    snow(t, 25, 2, 0.5);
  },
  // giant door close-up in a "wanted" frame; penguin points at it
  blame(u, k, d, t) {
    sunburst(W / 2, 560, t, PAL.bg1, PAL.bg2, 18);
    const p = backOut(clamp(k * 2.5));
    save(() => { ctx.translate(W / 2, 560); ctx.scale(p, p); ctx.rotate(Math.sin(t * 2) * 0.03);
      rrect(-300, -360, 600, 720, 24); path(PAL.light, INK, 9);
      door(-180, -270, 360, 560, 0, PAL.d);
      // angry door face
      for (const sd of [-1, 1]) { circle(sd * 70, -120, 30); path(PAL.light, INK, 6); circle(sd * 66, -112, 12); ctx.fillStyle = INK; ctx.fill(); line(sd * 110, -175, sd * 35, -150, INK, 9); }
      ctx.beginPath(); ctx.arc(0, 0, 50, 1.15 * Math.PI, 1.85 * Math.PI); path(null, INK, 9);
    });
    if (k > 0.35) sign('SUSPECT', W / 2, 160, { size: 80, fill: PAL.c, rot: -0.05 });
    pengo(270, 1795, 1.15, { t, eyes: 'normal', brow: -1, angry: true, mouth: 'flat', ra: 150, prop: 'pointer', look: 1 });
    frosty(830, 1795, 1.05, { t, eyes: 'wide', mouth: 'o', la: 20, ra: 20, flip: true });
    snow(t, 30, 4, 0.7);
  },
  // snowy campus at night, 2011 banner, snowman scientist with clipboard
  lab(u, k, d, t) {
    sky(PAL.dark, PAL.b);
    for (let i = 0; i < 30; i++) { const r = rnd(i + 9); circle(r() * W, r() * 500, 3); ctx.fillStyle = PAL.light; ctx.fill(); }
    // building
    rrect(140, 420, 800, 560, 10); path(PAL.bg2, INK, 8);
    ctx.beginPath(); ctx.moveTo(100, 430); ctx.lineTo(540, 230); ctx.lineTo(980, 430); ctx.closePath(); path(PAL.light, INK, 8);
    ell(540, 430 - 210, 70, 18); ctx.fillStyle = PAL.light; ctx.fill();
    for (let r = 0; r < 2; r++) for (let c = 0; c < 4; c++) { const on = ((t * 2 + r * 3 + c) % 4) < 3; rrect(200 + c * 190, 500 + r * 200, 110, 130, 10); path(on ? PAL.c : PAL.b, INK, 6); }
    rrect(470, 760, 140, 220, 8); path(PAL.d, INK, 7);
    ground(1100, PAL.light);
    const p = backOut(clamp(k * 3));
    save(() => { ctx.translate(540, 1030); ctx.scale(p, p); sign('2011', 0, 0, { size: 90, fill: PAL.a, color: PAL.light }); });
    frosty(540, 1795, 1.25, { t, eyes: 'normal', mouth: 'smile', talk: true, board: true, la: 120, ra: 30 });
    snow(t, 70, 5);
  },
  // top-down floor plan: three rooms, little penguin token carries a box
  carry(u, k, d, t) {
    ctx.fillStyle = PAL.bg1; ctx.fillRect(-200, -200, W + 400, H + 400);
    for (let i = 0; i < 12; i++) line(-200, i * 180 + (t * 30) % 180, W + 200, i * 180 + (t * 30) % 180 - 200, 'rgba(255,255,255,0.35)', 10);
    const rooms = [[80, 260, 440, 380], [560, 260, 440, 380], [80, 680, 920, 380]];
    rooms.forEach(([x, y, w, h], i) => { rrect(x, y, w, h, 16); path([PAL.bg2, PAL.light, PAL.bg2][i], INK, 12); });
    // door gaps
    rrect(510, 380, 60, 130, 0); ctx.fillStyle = PAL.c; ctx.fill(); rrect(700, 630, 130, 60, 0); ctx.fillStyle = PAL.c; ctx.fill();
    // tables
    for (const [x, y] of [[230, 420], [800, 420], [540, 900]]) { circle(x, y, 60); path(PAL.a, INK, 7); }
    // path
    const pts = [[230, 420], [800, 420], [770, 900], [540, 900]], seg = clamp(k * 1.15) * 3, i = Math.min(2, Math.floor(seg)), f = seg - i;
    const px = lerp(pts[i][0], pts[i + 1][0], f), py = lerp(pts[i][1], pts[i + 1][1], f);
    ctx.setLineDash([18, 16]); ctx.beginPath(); pts.forEach(([x, y], j) => j ? ctx.lineTo(x, y) : ctx.moveTo(x, y)); path(null, PAL.dark, 7); ctx.setLineDash([]);
    circle(px, py, 46); path(PAL.dark, INK, 6); circle(px, py + 6, 26); path(PAL.light, null); ell(px, py - 30, 14, 8); path(PAL.c, INK, 3);
    rrect(px + 20, py - 70, 70, 60, 8); path(PAL.c, INK, 5); text('?', px + 55, py - 38, 40, INK, 'Fredoka', null);
    pengo(820, 1795, 1.0, { t, eyes: 'normal', mouth: 'smile', talk: true, la: 30, ra: 140, flip: true });
    rrect(170, 1500, 170, 150, 14); path(PAL.c, INK, 7); text('BOX', 255, 1580, 50, INK, 'Fredoka', null);
  },
  // split screen: one big room (memory full) vs through a door (memory drains)
  compare(u, k, d, t) {
    ctx.fillStyle = PAL.bg2; ctx.fillRect(-200, -200, W / 2 + 200, H + 400);
    ctx.fillStyle = PAL.bg1; ctx.fillRect(W / 2, -200, W, H + 400);
    line(W / 2, -200, W / 2, H + 200, INK, 12);
    text('ONE ROOM', W / 4, 200, 66, PAL.light, 'Fredoka', INK, 12);
    text('A DOOR', W * 3 / 4, 200, 66, PAL.light, 'Fredoka', INK, 12);
    ground(1600, PAL.a); line(W / 2, 1600, W / 2, H + 200, INK, 12);
    door(W * 3 / 4 - 70, 1020, 140, 580, 0.85, PAL.d);
    const w = ss(0, 0.7, k);
    pengo(lerp(90, 450, w), 1795, 0.85, { t, hop: w < 1, mouth: 'smile', eyes: 'happy' });
    const x2 = lerp(620, 1000, w);
    pengo(x2, 1795, 0.85, { t, hop: w < 1, mouth: x2 > 810 ? 'o' : 'smile', eyes: x2 > 810 ? 'wide' : 'normal' });
    memBar(60, 400, 420, 1 - 0.1 * w, 'memory');
    memBar(600, 400, 420, x2 > 810 ? lerp(0.9, 0.3, ss(0.45, 0.85, k)) : 0.9, 'memory');
    if (k > 0.8) badge('-?!', W * 3 / 4, 640, PAL.d, 120, 0.1);
  },
  // walking back into the first room: thought box stays empty
  goback(u, k, d, t) {
    cozy(PAL.bg1, 1600);
    warmWin(660, 300, 300, 330, t);
    rrect(110, 620, 170, 980, 10); path(PAL.c, INK, 7);
    const px = lerp(260, 600, easeOut(ss(0, 0.5, k)));
    pengo(px, 1795, 1.25, { t, flip: true, eyes: k > 0.6 ? 'wide' : 'normal', mouth: k > 0.6 ? 'frown' : 'smile', worry: k > 0.6, la: 20, ra: 20 });
    arrow(250, 760, 520, 760, PAL.b, 16);
    // empty memory box
    const s = 1 + 0.05 * Math.sin(t * 6);
    save(() => { ctx.translate(W / 2 + 60, 1000 - 80); ctx.scale(s, s); bubble('...', 0, 0, -40, 160, { think: true, size: 110 }); });
    if (k > 0.65) { line(W / 2 - 60, 860, W / 2 + 180, 990, PAL.d, 20); line(W / 2 + 180, 860, W / 2 - 60, 990, PAL.d, 20); }
    snow(t, 15, 9, 0.4);
  },
  // film strip of episodes sliding past; TV with "EP 1"
  chapters(u, k, d, t) {
    sky(PAL.b, PAL.bg1);
    const off = -((u * 160) % 340);
    rrect(-200, 250, W + 400, 380, 0); path(PAL.dark, INK, 8);
    for (let i = 0; i < 6; i++) { const x = off + i * 340; for (let j = 0; j < 4; j++) { rrect(x + 20 + j * 75, 270, 40, 30, 6); path(PAL.light, null); rrect(x + 20 + j * 75, 580, 40, 30, 6); path(PAL.light, null); }
      rrect(x + 20, 320, 290, 240, 14); path([PAL.bg2, PAL.c, PAL.a][i % 3], INK, 6); text('EP ' + (i + 1), x + 165, 445, 72, PAL.dark, 'Fredoka', PAL.light, 8); }
    // giant book
    const p = backOut(clamp((k - 0.2) * 3));
    save(() => { ctx.translate(W / 2, 860); ctx.scale(p, p);
      rrect(-260, -150, 520, 300, 18); path(PAL.d, INK, 8); rrect(-240, -135, 230, 270, 10); path(PAL.light, INK, 5); rrect(10, -135, 230, 270, 10); path(PAL.light, INK, 5);
      text('CH. 1', -125, -60, 54, PAL.b, 'Fredoka', null); text('CH. 2', 125, -60, 54, PAL.a, 'Fredoka', null);
      for (let i = 0; i < 3; i++) { line(-210, 10 + i * 35, -40, 10 + i * 35, INK, 4); line(40, 10 + i * 35, 210, 10 + i * 35, INK, 4); } });
    frosty(820, 1795, 1.2, { t, eyes: 'happy', mouth: 'grin', talk: true, ra: 160, la: 30, prop: 'pointer', flip: true });
    pengo(270, 1795, 1.0, { t, eyes: 'wide', mouth: 'o', la: 40, ra: 40 });
  },
  // doorway as an event boundary: glowing line + clapperboard snaps "NEW EPISODE"
  boundary(u, k, d, t) {
    sunburst(W / 2, 700, t * 1.5, PAL.c, PAL.bg1, 16);
    door(W / 2 - 170, 380, 340, 640, 0.9, PAL.d);
    const g = 0.5 + 0.5 * Math.sin(t * 8);
    rrect(W / 2 - 200, 1010, 400, 22, 11); path(`rgba(255,210,63,${0.5 + 0.5 * g})`, INK, 5);
    // clapperboard
    const p = backOut(clamp((k - 0.35) * 3)), clap = k < 0.55 ? -0.5 : 0;
    save(() => { ctx.translate(W / 2 + 260, 300); ctx.scale(p, p); ctx.rotate(0.1);
      rrect(-170, -40, 340, 200, 12); path(PAL.dark, INK, 7); text('NEW', 0, 30, 60, PAL.light, 'Fredoka', null); text('EPISODE', 0, 100, 56, PAL.c, 'Fredoka', null);
      save(() => { ctx.translate(-170, -40); ctx.rotate(clap); rrect(0, -50, 340, 50, 8); path(PAL.light, INK, 7); for (let i = 0; i < 5; i++) { ctx.beginPath(); ctx.moveTo(20 + i * 70, -50); ctx.lineTo(55 + i * 70, -50); ctx.lineTo(35 + i * 70, 0); ctx.lineTo(0 + i * 70, 0); ctx.closePath(); path(PAL.dark, null); } }); });
    pengo(lerp(300, 700, ss(0.1, 0.7, k)), 1795, 1.15, { t, hop: true, eyes: 'normal', mouth: 'smile' });
    snow(t, 25, 11, 0.6);
  },
  // filing cabinet swallows the "GET COCOA" card, blank page pops up
  files(u, k, d, t) {
    cozy(PAL.bg2, 1600);
    rrect(130, 380, 380, 600, 14); path(PAL.b, INK, 8);
    for (let i = 0; i < 3; i++) { const out = i === 0 ? 120 * (1 - ss(0.25, 0.55, k)) : 0; rrect(150 - out * 0.2, 410 + i * 190, 340 + out * 0.4, 160, 10); path(PAL.bg1, INK, 6); rrect(270, 470 + i * 190, 100, 26, 13); path(PAL.c, INK, 5); }
    // the plan card dives into the top drawer
    const ck = ss(0, 0.5, k);
    if (ck < 1) save(() => { ctx.translate(lerp(720, 320, ck), lerp(300, 480, ck)); ctx.rotate(lerp(0.2, 0, ck)); ctx.scale(lerp(1, 0.4, ck), lerp(1, 0.4, ck)); rrect(-170, -90, 340, 180, 14); path(PAL.light, INK, 7); text('PLAN:', 0, -30, 50, PAL.d, 'Fredoka', null); text('GET COCOA', 0, 40, 54, INK, 'Fredoka', null); });
    // blank page
    const p = backOut(clamp((k - 0.55) * 3));
    if (p > 0) save(() => { ctx.translate(780, 640); ctx.scale(p, p); ctx.rotate(-0.06); rrect(-170, -230, 340, 460, 12); path(PAL.light, INK, 8); text('', 0, 0, 10); sparkle(150, -210, 36, t); });
    frosty(820, 1795, 1.15, { t, eyes: 'normal', mouth: 'smile', talk: true, la: 30, ra: 150, flip: true });
  },
  // happy penguin, page turning, sparkles
  payoff(u, k, d, t) {
    sunburst(W / 2, 640, t, PAL.bg1, PAL.light, 20);
    // book with turning page
    save(() => { ctx.translate(W / 2, 640);
      rrect(-330, -200, 660, 400, 20); path(PAL.a, INK, 8); rrect(-310, -185, 300, 370, 10); path(PAL.light, INK, 5); rrect(10, -185, 300, 370, 10); path(PAL.light, INK, 5);
      const f = ss(0.1, 0.7, k), sx = Math.cos(f * Math.PI);
      save(() => { ctx.scale(sx, 1); rrect(10, -185, 300, 370, 10); path(sx > 0 ? PAL.bg2 : PAL.c, INK, 5); });
    });
    for (let i = 0; i < 6; i++) sparkle(120 + i * 170, 330 + Math.sin(t * 3 + i) * 40, 30, t + i);
    pengo(340, 1795, 1.25, { t, eyes: 'happy', mouth: 'grin', la: 160, ra: 160, hop: k > 0.5 });
    frosty(780, 1795, 1.1, { t, eyes: 'happy', mouth: 'grin', ra: 150, la: 20, flip: true });
    snow(t, 30, 13, 0.6);
  },
  // close-up: penguin in the kitchen, looking around, slow zoom in
  end(u, k, d, t) {
    cozy(PAL.bg1, 1600);
    warmWin(640, 300, 320, 360, t);
    rrect(-50, 1150, 560, 450, 10); path(PAL.b, INK, 8); rrect(-50, 1130, 580, 40, 10); path(PAL.light, INK, 6); // counter
    mug(380, 1070, 0.7, t);
    const z = lerp(1, 1.2, ss(0, 1, k));
    save(() => { ctx.translate(W / 2, 1795); ctx.scale(z, z); ctx.translate(-W / 2, -1795);
      pengo(620, 1795, 1.3, { t, eyes: 'wide', mouth: 'o', look: Math.sin(t * 3), la: 40, ra: 150, worry: true }); });
    if (k > 0.3) badge('?', 760, 850, PAL.c, 160, 0.15 * Math.sin(t * 4));
    snow(t, 10, 15, 0.4);
  },
});
