// Luma 2D cartoon engine: original bean characters, flat vector scenes, word-by-word subtitles.
// Pure canvas 2D (no WebGL); window.drawFrame(t) draws one frame at time t (seconds).
// Each reel adds its own scenes in specs/<name>.scenes.js:  Object.assign(SCENES, { hook(u, k, d, t) {...}, ... });
// API reference: tools/cartoon/README.md. Canvas is 1080x1920; keep subtitles' band (y 1100-1300) free of key art.
const W = 1080, H = 1920;
let INK = '#26182f';
// LOOK = the reel's art direction (spec "look", picked by tools/cartoon/newlook.py so every reel looks different):
// ink (outline colour), lw (outline thickness factor, 0 = no outlines), grade (CSS filter on the whole picture),
// camera, transition, texture, sub (subtitle style), shape (default body shape of characters), eyes, pal (colour palette).
let LOOK = {}; let LW = 1;
const PAL = window.PAL = { bg1: '#4dabf7', bg2: '#d0ebff', a: '#ff8a3d', b: '#20c997', c: '#ffd43b', d: '#e64980', light: '#ffffff', dark: '#26182f' };
const cv = document.getElementById('c');
const ctx = cv.getContext('2d');
let DATA = null; // {lines:[{say,scene,start,dur}], words:[{w,t0,t1}], total}

// ---------- maths ----------
const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const lerp = (a, b, k) => a + (b - a) * k;
const ss = (a, b, x) => { const k = clamp((x - a) / (b - a)); return k * k * (3 - 2 * k); };
const easeOut = k => 1 - Math.pow(1 - clamp(k), 3);
const backOut = k => { k = clamp(k); const c = 1.9; return 1 + (c + 1) * Math.pow(k - 1, 3) + c * Math.pow(k - 1, 2); };
function rnd(seed) { let s = seed * 9301 + 49297; return () => ((s = (s * 9301 + 49297) % 233280) / 233280); }

// ---------- primitives ----------
function path(fill, stroke = INK, lw = 8) {
  if (fill) { ctx.fillStyle = fill; ctx.fill(); }
  if (stroke && LW > 0) { ctx.lineWidth = lw * LW; ctx.strokeStyle = stroke; ctx.lineJoin = 'round'; ctx.lineCap = 'round'; ctx.stroke(); }
}
function rrect(x, y, w, h, r) { ctx.beginPath(); ctx.roundRect(x, y, w, h, r); }
function circle(x, y, r) { ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); }
function ell(x, y, rx, ry, rot = 0) { ctx.beginPath(); ctx.ellipse(x, y, rx, ry, rot, 0, Math.PI * 2); }
function line(x1, y1, x2, y2, c = INK, lw = 8) { ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.lineWidth = lw * (LW > 0 ? LW : 0.6); ctx.strokeStyle = c; ctx.lineCap = 'round'; ctx.stroke(); }
function save(fn) { ctx.save(); fn(); ctx.restore(); }
function text(s, x, y, size, color = '#fff', font = 'Fredoka', stroke = INK, lw = 10, align = 'center') {
  ctx.font = `700 ${size}px ${font}`; ctx.textAlign = align; ctx.textBaseline = 'middle';
  if (stroke) { ctx.lineWidth = lw; ctx.strokeStyle = stroke; ctx.lineJoin = 'round'; ctx.strokeText(s, x, y); }
  ctx.fillStyle = color; ctx.fillText(s, x, y);
}

// ---------- backgrounds ----------
function sky(top, bot) { const g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, top); g.addColorStop(1, bot); ctx.fillStyle = g; ctx.fillRect(-200, -200, W + 400, H + 400); }
function cloud(x, y, s, c = '#ffffff') {
  save(() => {
    ctx.translate(x, y); ctx.scale(s, s);
    ctx.beginPath();
    [[-90, 10, 60], [-30, -25, 75], [45, -10, 65], [100, 15, 50], [10, 25, 70]].forEach(([a, b, r]) => { ctx.moveTo(a + r, b); ctx.arc(a, b, r, 0, Math.PI * 2); });
    ctx.fillStyle = INK; ctx.save(); ctx.translate(0, 6); ctx.globalAlpha = 0.12; ctx.fill(); ctx.restore();
    ctx.lineWidth = 14 / s; ctx.strokeStyle = INK; ctx.stroke();
    ctx.fillStyle = c; ctx.fill();
  });
}
function clouds(t, speed, seed, n = 6, alpha = 1) {
  const r = rnd(seed);
  for (let i = 0; i < n; i++) {
    const y = r() * H * 0.9, s = 0.6 + r() * 0.9, x0 = r() * (W + 600);
    const x = ((x0 - t * speed * s) % (W + 600) + (W + 600)) % (W + 600) - 300;
    cloud(x, y, s);
  }
}
function sunburst(cx, cy, t, c1, c2, n = 16) {
  ctx.fillStyle = c1; ctx.fillRect(-200, -200, W + 400, H + 400);
  ctx.fillStyle = c2;
  for (let i = 0; i < n; i++) {
    const a = t * 0.15 + i * Math.PI * 2 / n;
    ctx.beginPath(); ctx.moveTo(cx, cy); ctx.arc(cx, cy, 3000, a, a + Math.PI / n); ctx.fill();
  }
}
function speedLines(t, c = 'rgba(255,255,255,0.7)') {
  const r = rnd(7);
  for (let i = 0; i < 18; i++) {
    const y = r() * H, len = 200 + r() * 300, x = ((r() * 2000 - t * 2400 * (0.6 + r())) % 2000 + 2000) % 2000 - 400;
    line(x, y, x + len, y, c, 6 + r() * 6);
  }
}

// ---------- the plane (original flat design) ----------
// origin = fuselage centre. opts: win 'square'|'round', crack 0..1, split 0..1, puff 0..1 (inflate), stress 0..1
function plane(x, y, s, o = {}) {
  save(() => {
    ctx.translate(x, y); ctx.scale(s, s); ctx.rotate(o.rot || 0);
    const L = 760, R = 70, sp = (o.split || 0);
    const halves = sp > 0 ? [[-1, -sp * 120, sp * 0.35], [1, sp * 120, -sp * 0.5]] : [[0, 0, 0]];
    for (const [side, dx, dr] of halves) save(() => {
      ctx.translate(dx, sp * 40 * Math.abs(side)); ctx.rotate(dr);
      if (side) { ctx.beginPath(); if (side < 0) ctx.rect(-1000, -600, 1000 + 20, 1200); else ctx.rect(20, -600, 1000, 1200); ctx.clip(); }
      const puff = 1 + 0.18 * (o.puff || 0);
      // far wing
      ctx.beginPath(); ctx.moveTo(-40, -20); ctx.lineTo(110, -150); ctx.lineTo(170, -150); ctx.lineTo(120, -20); ctx.closePath(); path('#b9c6d8');
      // tail
      ctx.beginPath(); ctx.moveTo(L / 2 - 150, -R * puff + 10); ctx.lineTo(L / 2 + 10, -R - 170); ctx.lineTo(L / 2 + 70, -R - 170); ctx.lineTo(L / 2 + 40, -10); ctx.closePath(); path('#2f6fd6');
      // fuselage
      ctx.beginPath(); ctx.moveTo(-L / 2, -R * puff); ctx.lineTo(L / 2, -R * 0.75 * puff);
      ctx.quadraticCurveTo(L / 2 + 70, -R * 0.4, L / 2 + 80, -5); ctx.quadraticCurveTo(L / 2 + 70, R * 0.6, L / 2 - 20, R * puff);
      ctx.lineTo(-L / 2, R * puff); ctx.bezierCurveTo(-L / 2 - 110, R * puff, -L / 2 - 150, -R * 0.2, -L / 2, -R * puff); ctx.closePath();
      path('#f4f6fb');
      // stripe
      save(() => { ctx.clip(); ctx.fillStyle = '#2f6fd6'; ctx.fillRect(-L, R * 0.35 * puff, 2 * L, 22); ctx.fillStyle = '#ffd34d'; ctx.fillRect(-L, R * 0.35 * puff + 22, 2 * L, 8); });
      ctx.beginPath(); ctx.moveTo(-L / 2, -R * puff); ctx.lineTo(L / 2, -R * 0.75 * puff);
      ctx.quadraticCurveTo(L / 2 + 70, -R * 0.4, L / 2 + 80, -5); ctx.quadraticCurveTo(L / 2 + 70, R * 0.6, L / 2 - 20, R * puff);
      ctx.lineTo(-L / 2, R * puff); ctx.bezierCurveTo(-L / 2 - 110, R * puff, -L / 2 - 150, -R * 0.2, -L / 2, -R * puff); ctx.closePath(); path(null);
      // cockpit
      ctx.beginPath(); ctx.moveTo(-L / 2 - 40, -R * 0.45); ctx.quadraticCurveTo(-L / 2 - 10, -R * 0.85, -L / 2 + 40, -R * 0.75); ctx.lineTo(-L / 2 + 40, -R * 0.3); ctx.closePath(); path('#7fd3ff', INK, 6);
      // windows
      for (let i = 0; i < 9; i++) {
        const wx = -L / 2 + 110 + i * 66, wy = -R * 0.2;
        if (o.win === 'round') { ell(wx, wy, 17, 21); path('#7fd3ff', INK, 5); }
        else { rrect(wx - 19, wy - 19, 38, 38, 3); path('#7fd3ff', INK, 5); }
      }
      // near wing + engines (in wing root, like early jets)
      ctx.beginPath(); ctx.moveTo(-60, 20); ctx.lineTo(160, 210); ctx.lineTo(230, 210); ctx.lineTo(130, 20); ctx.closePath(); path('#d6dfeb');
      ell(20, 45, 60, 22); path('#9fb0c6', INK, 6); circle(-38, 45, 14); path('#3a3550', INK, 4);
      // cracks
      if (o.crack > 0) save(() => {
        const k = o.crack; ctx.strokeStyle = INK; ctx.lineWidth = 6; ctx.lineCap = 'round';
        const cx = 20, cy = -R * 0.2 - 19;
        ctx.beginPath(); ctx.moveTo(cx, cy);
        const pts = [[10, -14], [-6, -22], [12, -34], [-4, -46], [8, -60]];
        pts.forEach(([a, b], i) => { if (i < k * pts.length) ctx.lineTo(cx + a, cy + b); });
        ctx.moveTo(cx, R * 0.6);
        [[-8, 0], [6, -16], [-10, -26], [4, -40]].forEach(([a, b], i) => { if (i < k * 4) ctx.lineTo(cx + a, R * 0.6 + b); });
        ctx.stroke();
      });
    });
    if (o.trail) { // engine exhaust lines
      ctx.globalAlpha = 0.6; for (let i = 0; i < 3; i++) line(L / 2 + 120 + i * 30, -10 + i * 30 - 30, L / 2 + 400 + i * 50, -10 + i * 30 - 30, '#ffffff', 10); ctx.globalAlpha = 1;
    }
  });
}

// ---------- characters: Luma bean cast (original) ----------
// origin = feet; height ~ 330*s
const CAST = window.CAST = {
  cap: { body: '#3b5bdb', belly: '#5c7cfa', hat: 'pilot' },     // Captain Bo
  pip: { body: '#ff8a3d', belly: '#ffb27a', hat: 'hard', glasses: true }, // engineer Pip
  kid: { body: '#20c997', belly: '#63e6be', hat: 'none' },      // passenger Noor
};
// body outlines (origin = feet, top ~ -320). shape: bean | blob | box | tall | pear | drop | bot
function bodyShape(sh) {
  ctx.beginPath();
  if (sh === 'blob') { ctx.ellipse(0, -160, 125, 160, 0, 0, Math.PI * 2); }
  else if (sh === 'box') { ctx.roundRect(-105, -320, 210, 300, 28); }
  else if (sh === 'bot') { ctx.roundRect(-100, -320, 200, 300, 6); }
  else if (sh === 'tall') { ctx.roundRect(-72, -340, 144, 320, 72); }
  else if (sh === 'pear') { ctx.moveTo(-70, -30); ctx.bezierCurveTo(-150, -60, -130, -200, -55, -240); ctx.bezierCurveTo(-60, -330, 60, -330, 55, -240); ctx.bezierCurveTo(130, -200, 150, -60, 70, -30); ctx.bezierCurveTo(40, -5, -40, -5, -70, -30); }
  else if (sh === 'drop') { ctx.moveTo(0, -360); ctx.bezierCurveTo(60, -260, 130, -180, 120, -110); ctx.bezierCurveTo(110, -20, -110, -20, -120, -110); ctx.bezierCurveTo(-130, -180, -60, -260, 0, -360); }
  else { ctx.moveTo(-90, -40); ctx.bezierCurveTo(-110, -150, -110, -300, 0, -320); ctx.bezierCurveTo(110, -300, 110, -150, 90, -40); ctx.bezierCurveTo(70, -5, -70, -5, -90, -40); }
  ctx.closePath();
}
// name: a CAST key, or an object {body, belly, hat, glasses, hair}. hat: pilot|hard|crown|grad|beanie|chef|none; hair: color for a tuft (default body)
function bean(name, x, y, s, o = {}) {
  const C = typeof name === 'string' ? CAST[name] : name, t = o.t || 0, seed = o.seed || (typeof name === 'string' ? name.length : 3);
  const bob = Math.sin(t * 6 + seed) * 4 * (o.bounce ?? 1) + (o.hop ? -Math.abs(Math.sin(t * 9)) * 40 : 0);
  const sq = 1 + Math.sin(t * 6 + seed) * 0.015;
  save(() => {
    ctx.translate(x, y); ctx.scale(s * (o.flip ? -1 : 1), s); ctx.rotate(o.tilt || 0);
    // shadow
    ell(0, 4, 110, 18); ctx.fillStyle = 'rgba(30,20,50,0.18)'; ctx.fill();
    ctx.translate(0, bob);
    // feet
    ell(-42, -8, 34, 18); path('#3a2a44'); ell(42, -8, 34, 18); path('#3a2a44');
    ctx.scale(1 / sq, sq);
    // arms behind
    const arm = (side, ang) => {
      const sx = side * 82, sy = -150; const a = (ang ?? 20) * Math.PI / 180;
      const hx = sx + side * Math.sin(a) * 95, hy = sy + Math.cos(a) * 95;
      line(sx, sy, hx, hy, INK, 26); line(sx, sy, hx, hy, C.body, 14); circle(hx, hy, 19); path('#fff3e6', INK, 6);
    };
    arm(-1, o.la); arm(1, o.ra);
    // body (bean)
    bodyShape(C.shape || LOOK.shape || 'bean'); path(C.body, INK, 9);
    if (C.pattern === 'stripes') save(() => { bodyShape(C.shape || LOOK.shape || 'bean'); ctx.clip(); for (let yy = -300; yy < 0; yy += 46) { ctx.fillStyle = C.belly; ctx.globalAlpha = 0.45; ctx.fillRect(-140, yy, 280, 18); } });
    if (C.pattern === 'spots') save(() => { bodyShape(C.shape || LOOK.shape || 'bean'); ctx.clip(); const r = rnd(5); ctx.fillStyle = C.belly; for (let i = 0; i < 9; i++) { circle(-90 + r() * 180, -300 + r() * 260, 10 + r() * 14); ctx.fill(); } });
    ell(0, -95, 55, 45); ctx.fillStyle = C.belly; ctx.fill();
    // face
    const lx = (o.look || 0) * 10, ex = 34, ey = -225;
    const blink = o.blink ?? ((t * 1.0 + seed * 0.37) % 3.2 < 0.12);
    const eyes = o.eyes || 'normal';
    for (const sd of [-1, 1]) {
      const cx = sd * ex;
      if (blink || eyes === 'happy') { ctx.beginPath(); ctx.arc(cx, ey + 6, 18, Math.PI * 1.1, Math.PI * 1.9); path(null, INK, 7); continue; }
      if ((C.eyes || LOOK.eyes) === 'dots') { circle(cx + lx, ey + 4, eyes === 'wide' ? 15 : 11); ctx.fillStyle = INK; ctx.fill(); continue; }
      if ((C.eyes || LOOK.eyes) === 'sleepy') { ell(cx, ey + 4, 24, 16); path('#ffffff', INK, 6); ctx.fillStyle = C.body; ctx.fillRect(cx - 28, ey - 16, 56, 14); circle(cx + lx, ey + 8, 8); ctx.fillStyle = INK; ctx.fill(); continue; }
      const r = eyes === 'wide' ? 30 : 24;
      ell(cx, ey, r * 0.85, r); path('#ffffff', INK, 6);
      circle(cx + lx + (eyes === 'wide' ? 0 : 3 * sd * 0), ey + 4, eyes === 'wide' ? 9 : 11); ctx.fillStyle = INK; ctx.fill();
      circle(cx + lx + 4, ey - 2, 4); ctx.fillStyle = '#fff'; ctx.fill();
    }
    // brows
    const br = o.brow || 0; // -1 angry/worried, 1 raised
    for (const sd of [-1, 1]) line(sd * (ex - 18), ey - 40 - br * 10 + (o.worry ? sd * 0 : 0), sd * (ex + 16), ey - 40 - br * 10 - (o.worry ? -8 : 4) * (eyes === 'wide' ? 1.5 : 1) * (o.worry ? 1 : 0) + (o.angry ? 10 : 0), INK, 7);
    if (C.glasses && eyes !== 'happy' && !blink) { for (const sd of [-1, 1]) { circle(sd * ex, ey, 34); path(null, INK, 6); } line(-ex + 34, ey, ex - 34, ey, INK, 6); }
    // cheeks
    ctx.fillStyle = 'rgba(255,120,150,0.45)'; ell(-62, ey + 40, 16, 9); ctx.fill(); ell(62, ey + 40, 16, 9); ctx.fill();
    // mouth
    const m = o.mouth || 'smile', my = ey + 52, talk = o.talk ? (0.5 + 0.5 * Math.sin(t * 28)) : 0;
    if (m === 'smile' && !talk) { ctx.beginPath(); ctx.arc(0, my - 14, 22, 0.15 * Math.PI, 0.85 * Math.PI); path(null, INK, 7); }
    else if (m === 'grin' || (m === 'smile' && talk)) { ctx.beginPath(); ctx.moveTo(-28, my - 4); ctx.quadraticCurveTo(0, my + 26 + talk * 10, 28, my - 4); ctx.closePath(); path('#7a1f3d', INK, 6); }
    else if (m === 'o') { ell(0, my + 2, 13 + talk * 4, 18 + talk * 6); path('#7a1f3d', INK, 6); }
    else if (m === 'frown') { ctx.beginPath(); ctx.arc(0, my + 14, 20, 1.15 * Math.PI, 1.85 * Math.PI); path(null, INK, 7); }
    else if (m === 'flat') line(-18, my, 18, my, INK, 7);
    // hats
    if (C.hat === 'pilot') {
      ctx.beginPath(); ctx.moveTo(-80, -300); ctx.quadraticCurveTo(0, -370, 80, -300); ctx.lineTo(70, -282); ctx.lineTo(-70, -282); ctx.closePath(); path('#1d2b64', INK, 8);
      ctx.beginPath(); ctx.moveTo(-72, -284); ctx.quadraticCurveTo(-110, -270, -30, -268); ctx.lineTo(70, -282); path('#111', INK, 6);
      circle(0, -312, 13); path('#ffd34d', INK, 5);
    } else if (C.hat === 'hard') {
      ctx.beginPath(); ctx.arc(0, -292, 78, Math.PI, 0); ctx.closePath(); path('#ffd34d', INK, 8);
      rrect(-100, -300, 200, 18, 9); path('#ffd34d', INK, 7); line(0, -368, 0, -300, INK, 5);
    } else if (C.hat === 'crown') {
      ctx.beginPath(); ctx.moveTo(-60, -300); ctx.lineTo(-70, -370); ctx.lineTo(-30, -335); ctx.lineTo(0, -385); ctx.lineTo(30, -335); ctx.lineTo(70, -370); ctx.lineTo(60, -300); ctx.closePath(); path('#ffd43b', INK, 7);
      circle(0, -320, 9); path('#ff6b6b', INK, 4);
    } else if (C.hat === 'grad') {
      ctx.beginPath(); ctx.moveTo(-120, -335); ctx.lineTo(0, -380); ctx.lineTo(120, -335); ctx.lineTo(0, -295); ctx.closePath(); path('#212529', INK, 7);
      line(90, -335, 105, -275, '#ffd43b', 6);
    } else if (C.hat === 'beanie') {
      ctx.beginPath(); ctx.arc(0, -295, 80, Math.PI, 0); ctx.closePath(); path(C.hatColor || '#e64980', INK, 8);
      rrect(-88, -305, 176, 30, 14); path(C.hatColor || '#e64980', INK, 7); circle(0, -380, 18); path('#fff', INK, 6);
    } else if (C.hat === 'chef') {
      rrect(-60, -350, 120, 60, 10); path('#fff', INK, 7); circle(-45, -365, 38); path('#fff', INK, 7); circle(45, -365, 38); path('#fff', INK, 7); circle(0, -385, 42); path('#fff', INK, 7);
    } else { // tuft
      ctx.beginPath(); ctx.moveTo(-14, -318); ctx.quadraticCurveTo(-4, -360, 10, -345); ctx.quadraticCurveTo(6, -330, 14, -318); path(C.hair || C.body, INK, 6);
    }
    if (o.prop === 'pointer') { const a = (o.ra ?? 20) * Math.PI / 180; const hx = 82 + Math.sin(a) * 95, hy = -150 + Math.cos(a) * 95; line(hx, hy, hx + Math.sin(a) * 120, hy + Math.cos(a) * 120, '#8b5a2b', 10); }
  });
}

// ---------- props ----------
function windowCloseup(cx, cy, size, kind, o = {}) {
  const t = o.t || 0;
  // fuselage skin
  save(() => {
    ctx.translate(cx, cy);
    rrect(-size * 0.95, -size * 0.95, size * 1.9, size * 1.9, 60); path('#e9eef6', INK, 10);
    for (let i = -2; i <= 2; i++) { circle(-size * 0.8, i * size * 0.35, 8); path('#c4cedc', INK, 3); circle(size * 0.8, i * size * 0.35, 8); path('#c4cedc', INK, 3); }
    const r = kind === 'round' ? size * 0.5 : size * 0.06;
    rrect(-size * 0.5, -size * 0.6, size, size * 1.2, kind === 'round' ? size * 0.5 : r);
    const g = ctx.createLinearGradient(0, -size * 0.6, 0, size * 0.6); g.addColorStop(0, '#5fb7ff'); g.addColorStop(1, '#c9ecff');
    path(g, INK, 12);
    save(() => { ctx.clip(); cloud(-size * 0.2 + ((t * 60) % (size * 1.6)) - size * 0.4, size * 0.2, 0.7); });
    // frame
    rrect(-size * 0.58, -size * 0.68, size * 1.16, size * 1.36, kind === 'round' ? size * 0.58 : size * 0.1); path(null, '#9aa8bb', 14);
    if (o.cracks > 0) {
      const k = o.cracks, corners = [[-1, -1], [1, -1], [1, 1], [-1, 1]];
      ctx.lineCap = 'round';
      corners.forEach(([sx, sy], ci) => {
        const x0 = sx * size * 0.58, y0 = sy * size * 0.68, r = rnd(ci + 3);
        ctx.beginPath(); ctx.moveTo(x0, y0); let x = x0, y = y0;
        for (let j = 0; j < 5 * k; j++) { x += sx * (20 + r() * 30); y += sy * (10 + r() * 30) * (r() > 0.5 ? 1 : -0.4) + sy * 15; ctx.lineTo(x, y); }
        ctx.lineWidth = 7; ctx.strokeStyle = INK; ctx.stroke();
      });
    }
    if (o.stress > 0) stressLines(size, kind, o.stress, t);
  });
}
function stressLines(size, kind, k, t) {
  // flow lines going around the window; concentrate at corners if square
  ctx.lineCap = 'round';
  for (let i = 0; i < 7; i++) {
    const off = size * (0.7 + i * 0.09);
    const flow = (t * 120 + i * 37) % 80;
    ctx.setLineDash([40, 40]); ctx.lineDashOffset = -flow;
    ctx.beginPath();
    if (kind === 'round') { ctx.ellipse(0, 0, off * 0.82, off * 1.0, 0, 0, Math.PI * 2); }
    else { ctx.roundRect(-off * 0.82, -off, off * 1.64, off * 2, 8); }
    ctx.lineWidth = 6; ctx.strokeStyle = kind === 'round' ? `rgba(50,200,120,${0.8 * k})` : `rgba(240,70,70,${0.8 * k})`; ctx.stroke();
  }
  ctx.setLineDash([]);
  if (kind !== 'round') {
    const p = 0.6 + 0.4 * Math.sin(t * 12);
    [[-1, -1], [1, -1], [1, 1], [-1, 1]].forEach(([sx, sy]) => {
      const g = ctx.createRadialGradient(sx * size * 0.58, sy * size * 0.68, 0, sx * size * 0.58, sy * size * 0.68, 110 * p);
      g.addColorStop(0, `rgba(255,60,40,${0.95 * k})`); g.addColorStop(1, 'rgba(255,60,40,0)');
      ctx.fillStyle = g; circle(sx * size * 0.58, sy * size * 0.68, 110 * p); ctx.fill();
    });
  }
}
function badge(s, x, y, color, size = 80, rot = 0) { save(() => { ctx.translate(x, y); ctx.rotate(rot); text(s, 0, 0, size, color, 'Fredoka', INK, 14); }); }
function sparkle(x, y, r, t) { save(() => { ctx.translate(x, y); ctx.rotate(t * 2); ctx.scale(0.6 + 0.4 * Math.sin(t * 8), 0.6 + 0.4 * Math.sin(t * 8)); ctx.beginPath(); for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4, rr = i % 2 ? r * 0.35 : r; ctx.lineTo(Math.cos(a) * rr, Math.sin(a) * rr); } ctx.closePath(); path('#ffe066', INK, 5); }); }
function heart(x, y, s) { save(() => { ctx.translate(x, y); ctx.scale(s, s); ctx.beginPath(); ctx.moveTo(0, 30); ctx.bezierCurveTo(-70, -20, -35, -75, 0, -40); ctx.bezierCurveTo(35, -75, 70, -20, 0, 30); path('#ff4d6d', INK, 7); }); }
function arrow(x1, y1, x2, y2, c, lw = 16) { line(x1, y1, x2, y2, INK, lw + 10); line(x1, y1, x2, y2, c, lw); const a = Math.atan2(y2 - y1, x2 - x1); save(() => { ctx.translate(x2, y2); ctx.rotate(a); ctx.beginPath(); ctx.moveTo(30, 0); ctx.lineTo(-14, -26); ctx.lineTo(-14, 26); ctx.closePath(); path(c, INK, 6); }); }

// speech/thought bubble with text (lines split by \n); tail points to (tx, ty)
function bubble(str, x, y, tx, ty, o = {}) {
  const size = o.size || 60, ls = str.split('\n'); ctx.font = `700 ${size}px Fredoka`;
  const w = Math.max(...ls.map(l => ctx.measureText(l).width)) + 80, h = ls.length * size * 1.15 + 50;
  ctx.beginPath(); ctx.moveTo(x - 30, y + h / 2 - 10); ctx.lineTo(tx, ty); ctx.lineTo(x + 30, y + h / 2 - 10); path(o.fill || '#fff', INK, 8);
  rrect(x - w / 2, y - h / 2, w, h, o.think ? h / 2 : 40); path(o.fill || '#fff', INK, 8);
  ls.forEach((l, i) => text(l, x, y - (ls.length - 1) * size * 0.575 + i * size * 1.15, size, o.color || INK, 'Fredoka', null));
}
// rounded sign / label board
function sign(str, x, y, o = {}) {
  const size = o.size || 70; ctx.font = `700 ${size}px Fredoka`; const w = ctx.measureText(str).width + 80, h = size * 1.6;
  save(() => { ctx.translate(x, y); ctx.rotate(o.rot || 0); rrect(-w / 2, -h / 2, w, h, o.r ?? 30); path(o.fill || '#fff', INK, 9); text(str, 0, 4, size, o.color || INK, 'Fredoka', null); });
}
// flat ground band from y to bottom (grass, sand, floor...)
function ground(y, color = '#8ce99a') { ctx.fillStyle = color; ctx.fillRect(-200, y, W + 400, H - y + 200); line(-200, y, W + 200, y, INK, 8); }
// plain room wall + floor
function room(wall = '#ffe8cc', floor = '#d9a066', floorY = 1450) { ctx.fillStyle = wall; ctx.fillRect(-200, -200, W + 400, H + 400); ground(floorY, floor); }
// progress ring / timer (k 0..1)
function ring(x, y, r, k, c = '#40c057') { circle(x, y, r); path('#fff', INK, 10); ctx.beginPath(); ctx.arc(x, y, r - 18, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * clamp(k)); path(null, c, 24); }

// ---------- scenes: SCENES.name = (u, k, d, t) => {...}; u = seconds into the line, k = 0..1 progress, d = line duration, t = global time ----------
const SCENES = window.SCENES = {
  outro(u, k, d, t) {
    const oc = LOOK.cast || ['cap', 'pip', 'kid'];
    sunburst(W / 2, 800, t, LOOK.pal ? PAL.bg1 : '#ffc9de', LOOK.pal ? PAL.bg2 : '#ffdeeb', 18);
    for (let i = 0; i < 6; i++) heart(140 + i * 160, 1150 - ((u * 160 + i * 200) % 900), 0.8 + 0.2 * Math.sin(t * 5 + i));
    save(() => { const p = backOut(k * 4); ctx.translate(W / 2, 470); ctx.scale(p, p); rrect(-300, -90, 600, 180, 90); path(LOOK.pal ? PAL.d : '#ff4d6d', INK, 10); text('+ FOLLOW', 0, 4, 90, '#fff', 'Fredoka', null); });
    bean(oc[0], 290, 1795, 1.22, { t, eyes: 'happy', mouth: 'grin', ra: 160 + Math.sin(t * 9) * 20, la: 20 });
    if (oc[1]) bean(oc[1], 560, 1795, 1.15, { t, eyes: 'happy', mouth: 'grin', la: 160 + Math.sin(t * 9 + 1) * 20, ra: 20, seed: 4 });
    if (oc[2]) bean(oc[2], 830, 1795, 1.02, { t, eyes: 'normal', mouth: 'grin', la: 170, ra: 170, hop: true, seed: 2 });
  },
};

// ---------- subtitles (LOOK.sub: classic | box | color | lower | serif | tilt) ----------
function subtitle(t) {
  if (!DATA) return;
  const ch = DATA.chunks.find(c => t >= c.t0 && t < c.t1 + 0.05);
  if (!ch) return;
  const st = LOOK.sub || 'classic', hotC = DATA.hotColor || '#ffe066';
  const age = t - ch.t0, sc = lerp(0.82, 1, backOut(clamp(age / 0.12)));
  const font = st === 'serif' ? 'Fredoka' : 'Montserrat', wt = st === 'serif' ? 700 : 900;
  save(() => {
    ctx.translate(W / 2, st === 'lower' ? 1250 : 1200); ctx.scale(sc, sc);
    if (st === 'tilt') ctx.rotate(((Math.round(ch.t0 * 10) % 2) ? 1 : -1) * 0.05);
    let size = st === 'lower' ? 88 : 104; ctx.font = `${wt} ${size}px ${font}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    const s = ch.text;
    while (ctx.measureText(s).width > W * 0.84 && size > 56) { size -= 4; ctx.font = `${wt} ${size}px ${font}`; }
    const w = ctx.measureText(s).width;
    if (st === 'box' || st === 'lower') {
      rrect(-w / 2 - 34, -size * 0.72, w + 68, size * 1.44, st === 'box' ? 26 : size * 0.72);
      ctx.fillStyle = ch.hot ? hotC : (st === 'box' ? '#ffffff' : 'rgba(0,0,0,0.72)'); ctx.fill();
      ctx.fillStyle = ch.hot ? '#111' : (st === 'box' ? '#111' : '#fff'); ctx.fillText(s, 0, 4);
    } else if (st === 'color') {
      ctx.lineJoin = 'round'; ctx.lineWidth = 22; ctx.strokeStyle = ch.hot ? '#000' : '#fff'; ctx.strokeText(s, 0, 0);
      ctx.fillStyle = ch.hot ? hotC : '#111'; ctx.fillText(s, 0, 0);
    } else {
      ctx.lineJoin = 'round'; ctx.lineWidth = 22; ctx.strokeStyle = '#000'; ctx.strokeText(s, 0, 0);
      ctx.fillStyle = ch.hot ? hotC : '#ffffff'; ctx.fillText(s, 0, 0);
    }
  });
}

// ---------- textures (LOOK.texture: none | grain | paper | halftone | scanlines | crt) ----------
let TEX = null;
function makeTexture(kind) {
  const c = document.createElement('canvas'); c.width = 540; c.height = 960; const x = c.getContext('2d');
  if (kind === 'grain' || kind === 'paper') {
    const im = x.createImageData(540, 960);
    for (let i = 0; i < im.data.length; i += 4) { const v = Math.random() * 255; im.data[i] = im.data[i + 1] = im.data[i + 2] = v; im.data[i + 3] = kind === 'paper' ? 30 : 38; }
    x.putImageData(im, 0, 0);
    if (kind === 'paper') { x.globalAlpha = 0.07; for (let i = 0; i < 400; i++) { x.fillStyle = Math.random() > 0.5 ? '#8a6d3b' : '#fff'; x.fillRect(Math.random() * 540, Math.random() * 960, 1 + Math.random() * 30, 1); } }
  } else if (kind === 'halftone') {
    x.fillStyle = 'rgba(0,0,0,0.10)'; for (let yy = 0; yy < 960; yy += 7) for (let xx = (yy / 7 % 2) * 3.5; xx < 540; xx += 7) { x.beginPath(); x.arc(xx, yy, 1.4, 0, 7); x.fill(); }
  } else if (kind === 'scanlines' || kind === 'crt') {
    x.fillStyle = 'rgba(0,0,0,0.16)'; for (let yy = 0; yy < 960; yy += 3) x.fillRect(0, yy, 540, 1);
  }
  return c;
}
function texture(t) {
  const k = LOOK.texture; if (!k || k === 'none') return;
  if (!TEX) TEX = makeTexture(k);
  save(() => {
    if (k === 'paper') { ctx.globalCompositeOperation = 'multiply'; ctx.fillStyle = 'rgba(245,230,200,0.18)'; ctx.fillRect(0, 0, W, H); ctx.globalCompositeOperation = 'source-over'; }
    const j = k === 'grain' ? Math.floor(t * 24) % 4 : 0;
    ctx.drawImage(TEX, -j * 7, -j * 5, W + 40, H + 40);
    if (k === 'crt') { const g = ctx.createRadialGradient(W / 2, H / 2, H * 0.3, W / 2, H / 2, H * 0.7); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(0,0,0,0.45)'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H); }
  });
}

// ---------- camera (LOOK.camera: punch | push | pull | pan | dutch | handheld | pulse | still) ----------
function camera(i, u, k, t) {
  const cam = LOOK.camera || 'punch', side = i % 2 ? 1 : -1;
  let z = 1, rot = Math.sin(t * 0.7) * 0.006, dx = 0, dy = 0;
  if (cam === 'punch') z = (1 + 0.06 * (1 - easeOut(u / 0.35))) * (1 + 0.03 * k);
  else if (cam === 'push') z = 1 + 0.12 * ss(0, 1, k);
  else if (cam === 'pull') z = 1.14 - 0.12 * ss(0, 1, k);
  else if (cam === 'pan') { z = 1.08; dx = side * lerp(-36, 36, ss(0, 1, k)); }
  else if (cam === 'dutch') { z = 1.06 + 0.03 * k; rot = side * 0.045; }
  else if (cam === 'handheld') { z = 1.05; dx = Math.sin(t * 2.1) * 9 + Math.sin(t * 5.3) * 4; dy = Math.cos(t * 1.7) * 8; rot = Math.sin(t * 1.3) * 0.01; }
  else if (cam === 'pulse') z = 1.02 + 0.035 * Math.pow(Math.max(0, Math.sin(t * Math.PI * 2 * (LOOK.bpm || 96) / 60)), 8) + 0.02 * k;
  else rot = 0;
  ctx.translate(W / 2 + dx, H / 2 + dy); ctx.scale(z, z); ctx.rotate(rot); ctx.translate(-W / 2, -H / 2);
}

// ---------- transitions (LOOK.transition: flash | wipe | iris | blinds | cut | fade | glitch) ----------
function transition(i, u, t) {
  if (i === 0) return; const tr = LOOK.transition || 'flash', side = i % 2 ? 1 : -1;
  if (tr === 'flash') { const fl = 1 - clamp(u / 0.12); if (fl > 0) { ctx.fillStyle = `rgba(255,255,255,${fl * 0.8})`; ctx.fillRect(0, 0, W, H); } }
  else if (tr === 'wipe') { const k = clamp(u / 0.28); if (k < 1) { ctx.fillStyle = PAL.a; const x = side > 0 ? lerp(0, W + 200, easeOut(k)) : lerp(W, -200, easeOut(k)); ctx.fillRect(side > 0 ? x : -200, 0, side > 0 ? W + 400 : x + 200, H); } }
  else if (tr === 'iris') { const k = clamp(u / 0.32); if (k < 1) save(() => { ctx.beginPath(); ctx.rect(0, 0, W, H); ctx.arc(W / 2, H * 0.4, easeOut(k) * 1300, 0, 7, true); ctx.fillStyle = PAL.dark; ctx.fill('evenodd'); }); }
  else if (tr === 'blinds') { const k = clamp(u / 0.3); if (k < 1) { ctx.fillStyle = PAL.b; for (let y = 0; y < H; y += 160) ctx.fillRect(0, y, W, 160 * (1 - easeOut(k))); } }
  else if (tr === 'fade') { const k = clamp(u / 0.25); if (k < 1) { ctx.fillStyle = `rgba(0,0,0,${1 - k})`; ctx.fillRect(0, 0, W, H); } }
  else if (tr === 'glitch') { const k = clamp(u / 0.2); if (k < 1) { const r = rnd(i * 13); for (let j = 0; j < 9; j++) { const y = r() * H, h = 20 + r() * 90; ctx.drawImage(cv, 0, y, W, h, (r() - 0.5) * 120 * (1 - k), y, W, h); } ctx.fillStyle = `rgba(255,0,120,${0.18 * (1 - k)})`; ctx.fillRect(0, 0, W, H); } }
}

// ---------- frame ----------
const GRADE = document.createElement('canvas'); GRADE.width = W; GRADE.height = H; const gctx = GRADE.getContext('2d');
window.setData = d => {
  DATA = d; LOOK = d.look || {}; INK = LOOK.ink || '#26182f'; LW = LOOK.lw ?? 1; TEX = null;
  if (LOOK.pal) Object.assign(PAL, LOOK.pal);
};
window.drawFrame = t => {
  const L = DATA.lines; let i = L.findIndex((l, j) => t < (L[j + 1] ? L[j + 1].start : 1e9)); if (i < 0) i = L.length - 1;
  const l = L[i], s0 = l.start, s1 = L[i + 1] ? L[i + 1].start : DATA.total;
  const u = t - s0, d = s1 - s0, k = clamp(u / d);
  ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.clearRect(0, 0, W, H);
  camera(i, u, k, t);
  const fn = SCENES[l.scene]; if (!fn) throw new Error('missing scene: ' + l.scene); fn(u, k, d, t);
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  if (LOOK.grade && LOOK.grade !== 'none') { gctx.clearRect(0, 0, W, H); gctx.drawImage(cv, 0, 0); ctx.clearRect(0, 0, W, H); ctx.filter = LOOK.grade; ctx.drawImage(GRADE, 0, 0); ctx.filter = 'none'; }
  texture(t);
  transition(i, u, t);
  // vignette
  const g = ctx.createRadialGradient(W / 2, H / 2, H * 0.35, W / 2, H / 2, H * 0.75); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, `rgba(0,0,0,${LOOK.vignette ?? 0.25})`); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  subtitle(t);
  // small watermark
  ctx.globalAlpha = 0.55; text('@luma.ne.world', W / 2, 1830, 34, '#fff', 'Fredoka', 'rgba(0,0,0,0.5)', 6); ctx.globalAlpha = 1;
};
