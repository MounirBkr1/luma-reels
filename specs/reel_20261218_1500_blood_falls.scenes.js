// Why Antarctica's Blood Falls is red. Look: mono-accent (black and white, ONE red accent for the "blood" / rust).
// New cast for this reel only: Tusk, a white walrus geologist in a black beanie, and Husk, a grey husky sled dog.
CAST.tusk = { body: PAL.light, belly: PAL.bg2, hat: 'beanie', hatColor: PAL.b, shape: 'pear', glasses: true };
CAST.husk = { body: '#adb5bd', belly: PAL.light, hat: 'none', hair: '#868e96', shape: 'blob', pattern: 'spots' };
const RED = PAL.a;

// ---- helpers ----
function paper(t, tone = PAL.bg1) { // minimal off-white world with faint drifting snow
  ctx.fillStyle = tone; ctx.fillRect(-200, -200, W + 400, H + 400);
  const r = rnd(3);
  for (let i = 0; i < 26; i++) { const x = (r() * W + Math.sin(t + i) * 20), y = (r() * H + t * (30 + r() * 40)) % H; circle(x, y, 3 + r() * 4); ctx.fillStyle = '#ced4da'; ctx.fill(); }
}
function snowGround(y) { ground(y, PAL.light); for (let i = 0; i < 7; i++) line(80 + i * 150, y + 50 + (i % 2) * 40, 150 + i * 150, y + 50 + (i % 2) * 40, '#ced4da', 6); }
// walrus tusks + whiskers on Tusk (call after bean, same x/y/scale)
function tusks(x, y, s, o = {}) {
  save(() => { ctx.translate(x, y + Math.sin((o.t || 0) * 6 + 4) * 4 * s); ctx.scale(s * (o.flip ? -1 : 1), s);
    for (const sd of [-1, 1]) { ctx.beginPath(); ctx.moveTo(sd * 20, -150); ctx.quadraticCurveTo(sd * 30, -100, sd * 14, -70); ctx.lineTo(sd * 6, -150); ctx.closePath(); path('#ffffff', INK, 5); }
    ell(0, -158, 46, 22); path(PAL.bg2, INK, 5);
    for (const sd of [-1, 1]) for (let i = 0; i < 3; i++) line(sd * 40, -160 + i * 8, sd * 85, -170 + i * 14, INK, 3);
  });
}
// husky ears + snout on Husk
function huskEars(x, y, s, o = {}) {
  save(() => { ctx.translate(x, y + Math.sin((o.t || 0) * 6 + 4) * 4 * s); ctx.scale(s * (o.flip ? -1 : 1), s);
    for (const sd of [-1, 1]) { ctx.beginPath(); ctx.moveTo(sd * 40, -300); ctx.lineTo(sd * 95, -390 + (o.perk ? -20 : 0)); ctx.lineTo(sd * 110, -270); ctx.closePath(); path('#868e96', INK, 6); }
    circle(0, -190, 13); ctx.fillStyle = INK; ctx.fill();
    // wagging tail
    save(() => { ctx.translate(115, -80); ctx.rotate(Math.sin((o.t || 0) * 14) * 0.5); ell(40, -30, 50, 20); path('#adb5bd', INK, 6); });
  });
}
// a glacier: big white ice block with blue-grey cracks; flow = 0..1 red waterfall from its face
function glacier(cx, top, w, h, t, flow = 1, o = {}) {
  ctx.beginPath(); ctx.moveTo(cx - w / 2, top + h); ctx.lineTo(cx - w / 2 + 40, top + 40); ctx.lineTo(cx - w / 6, top); ctx.lineTo(cx + w / 5, top + 30); ctx.lineTo(cx + w / 2 - 30, top + 10); ctx.lineTo(cx + w / 2, top + h); ctx.closePath();
  path('#ffffff', INK, 9);
  for (let i = 0; i < 5; i++) line(cx - w / 2 + 60 + i * w / 5, top + 60, cx - w / 2 + 90 + i * w / 5, top + h - 40, '#dee2e6', 6);
  for (let i = 0; i < 4; i++) line(cx - w / 2 + 30, top + 90 + i * h / 4.5, cx + w / 2 - 30, top + 110 + i * h / 4.5, '#e9ecef', 5);
  if (flow > 0) {
    const fx = cx + (o.fx || 0), fy = top + h * 0.45, len = (h * 0.55 + 120) * flow;
    save(() => { // waterfall with moving streaks
      ctx.beginPath(); ctx.moveTo(fx - 40, fy); ctx.quadraticCurveTo(fx - 70, fy + len * 0.6, fx - 110, fy + len); ctx.lineTo(fx + 110, fy + len); ctx.quadraticCurveTo(fx + 60, fy + len * 0.6, fx + 40, fy); ctx.closePath();
      path(RED, INK, 7); ctx.clip();
      for (let i = 0; i < 8; i++) { const yy = fy + ((t * 300 + i * 90) % (len + 60)); line(fx - 60 + i * 16, yy, fx - 64 + i * 16, yy + 40, '#ff8a65', 6); }
    });
    if (flow > 0.6) { ell(fx, top + h + 40, 220 * flow, 50); path(RED, INK, 7); }
  }
}

Object.assign(SCENES, {
  hook(u, k, d, t) {
    paper(t); snowGround(1360);
    const z = lerp(1.25, 1, easeOut(k));
    save(() => { ctx.translate(W / 2, 700); ctx.scale(z, z); ctx.translate(-W / 2, -700);
      glacier(W / 2, 330, 900, 700, t, ss(0.2, 0.8, k));
      // drip drops
      for (let i = 0; i < 3; i++) { const yy = 690 + ((t * 260 + i * 140) % 420); circle(W / 2 - 160 + i * 160, yy, 16); path(RED, INK, 5); }
    });
    if (k > 0.55) badge('!!', 900, 320, RED, 150, 0.15);
    bean('husk', 540, 1795, 1.2, { t, eyes: 'wide', mouth: 'o', la: 160, ra: 160, bounce: 2 }); huskEars(540, 1795, 1.2, { t, perk: true });
  },
  falls(u, k, d, t) {
    paper(t, PAL.bg2);
    // wide shot: valley, tiny glacier face, huge red fall
    ctx.beginPath(); ctx.moveTo(-100, 1060); ctx.lineTo(200, 600); ctx.lineTo(420, 760); ctx.lineTo(700, 480); ctx.lineTo(1180, 900); ctx.lineTo(1180, 1060); ctx.closePath(); path('#ffffff', INK, 8);
    glacier(W / 2, 260, 980, 660, t, 1, { fx: 0 });
    const pop = backOut(clamp(k * 3));
    save(() => { ctx.translate(W / 2 + 290, 200); ctx.rotate(0.08); ctx.scale(pop, pop); rrect(-150, -55, 300, 110, 20); path(PAL.light, INK, 8); text('RED?!', 0, 6, 72, RED, 'Fredoka', null); });
    bean('tusk', 760, 1795, 1.22, { t, eyes: 'wide', mouth: 'o', ra: 150, la: 20, look: -1, flip: true }); tusks(760, 1795, 1.22, { t, flip: true });
    bean('husk', 280, 1795, 1.05, { t, eyes: 'wide', mouth: 'o', la: 160, ra: 40, look: 1 }); huskEars(280, 1795, 1.05, { t });
  },
  explorers(u, k, d, t) {
    paper(t);
    // 1911 calendar
    save(() => { ctx.translate(250, 420); ctx.rotate(-0.06); rrect(-150, -150, 300, 300, 20); path(PAL.light, INK, 8); rrect(-150, -150, 300, 80, [20, 20, 0, 0]); path(PAL.b, INK, 8); text('YEAR', 0, -108, 44, '#fff', 'Fredoka', null); text('1911', 0, 30, 96, INK, 'Fredoka', null); });
    // magnifier over red patch -> "algae"
    const mx = lerp(1200, 740, easeOut(clamp(k * 2))), my = 560;
    ell(740, 640, 180, 60); path(RED, INK, 6);
    save(() => { circle(mx, my, 130); path('rgba(255,255,255,0.35)', INK, 14); line(mx + 92, my + 92, mx + 200, my + 210, INK, 28); });
    if (k > 0.55) { for (let i = 0; i < 6; i++) { const a = i * 1.05 + t, r = 70; circle(mx + Math.cos(a) * r * 0.6, my + Math.sin(a) * r * 0.4, 14); path(RED, INK, 4); } bubble('ALGAE!', 760, 860, 700, 1000, { size: 64 }); }
    bean('tusk', 600, 1795, 1.3, { t, eyes: 'normal', brow: 1, mouth: k > 0.55 ? 'grin' : 'smile', ra: 120, la: 40, talk: true, flip: true }); tusks(600, 1795, 1.3, { t, flip: true });
  },
  wrong(u, k, d, t) {
    ctx.fillStyle = PAL.dark; ctx.fillRect(-200, -200, W + 400, H + 400);
    const sh = Math.sin(u * 60) * 12 * (1 - ss(0, 0.4, k));
    // giant X stamp
    save(() => { ctx.translate(W / 2 + sh, 560); const p = backOut(clamp(k * 4)); ctx.scale(p, p); ctx.rotate(-0.1);
      text('ALGAE', 0, 0, 150, '#495057', 'Fredoka', null); line(-300, -120, 300, 120, RED, 34); line(300, -120, -300, 120, RED, 34); });
    // arrow down to "under the glacier"
    if (k > 0.45) { const a = ss(0.45, 0.8, k); arrow(W / 2, 760, W / 2, 760 + 230 * a, '#ffffff', 16); text('UNDER THE ICE', W / 2, 1050, 60, '#ffffff', 'Fredoka', null); }
    bean('tusk', 540, 1795, 1.3, { t, eyes: 'wide', mouth: 'frown', worry: true, la: 170, ra: 170, bounce: 3 }); tusks(540, 1795, 1.3, { t });
  },
  lake(u, k, d, t) {
    // cross-section: glacier on top, dark lake below
    paper(t);
    const z = lerp(1, 1.12, k);
    save(() => { ctx.translate(W / 2, 640); ctx.scale(z, z); ctx.translate(-W / 2, -640);
      rrect(60, 200, W - 120, 420, 10); path('#ffffff', INK, 9);
      for (let i = 0; i < 6; i++) line(80, 250 + i * 60, W - 80, 260 + i * 60, '#e9ecef', 6);
      rrect(60, 620, W - 120, 420, 10); path('#adb5bd', INK, 9); // rock
      const lk = ss(0, 0.5, k);
      ell(W / 2, 760, 360 * lk + 1, 110 * lk + 1); path(PAL.bg2, INK, 8);
      save(() => { ell(W / 2, 760, 360 * lk + 1, 110 * lk + 1); ctx.clip(); for (let i = 0; i < 6; i++) line(W / 2 - 320 + i * 120 + Math.sin(t * 2 + i) * 20, 740, W / 2 - 250 + i * 120 + Math.sin(t * 2 + i) * 20, 740, '#868e96', 6); });
      // lock / timer
      if (k > 0.45) { const n = Math.floor(lerp(1, 1000000, Math.pow(ss(0.45, 1, k), 2))); rrect(W / 2 - 280, 900, 560, 100, 24); path(PAL.dark, INK, 6); text(n.toLocaleString('en-US') + ' YRS', W / 2, 952, 56, '#ffffff', 'Fredoka', null); }
    });
    bean('husk', 300, 1795, 1.12, { t, eyes: 'wide', mouth: 'o', la: 30, ra: 150, look: 1 }); huskEars(300, 1795, 1.12, { t });
    bean('tusk', 800, 1795, 1.15, { t, eyes: 'normal', mouth: 'smile', talk: true, ra: 160, prop: 'pointer', flip: true }); tusks(800, 1795, 1.15, { t, flip: true });
  },
  salty(u, k, d, t) {
    paper(t, PAL.bg2);
    // split screen: SEA vs LAKE salt shakers; thermometer that never freezes
    line(W / 2, 200, W / 2, 1060, INK, 6);
    text('SEA', W / 4, 260, 70, INK, 'Fredoka', null); text('LAKE', W * 3 / 4, 260, 70, RED, 'Fredoka', null);
    const shaker = (x, n, s) => { save(() => { ctx.translate(x, 560 + Math.sin(t * 10 + x) * 14); ctx.rotate(Math.sin(t * 8 + x) * 0.25); rrect(-70 * s, -120 * s, 140 * s, 240 * s, 30 * s); path('#ffffff', INK, 7); rrect(-70 * s, -150 * s, 140 * s, 50 * s, 14 * s); path('#adb5bd', INK, 6); for (let i = 0; i < 3; i++) circle(-30 * s + i * 30 * s, -126 * s, 6 * s); ctx.fillStyle = INK; ctx.fill(); });
      const r = rnd(x); for (let i = 0; i < n; i++) { const yy = 720 + ((t * 200 + r() * 300) % 280); circle(x - 60 + r() * 120, yy, 6); ctx.fillStyle = INK; ctx.fill(); } };
    shaker(W / 4, 10, 0.8);
    const p2 = backOut(clamp(k * 3)); save(() => { ctx.translate(W * 3 / 4, 0); ctx.scale(p2, 1); ctx.translate(-W * 3 / 4, 0); shaker(W * 3 / 4 - 60, 14, 0.8); shaker(W * 3 / 4 + 70, 14, 0.8); });
    if (k > 0.5) { badge('x2+', W * 3 / 4, 960, RED, 110, -0.1);
      // thermometer + no-ice sign
      rrect(80, 820, 60, 220, 30); path('#ffffff', INK, 6); rrect(95, 900 - Math.sin(t * 3) * 10, 30, 130, 15); path(RED, null); circle(110, 1040, 40); path(RED, INK, 6); text('NO ICE', 330, 960, 54, INK, 'Fredoka', null); }
    bean('tusk', 540, 1795, 1.25, { t, eyes: k > 0.5 ? 'wide' : 'normal', mouth: k > 0.5 ? 'o' : 'smile', la: 150, ra: 150 }); tusks(540, 1795, 1.25, { t });
  },
  iron(u, k, d, t) {
    paper(t);
    // close-up: water drop under a lens full of iron bits, O2 bubbles crossed out
    const z = lerp(0.8, 1.05, easeOut(k));
    save(() => { ctx.translate(W / 2, 620); ctx.scale(z, z);
      ctx.beginPath(); ctx.moveTo(0, -360); ctx.bezierCurveTo(200, -100, 280, 60, 260, 150); ctx.bezierCurveTo(230, 330, -230, 330, -260, 150); ctx.bezierCurveTo(-280, 60, -200, -100, 0, -360); ctx.closePath(); path(PAL.light, INK, 10);
      const r = rnd(7);
      for (let i = 0; i < 14; i++) { const x = -170 + r() * 340, y = -60 + r() * 300; save(() => { ctx.translate(x + Math.sin(t * 2 + i) * 8, y); ctx.rotate(t + i); rrect(-22, -22, 44, 44, 6); path('#495057', INK, 4); }); }
      text('Fe', 0, -150, 90, INK, 'Fredoka', null);
    });
    // O2 bubble trying to enter, crossed out
    const bx = lerp(1100, 860, ss(0.3, 0.7, k));
    if (k > 0.3) { circle(bx, 330, 70); path('#ffffff', INK, 6); text('O2', bx, 336, 56, '#868e96', 'Fredoka', null); if (k > 0.65) { line(bx - 70, 260, bx + 70, 400, INK, 14); } }
    bean('husk', 260, 1795, 1.1, { t, eyes: 'normal', mouth: 'smile', la: 20, ra: 130, look: 1 }); huskEars(260, 1795, 1.1, { t });
    bean('tusk', 800, 1795, 1.15, { t, eyes: 'normal', brow: 1, mouth: 'smile', talk: true, ra: 170, prop: 'pointer', flip: true }); tusks(800, 1795, 1.15, { t, flip: true });
  },
  squeeze(u, k, d, t) {
    paper(t, PAL.bg2);
    // top-down-ish: water squeezing out of a crack, meets O2 bubbles that turn it red
    rrect(-50, 200, W + 100, 380, 0); path('#ffffff', INK, 9);
    ctx.beginPath(); ctx.moveTo(W / 2 - 40, 580); ctx.lineTo(W / 2 - 10, 450); ctx.lineTo(W / 2 + 30, 580); ctx.closePath(); path(PAL.dark, INK, 6);
    const out = ss(0.1, 0.6, k);
    const g = ctx.createLinearGradient(0, 580, 0, 1050); g.addColorStop(0, '#dee2e6'); g.addColorStop(clamp(1 - ss(0.45, 1, k)), '#dee2e6'); g.addColorStop(1, RED);
    ctx.beginPath(); ctx.moveTo(W / 2 - 20, 580); ctx.quadraticCurveTo(W / 2 - 80, 580 + 300 * out, W / 2 - 160 * out, 580 + 470 * out); ctx.lineTo(W / 2 + 160 * out, 580 + 470 * out); ctx.quadraticCurveTo(W / 2 + 60, 580 + 300 * out, W / 2 + 20, 580); ctx.closePath(); path(g, INK, 6);
    for (let i = 0; i < 6; i++) { const a = i * 1.04 + t * 0.8, r = 300 - ss(0.3, 0.9, k) * 160, x = W / 2 + Math.cos(a) * r, y = 870 + Math.sin(a) * r * 0.45; circle(x, y, 40); path('#ffffff', INK, 5); text('O2', x, y + 4, 30, '#495057', 'Fredoka', null); }
    text('AIR', 160, 680, 64, INK, 'Fredoka', null);
    bean('tusk', 540, 1795, 1.25, { t, eyes: 'normal', mouth: 'smile', talk: true, la: 120, ra: 120 }); tusks(540, 1795, 1.25, { t });
  },
  rust(u, k, d, t) {
    paper(t);
    // rain + old bike turning red
    for (let i = 0; i < 30; i++) { const x = (i * 97) % W, y = ((t * 900 + i * 173) % 1100); line(x, y, x - 10, y + 40, '#adb5bd', 4); }
    const rs = ss(0.15, 0.85, k);
    const col = `rgb(${Math.round(lerp(73, 255, rs))},${Math.round(lerp(80, 61, rs))},${Math.round(lerp(87, 0, rs))})`;
    save(() => { ctx.translate(W / 2, 760); const z = lerp(1, 1.1, k); ctx.scale(z, z);
      for (const wx of [-230, 230]) { circle(wx, 120, 150); path(null, INK, 16); circle(wx, 120, 150); path(null, col, 8); for (let s = 0; s < 8; s++) { const a = s * 0.785 + t * 0.2; line(wx, 120, wx + Math.cos(a) * 140, 120 + Math.sin(a) * 140, '#868e96', 3); } }
      ctx.beginPath(); ctx.moveTo(-230, 120); ctx.lineTo(-60, -80); ctx.lineTo(150, -80); ctx.lineTo(230, 120); ctx.moveTo(-60, -80); ctx.lineTo(0, 120); ctx.lineTo(150, -80); path(null, INK, 22);
      ctx.beginPath(); ctx.moveTo(-230, 120); ctx.lineTo(-60, -80); ctx.lineTo(150, -80); ctx.lineTo(230, 120); ctx.moveTo(-60, -80); ctx.lineTo(0, 120); ctx.lineTo(150, -80); path(null, col, 12);
      rrect(-110, -130, 110, 30, 14); path(PAL.dark, INK, 5); line(150, -80, 170, -160, INK, 12); line(130, -160, 210, -160, INK, 12);
    });
    if (k > 0.5) sign('RUST', 820, 330, { size: 70, fill: RED, color: '#fff', rot: 0.1 });
    bean('husk', 280, 1795, 1.15, { t, eyes: 'normal', mouth: 'frown', la: 170, ra: 20, look: 1 }); huskEars(280, 1795, 1.15, { t });
    // umbrella over husk
    save(() => { ctx.translate(280, 1300); ctx.beginPath(); ctx.arc(0, 0, 170, Math.PI, 0); ctx.closePath(); path(PAL.dark, INK, 6); line(0, 0, 0, 120, INK, 8); });
  },
  payoff(u, k, d, t) {
    paper(t, PAL.bg2);
    // split: BLEEDING (crossed) vs RUSTING
    glacier(W / 2, 300, 820, 560, t, 1);
    const p = ss(0.2, 0.45, k), q = backOut(clamp((k - 0.55) * 4));
    save(() => { ctx.translate(W / 2, 280); ctx.rotate(-0.06); text('BLEEDING', 0, 0, 100, '#868e96', 'Fredoka', null); if (p > 0) line(-280, 0, -280 + 560 * p, 0, INK, 16); });
    if (k > 0.55) save(() => { ctx.translate(W / 2 + 120, 1000); ctx.scale(q, q); ctx.rotate(0.05); rrect(-260, -70, 520, 140, 30); path(RED, INK, 8); text('RUSTING', 0, 6, 90, '#ffffff', 'Fredoka', null); });
    bean('tusk', 760, 1795, 1.3, { t, eyes: k > 0.55 ? 'happy' : 'normal', mouth: 'grin', la: 40, ra: 165, hop: k > 0.6, flip: true }); tusks(760, 1795, 1.3, { t, flip: true });
    bean('husk', 280, 1795, 1.1, { t, eyes: 'happy', mouth: 'grin', la: 160, ra: 160 }); huskEars(280, 1795, 1.1, { t, perk: true });
  },
  loop(u, k, d, t) {
    // pull back: tiny glacier with red line, binoculars view
    paper(t);
    const z = lerp(1, 0.55, easeOut(k));
    save(() => { ctx.translate(W / 2, 640); ctx.scale(z, z); ctx.translate(-W / 2, -640);
      ctx.beginPath(); ctx.moveTo(-600, 1100); ctx.lineTo(-100, 500); ctx.lineTo(300, 750); ctx.lineTo(700, 380); ctx.lineTo(1700, 1100); ctx.closePath(); path('#ffffff', INK, 9);
      glacier(W / 2, 400, 800, 560, t, 1); });
    // binocular frame
    save(() => { ctx.fillStyle = PAL.dark; ctx.beginPath(); ctx.rect(-200, -200, W + 400, 1300); ctx.ellipse(W / 2, 640, 500, 380, 0, 0, Math.PI * 2); ctx.fill('evenodd'); });
    bean('husk', 540, 1795, 1.25, { t, eyes: 'wide', mouth: 'o', la: 160, ra: 160 }); huskEars(540, 1795, 1.25, { t, perk: true });
  },
});
