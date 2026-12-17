// Why your phone camera can see your TV remote's invisible infrared light. Look: underwater world.
// New cast for this reel only: Inko, a pink octopus couch-potato, and Reefbot, a little diving repair robot.
CAST.inko = { body: PAL.d, belly: PAL.light, hat: 'none', hair: PAL.d, shape: 'blob', pattern: 'spots' };
CAST.reefbot = { body: PAL.b, belly: PAL.light, hat: 'none', hair: PAL.c, shape: 'bot', glasses: true };
const IR = '#b388ff';

// ---- underwater helpers ----
function sea(t, top = PAL.bg2, bot = PAL.bg1, floor = 1760) {
  sky(top, bot);
  save(() => { // light rays from the surface
    for (let i = 0; i < 6; i++) {
      const x = 80 + i * 190 + Math.sin(t * 0.6 + i) * 40;
      ctx.globalAlpha = 0.07 + 0.04 * Math.sin(t * 1.3 + i * 2);
      ctx.beginPath(); ctx.moveTo(x - 40, -50); ctx.lineTo(x + 40, -50); ctx.lineTo(x + 220, H); ctx.lineTo(x + 40, H); ctx.closePath();
      ctx.fillStyle = PAL.light; ctx.fill();
    }
  });
  bubbles(t, 1, 14);
  if (floor) { ground(floor, PAL.b); const r = rnd(9); for (let i = 0; i < 14; i++) { circle(r() * W, floor + 40 + r() * 120, 8 + r() * 12); ctx.fillStyle = PAL.light + '88'; ctx.fill(); }
    seaweed(70, floor, 380, t, PAL.dark); seaweed(1010, floor, 300, t + 2, PAL.a); }
}
function bubbles(t, seed, n) {
  const r = rnd(seed);
  for (let i = 0; i < n; i++) {
    const x = r() * W, sp = 80 + r() * 120, rr = 6 + r() * 16, y = H - ((t * sp + r() * H) % (H + 100));
    circle(x + Math.sin(t * 2 + i) * 12, y, rr); path(PAL.light + '55', PAL.light, 3);
  }
}
function seaweed(x, y, h, t, c) {
  ctx.beginPath(); ctx.moveTo(x - 18, y);
  for (let i = 0; i <= 8; i++) ctx.lineTo(x - 18 + Math.sin(t * 2 + i * 0.8) * 18 * i / 8, y - h * i / 8);
  for (let i = 8; i >= 0; i--) ctx.lineTo(x + 18 + Math.sin(t * 2 + i * 0.8) * 18 * i / 8, y - h * i / 8);
  ctx.closePath(); path(c, INK, 6);
}
function remote(x, y, s, rot, o = {}) {
  const t = o.t || 0;
  save(() => {
    ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s);
    rrect(-95, -270, 190, 540, 70); path(PAL.dark, INK, 9);
    rrect(-80, -255, 160, 510, 60); path(null, PAL.b + '66', 4);
    const press = o.press || 0;
    circle(0, -150, 42); path(PAL.d, INK, 7);
    for (let r = 0; r < 4; r++) for (let c = 0; c < 3; c++) { rrect(-62 + c * 46, -60 + r * 62 + (r === 0 && c === 1 ? press * 8 : 0), 32, 40, 10); path([PAL.a, PAL.c, PAL.b][c], INK, 5); }
    rrect(-50, 200, 100, 34, 16); path(PAL.c, INK, 5);
    // LED dome
    ell(0, -272, 28, 18); path(PAL.light + 'cc', INK, 6);
    if (o.glow) save(() => {
      const g = o.glow; ctx.globalAlpha = g;
      const gr = ctx.createRadialGradient(0, -272, 4, 0, -272, 160); gr.addColorStop(0, '#ffffff'); gr.addColorStop(0.25, IR); gr.addColorStop(1, IR + '00');
      ctx.fillStyle = gr; circle(0, -272, 160); ctx.fill();
    });
  });
}
function beam(x, y, len, ang, alpha, t) {
  save(() => {
    ctx.translate(x, y); ctx.rotate(ang); ctx.globalAlpha = alpha;
    ctx.beginPath(); ctx.moveTo(0, -20); ctx.lineTo(len, -130); ctx.lineTo(len, 130); ctx.lineTo(0, 20); ctx.closePath();
    ctx.setLineDash([26, 20]); ctx.lineDashOffset = -t * 120; path(IR + '22', PAL.light, 6); ctx.setLineDash([]);
  });
}
function inko(x, y, s, o = {}) {
  const t = o.t || 0;
  save(() => { ctx.translate(x, y); ctx.scale(s * (o.flip ? -1 : 1), s);
    for (let i = 0; i < 6; i++) {
      const bx = -100 + i * 40, sw = Math.sin(t * 4 + i) * 30, dir = i < 3 ? -1 : 1;
      ctx.beginPath(); ctx.moveTo(bx, -40); ctx.quadraticCurveTo(bx + dir * 60 + sw, -10, bx + dir * 130 + sw, -20 + Math.cos(t * 3 + i) * 15);
      ctx.lineWidth = 34 * (LW || 1); ctx.lineCap = 'round'; ctx.strokeStyle = INK; ctx.stroke(); ctx.lineWidth = 22 * (LW || 1); ctx.strokeStyle = PAL.d; ctx.stroke();
    }
  });
  bean('inko', x, y, s, o);
}
function reefbot(x, y, s, o = {}) {
  const t = o.t || 0, bob = Math.sin(t * 6 + 7) * 4;
  save(() => { ctx.translate(x, y + bob); ctx.scale(s * (o.flip ? -1 : 1), s);
    line(0, -320, 0, -390, INK, 8); circle(0, -400 + Math.sin(t * 5) * 4, 18); path(PAL.c, INK, 6);
    circle(-100, -230, 22); path(PAL.a, INK, 6); circle(100, -230, 22); path(PAL.a, INK, 6);
  });
  bean('reefbot', x, y, s, o);
  save(() => { ctx.translate(x, y + bob); ctx.scale(s * (o.flip ? -1 : 1), s); ctx.globalAlpha = 0.35; ell(0, -215, 120, 115); path(PAL.light + '44', PAL.light, 6); });
}
function phone(x, y, w, h, rot, fn) {
  save(() => { ctx.translate(x, y); ctx.rotate(rot);
    rrect(-w / 2, -h / 2, w, h, 50); path(PAL.dark, INK, 10);
    rrect(-w / 2 + 22, -h / 2 + 50, w - 44, h - 100, 26); path(PAL.bg1, INK, 5);
    save(() => { rrect(-w / 2 + 22, -h / 2 + 50, w - 44, h - 100, 26); ctx.clip(); fn(); });
    circle(0, -h / 2 + 26, 9); ctx.fillStyle = PAL.light + '88'; ctx.fill();
    // REC dot
    circle(w / 2 - 70, -h / 2 + 90, 12); ctx.fillStyle = PAL.d; ctx.fill();
  });
}
function blink(t, rate = 6) { return Math.sin(t * rate * 6.283) > 0 ? 1 : 0.15; }
function dogHead(x, y, s, t, k) {
  save(() => { ctx.translate(x, y); ctx.scale(s, s); ctx.rotate(Math.sin(t * 4) * 0.08 * k);
    ell(-120, -10 + Math.sin(t * 9) * 10 * k, 50, 110, 0.4 - k * 0.6); path(PAL.a, INK, 8);
    ell(120, -10 - Math.sin(t * 9) * 10 * k, 50, 110, -0.4 + k * 0.6); path(PAL.a, INK, 8);
    circle(0, 0, 140); path(PAL.c, INK, 9);
    ell(0, 60, 75, 55); path(PAL.light, INK, 6); ell(0, 30, 26, 18); ctx.fillStyle = INK; ctx.fill();
    for (const sd of [-1, 1]) { circle(sd * 50, -30, 16 + k * 8); ctx.fillStyle = INK; ctx.fill(); circle(sd * 50 + 5, -36, 5); ctx.fillStyle = '#fff'; ctx.fill(); }
    ctx.globalAlpha = 0.4; circle(0, 0, 190); path(PAL.light + '33', PAL.light, 6);
  });
}

Object.assign(SCENES, {
  hook(u, k, d, t) {
    sea(t);
    const z = lerp(1.25, 1, easeOut(k));
    remote(540, 640, z, -0.35 + Math.sin(t * 2) * 0.04, { t });
    beam(540 + Math.sin(-0.35) * 270 * z, 640 - Math.cos(-0.35) * 270 * z, 700, -1.92, clamp(k * 3) * (0.5 + 0.3 * Math.sin(t * 9)), t);
    if (k > 0.35) sign('???', 330, 210, { size: 70, fill: PAL.c, rot: -0.1 });
    inko(830, 1795, 0.95, { t, eyes: 'wide', mouth: 'o', la: 40, ra: 160, look: -1 });
  },
  dead(u, k, d, t) {
    sea(t, PAL.bg2, PAL.bg1, 0);
    const p = k > 0.3 ? 1 : 0;
    remote(540, 900, 2.2, 0, { t, press: p });
    // tentacle pressing
    const tx = lerp(1150, 610, ss(0, 0.3, k)), ty = 760;
    line(1200, 1050, tx, ty, INK, 70); line(1200, 1050, tx, ty, PAL.d, 52); circle(tx, ty, 34); path(PAL.d, INK, 7);
    if (k > 0.45) { const a = backOut((k - 0.45) * 3); save(() => { ctx.translate(300, 250); ctx.scale(a, a); bubble('...nothing?', 0, 0, 120, 120, { size: 62 }); }); }
  },
  phone(u, k, d, t) {
    sea(t);
    reefbot(250, 1795, 1.0, { t, eyes: 'wide', mouth: 'grin', ra: 150, la: 30 });
    const pop = backOut(clamp(k * 3));
    save(() => { ctx.translate(620, 620); ctx.scale(pop, pop);
      phone(0, 0, 560, 900, 0.06, () => {
        sky(PAL.bg1, PAL.dark);
        remote(0, 150, 1.0, -0.15, { t, glow: blink(t, 3) * ss(0.2, 0.4, k) });
      });
    });
    if (k > 0.55) sign('BLINK!', 840, 1010, { size: 66, fill: PAL.c, rot: 0.12 });
  },
  secret(u, k, d, t) {
    sea(t);
    // remote character with spy shades, glowing
    remote(540, 640, 1.1, Math.sin(t * 3) * 0.08, { t, glow: 0.25 + 0.15 * Math.sin(t * 6) });
    save(() => { ctx.translate(540, 520); ctx.rotate(Math.sin(t * 3) * 0.08); rrect(-110, -20, 220, 56, 24); path(INK, INK, 4); line(-10, 0, 10, 0, PAL.light, 6); });
    inko(250, 1795, 0.9, { t, eyes: 'wide', mouth: 'o', la: 150, ra: 150 });
    reefbot(830, 1795, 0.9, { t, eyes: 'wide', mouth: 'flat', ra: 20, la: 20, flip: true });
    if (k > 0.4) { const a = backOut((k - 0.4) * 2.5); save(() => { ctx.translate(540, 1000); ctx.scale(a, a); sign('COLOUR: ???', 0, 0, { size: 60, fill: PAL.light }); }); }
  },
  rainbow(u, k, d, t) {
    sea(t, PAL.bg1, PAL.dark, 0);
    const cols = ['#7b2cbf', '#3a86ff', '#06d6a0', '#ffea00', '#ff9e00', '#ef233c'];
    const x0 = 60, bw = 130;
    cols.forEach((c, i) => { const a = ss(i * 0.06, i * 0.06 + 0.15, k); rrect(x0 + i * bw, 400 - a * 0, bw, 420 * a, 0); path(c, INK, 5); });
    // beyond red: dark zone
    const ir = ss(0.45, 0.65, k);
    rrect(x0 + 6 * bw, 400, 200, 420, 0); path(PAL.dark, PAL.light, 5);
    save(() => { ctx.globalAlpha = ir * (0.4 + 0.3 * Math.sin(t * 8)); rrect(x0 + 6 * bw, 400, 200, 420, 0); ctx.fillStyle = IR; ctx.fill(); });
    text('INFRARED', x0 + 6 * bw + 100, 610, 40, PAL.light, 'Fredoka', INK, 8);
    const px = lerp(x0 + 60, x0 + 6 * bw + 100, ss(0.15, 0.7, k));
    arrow(px, 1020, px, 860, PAL.c);
    reefbot(540, 1795, 1.0, { t, ra: 160, la: 20, mouth: 'grin', prop: 'pointer' });
  },
  eyes(u, k, d, t) {
    sea(t, PAL.bg2, PAL.bg1, 0);
    // giant eye close-up
    save(() => { ctx.translate(540, 620); const s = lerp(0.85, 1.05, easeOut(k)); ctx.scale(s, s);
      ell(0, 0, 400, 230); path('#ffffff', INK, 12);
      circle(-40 + Math.sin(t * 2) * 20, 0, 140); path(PAL.bg2, INK, 9); circle(-40 + Math.sin(t * 2) * 20, 0, 70); ctx.fillStyle = INK; ctx.fill();
      circle(-10 + Math.sin(t * 2) * 20, -40, 26); ctx.fillStyle = '#fff'; ctx.fill();
    });
    // red wall + stop sign
    const a = backOut(ss(0.2, 0.45, k));
    rrect(860, 300, 60, 700 * a, 10); path('#ef233c', INK, 7);
    if (k > 0.5) { const b = backOut((k - 0.5) * 3); save(() => { ctx.translate(930, 300); ctx.scale(b, b); ctx.beginPath(); for (let i = 0; i < 8; i++) { const an = Math.PI / 8 + i * Math.PI / 4; ctx.lineTo(Math.cos(an) * 100, Math.sin(an) * 100); } ctx.closePath(); path('#ef233c', PAL.light, 8); text('STOP', 0, 6, 46, PAL.light, 'Fredoka', null); }); }
    inko(540, 1795, 0.95, { t, eyes: 'sleepy', mouth: 'flat', la: 30, ra: 30, worry: true });
  },
  dog(u, k, d, t) {
    sea(t);
    // split screen: dog hears, octopus doesn't
    ctx.fillStyle = PAL.dark + '55'; ctx.fillRect(538, 0, 4, 1080);
    const hear = ss(0.25, 0.4, k);
    // whistle
    save(() => { ctx.translate(540, 260); ctx.rotate(-0.2); rrect(-110, -30, 180, 60, 30); path(PAL.light, INK, 7); circle(80, 0, 44); path(PAL.light, INK, 7); });
    for (let i = 0; i < 4; i++) { const r = ((t * 220 + i * 90) % 360) + 40; save(() => { ctx.globalAlpha = (1 - r / 400) * hear; ctx.beginPath(); ctx.arc(540, 260, r, 0.2, 1.3); path(null, PAL.c, 8); }); }
    dogHead(270, 700, 1.15, t, hear);
    if (hear > 0.5) badge('!!', 270, 420, PAL.c, 110, -0.1);
    inko(810, 1795, 0.85, { t, mouth: 'flat', eyes: 'normal', la: 20, ra: 20 });
    sign('silence...', 810, 820, { size: 52, fill: PAL.light, rot: 0.06 });
  },
  sensor(u, k, d, t) {
    sea(t, PAL.bg1, PAL.dark, 0);
    // invisible wave entering a pixel grid (top-down view of the sensor)
    const gx = 600, gy = 300, cs = 70, n = 6;
    for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) {
      const lit = ss(0.3 + (r + c) * 0.025, 0.5 + (r + c) * 0.025, k) * (1 - Math.min(1, Math.hypot(r - 2.5, c - 2.5) / 3.6));
      rrect(gx + c * cs, gy + r * cs, cs - 8, cs - 8, 8); path(PAL.bg1, PAL.b, 3);
      if (lit > 0.02) save(() => { ctx.globalAlpha = lit * (0.7 + 0.3 * Math.sin(t * 10)); rrect(gx + c * cs, gy + r * cs, cs - 8, cs - 8, 8); ctx.fillStyle = IR; ctx.fill(); });
    }
    text('SENSOR', gx + cs * 3, gy - 50, 56, PAL.light, 'Fredoka', INK, 10);
    // dashed invisible wave
    save(() => { ctx.setLineDash([22, 18]); ctx.lineDashOffset = -t * 160; ctx.beginPath();
      for (let x = 60; x < gx; x += 10) ctx.lineTo(x, gy + 210 + Math.sin(x / 40 - t * 8) * 60); path(null, PAL.light, 7); ctx.setLineDash([]); });
    remote(120, 520, 0.6, 1.57, { t });
    if (k > 0.6) { arrow(gx + 210, 780, gx + 210, 960, PAL.c); sign('PURPLE!', 540, 1010, { size: 62, fill: IR, color: PAL.light }); }
    reefbot(240, 1795, 0.95, { t, eyes: 'happy', mouth: 'grin', ra: 160 });
  },
  code(u, k, d, t) {
    sea(t);
    // tv on a coral shelf, remote sends dot-dash code
    rrect(600, 300, 400, 300, 26); path(PAL.dark, INK, 10);
    const ch = Math.floor(ss(0.3, 0.9, k) * 4);
    rrect(625, 325, 350, 250, 16); path([PAL.a, PAL.b, PAL.c, PAL.d][ch], INK, 5);
    text('CH ' + (ch + 1), 800, 455, 70, PAL.light, 'Fredoka', INK, 10);
    remote(170, 520, 0.55, 1.2, { t, glow: blink(t, 4) * 0.6 });
    const pat = [1, 0, 1, 1, 0, 1, 0, 0, 1, 1];
    for (let i = 0; i < 10; i++) { const x = ((t * 260 + i * 60) % 380) + 230; const on = pat[(i + ch) % 10]; save(() => { ctx.globalAlpha = 0.95; if (on) { rrect(x - 22, 470, 44, 22, 11); } else { circle(x, 481, 11); } ctx.fillStyle = PAL.c; ctx.fill(); }); }
    text('1 0 1 1 0 1', 410, 780, 70, PAL.c, 'Montserrat', INK, 12);
    inko(540, 1795, 0.95, { t, eyes: 'wide', mouth: 'grin', la: 150, ra: 40 });
  },
  filter(u, k, d, t) {
    sea(t, PAL.bg2, PAL.bg1, 0);
    // back camera: shield blocks; selfie camera: glow
    const sw = ss(0.45, 0.6, k);
    phone(290, 560, 400, 660, -0.06, () => { sky(PAL.dark, PAL.bg1); remote(0, 120, 0.7, 0, { t });
      rrect(-150, -260, 300, 520, 20); ctx.fillStyle = PAL.dark + 'aa'; ctx.fill(); text('FILTER', 0, -150, 52, PAL.light, 'Fredoka', INK, 8); });
    text('BACK', 290, 970, 56, PAL.light, 'Fredoka', INK, 10);
    save(() => { ctx.globalAlpha = 0.3 + 0.7 * sw; phone(790, 560, 400, 660, 0.06, () => { sky(PAL.dark, PAL.bg1); remote(0, 120, 0.7, 0, { t, glow: blink(t, 3) * sw }); }); });
    text('SELFIE', 790, 970, 56, PAL.c, 'Fredoka', INK, 10);
    if (k > 0.65) { const b = backOut((k - 0.65) * 3); save(() => { ctx.translate(960, 230); ctx.scale(b, b); circle(0, 0, 70); path(PAL.c, INK, 8); line(-30, 0, -6, 26, INK, 14); line(-6, 26, 34, -24, INK, 14); }); }
    reefbot(540, 1795, 0.95, { t, eyes: 'happy', mouth: 'grin', la: 160, ra: 160, hop: k > 0.7 });
  },
  loop(u, k, d, t) {
    sea(t);
    // top-down coral couch: tentacle reaches for remote
    rrect(140, 250, 800, 600, 120); path(PAL.a, INK, 10);
    rrect(200, 310, 680, 480, 90); path(PAL.c + 'cc', INK, 6);
    const gz = lerp(1, 1.35, easeOut(k));
    remote(540, 560, 0.6 * gz, 0.9, { t, glow: k > 0.5 ? blink(t, 4) * 0.4 : 0 });
    const tx = lerp(1200, 640, easeOut(k));
    line(1250, 900, tx, 600, INK, 64); line(1250, 900, tx, 600, PAL.d, 46); circle(tx, 600, 30); path(PAL.d, INK, 7);
    inko(300, 1795, 1.05, { t, eyes: 'wide', mouth: 'grin', ra: 150, la: 30, hop: k > 0.6 });
  },
});
