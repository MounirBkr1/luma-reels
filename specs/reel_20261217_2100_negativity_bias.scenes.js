// Why your brain replays the bad stuff (negativity bias + three good things). Look: 1960s retro print poster.
// New cast for this reel only: Hazel, a hedgehog in a nightcap, and Ogg, a spotted caveman ancestor.
CAST.hazel = { body: PAL.c, belly: PAL.light, hat: 'beanie', hatColor: PAL.b, shape: 'drop' };
CAST.ogg = { body: PAL.a, belly: PAL.c, hat: 'none', hair: PAL.d, shape: 'pear', pattern: 'spots' };

// ---- retro print helpers ----
function halftone(x, y, w, h, color, step = 34, dir = 1) {
  ctx.fillStyle = color;
  for (let yy = 0; yy < h; yy += step) for (let xx = 0; xx < w; xx += step) {
    const f = dir > 0 ? (yy / h) : (1 - yy / h);
    const r = step * 0.42 * f; if (r < 1.5) continue;
    ctx.beginPath(); ctx.arc(x + xx + (Math.floor(yy / step) % 2) * step / 2, y + yy, r, 0, Math.PI * 2); ctx.fill();
  }
}
function poster(cx, cy, t, c1 = PAL.bg1, c2 = PAL.bg2, n = 18) {
  sunburst(cx, cy, t * 0.6, c1, c2, n);
  halftone(-40, 1350, W + 80, 600, PAL.c + '88', 36, 1);
}
function frameBorder() { rrect(26, 26, W - 52, H - 52, 10); path(null, PAL.d, 14); }
function stamp(str, x, y, size, color, rot, k) {
  const s = k < 1 ? lerp(2.2, 1, easeOut(k)) : 1;
  save(() => { ctx.globalAlpha = clamp(k * 2); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s);
    ctx.font = `700 ${size}px Fredoka`; const w = ctx.measureText(str).width + 60;
    rrect(-w / 2, -size * 0.75, w, size * 1.5, 16); path(null, color, 12); text(str, 0, 4, size, color, 'Fredoka', null); });
}
function hazel(x, y, s, o = {}) {
  const t = o.t || 0, bob = Math.sin(t * 6 + 5) * 4 * (o.bounce ?? 1) + (o.hop ? -Math.abs(Math.sin(t * 9)) * 40 : 0);
  save(() => {
    ctx.translate(x, y); ctx.scale(s * (o.flip ? -1 : 1), s); ctx.rotate(o.tilt || 0); ctx.translate(0, bob);
    for (let i = 0; i < 15; i++) {
      const a = Math.PI * (1.02 + i * 0.97 / 14), cx = Math.cos(a), sy = Math.sin(a);
      const bx = cx * 118, by = -175 + sy * 175, wob = (o.bristle || 0) * Math.sin(t * 30 + i) * 8;
      ctx.beginPath(); ctx.moveTo(bx - sy * 24, by + cx * 24); ctx.lineTo(bx + cx * (70 + wob), by + sy * (70 + wob)); ctx.lineTo(bx + sy * 24, by - cx * 24); ctx.closePath(); path(PAL.d, INK, 6);
    }
  });
  bean('hazel', x, y, s, o);
  // pointy hedgehog nose
  save(() => { ctx.translate(x, y + bob); ctx.scale(s * (o.flip ? -1 : 1), s); circle((o.look || 0) * 10, -195, 13); path(PAL.dark, INK, 4); });
}
function ogg(x, y, s, o = {}) {
  bean('ogg', x, y, s, o);
  const t = o.t || 0, bob = Math.sin(t * 6 + 3) * 4;
  save(() => { ctx.translate(x, y + bob); ctx.scale(s * (o.flip ? -1 : 1), s);
    // shaggy hair + beard
    for (let i = 0; i < 7; i++) { circle(-60 + i * 20, -298 + Math.abs(i - 3) * 6, 26); path(PAL.d, INK, 5); }
    ctx.beginPath(); ctx.moveTo(-60, -170); ctx.quadraticCurveTo(0, -95, 60, -170); ctx.quadraticCurveTo(0, -140, -60, -170); path(PAL.d, INK, 5);
    if (o.club) { const a = (o.ra ?? 20) * Math.PI / 180, hx = 82 + Math.sin(a) * 95, hy = -150 + Math.cos(a) * 95;
      save(() => { ctx.translate(hx, hy); ctx.rotate(-a + Math.PI); rrect(-14, -10, 28, 120, 14); path('#9c6644', INK, 6); ell(0, 130, 34, 46); path('#9c6644', INK, 6); }); }
  });
}
function lion(x, y, s, k, t) {
  save(() => { ctx.translate(x, y); ctx.scale(s, s);
    ctx.beginPath(); for (let i = 0; i < 28; i++) { const a = i * Math.PI * 2 / 28 + t * 0.4, r = i % 2 ? 150 : 215 + Math.sin(t * 8 + i) * 8; ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r); } ctx.closePath(); path(PAL.a, INK, 8);
    circle(0, 0, 135); path(PAL.c, INK, 8); circle(-110, -110, 36); path(PAL.c, INK, 6); circle(110, -110, 36); path(PAL.c, INK, 6);
    for (const sd of [-1, 1]) { ell(sd * 50, -30, 24, 16 + k * 6); path('#fff', INK, 5); circle(sd * 50, -28, 9); ctx.fillStyle = INK; ctx.fill(); line(sd * 22, -62, sd * 80, -72 + sd * 0, INK, 9); }
    ctx.beginPath(); ctx.moveTo(-22, 20); ctx.lineTo(22, 20); ctx.lineTo(0, 42); ctx.closePath(); path(PAL.dark, INK, 4);
    const m = 20 + k * 45; ell(0, 80, 55, m); path('#7a1f3d', INK, 7);
    for (const sd of [-1, 1]) { ctx.beginPath(); ctx.moveTo(sd * 36, 80 - m + 6); ctx.lineTo(sd * 24, 80 - m + 34); ctx.lineTo(sd * 12, 80 - m + 6); path('#fff', INK, 4); }
  });
}
function bush(x, y, s, berries, t) {
  save(() => { ctx.translate(x, y); ctx.scale(s, s);
    [[-90, -60, 90], [0, -110, 110], [95, -55, 85]].forEach(([a, b, r]) => { circle(a, b, r); path(PAL.b, INK, 8); });
    halftone(-180, -200, 360, 200, PAL.d + '55', 26, 1);
    const r = rnd(4); for (let i = 0; i < berries; i++) { circle(-120 + r() * 240, -170 + r() * 140, 18); path(PAL.a, INK, 5); }
  });
}
function bed(x, y, w) {
  rrect(x - w / 2, y - 150, w, 150, 20); path(PAL.b, INK, 9);
  rrect(x - w / 2 - 20, y - 300, 40, 300, 14); path('#9c6644', INK, 8);
  rrect(x + w / 2 - 20, y - 220, 40, 220, 14); path('#9c6644', INK, 8);
  halftone(x - w / 2 + 30, y - 150, w - 60, 150, PAL.d + '66', 28, 1);
}
function compliment(i, x, y, s, a) {
  const words = ['GREAT!', 'NICE!', 'WOW', 'COOL!', 'YAY!', 'TOP!', 'LOVE IT', '10/10', 'BRAVO'];
  save(() => { ctx.globalAlpha = a; ctx.translate(x, y); ctx.scale(s, s); ctx.rotate((i % 3 - 1) * 0.08);
    bubble(words[i % 9], 0, 0, -30, 90, { size: 46, fill: i % 2 ? PAL.light : PAL.c }); heart(70, -50, 0.35); });
}

Object.assign(SCENES, {
  hook(u, k, d, t) {
    poster(W / 2, 640, t, PAL.bg1, PAL.light);
    const shrink = 1 - ss(0.55, 0.85, k);
    for (let i = 0; i < 9; i++) {
      const ap = backOut(clamp(k * 3.2 - i * 0.12)), col = i % 3, row = Math.floor(i / 3);
      compliment(i, 210 + col * 330, 260 + row * 230, ap * (0.55 + 0.45 * shrink), clamp(ap) * (0.25 + 0.75 * shrink));
    }
    if (k > 0.5) {
      const g = backOut((k - 0.5) * 3);
      save(() => { ctx.translate(W / 2, 560); ctx.scale(g, g); ctx.rotate(Math.sin(t * 20) * 0.03);
        bubble('MEH.', 0, 0, -120, 240, { size: 170, fill: PAL.a, color: PAL.light }); });
      badge('!!', W / 2 + 330, 360, PAL.c, 120, 0.2);
    }
    hazel(W / 2, 1795, 1.25, { t, eyes: k > 0.5 ? 'wide' : 'happy', mouth: k > 0.5 ? 'o' : 'grin', la: k > 0.5 ? 160 : 40, ra: k > 0.5 ? 160 : 40, bristle: k > 0.5 ? 1 : 0, bounce: k > 0.5 ? 2 : 1 });
    frameBorder();
  },
  night(u, k, d, t) {
    ctx.fillStyle = PAL.d; ctx.fillRect(-200, -200, W + 400, H + 400);
    halftone(-40, -40, W + 80, 700, PAL.dark, 40, -1);
    // window with moon + clock
    rrect(90, 200, 430, 520, 20); path(PAL.dark, PAL.light, 12); circle(330, 400, 90); path(PAL.light, null); circle(300, 380, 90); path(PAL.dark, null);
    for (let i = 0; i < 6; i++) sparkle(140 + i * 60, 600 - (i % 2) * 60, 14, t + i);
    circle(800, 330, 150); path(PAL.light, INK, 10);
    for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6; line(800 + Math.cos(a) * 125, 330 + Math.sin(a) * 125, 800 + Math.cos(a) * 140, 330 + Math.sin(a) * 140, INK, 6); }
    const mn = -Math.PI / 2 + ss(0, 1, k) * 0.3; line(800, 330, 800 + Math.cos(mn) * 115, 330 + Math.sin(mn) * 115, PAL.a, 10); line(800, 330, 800, 240, INK, 12);
    text('12:00', 800, 530, 64, PAL.c, 'Fredoka', INK, 10);
    // thought: film strip replaying the awkward moment
    save(() => { ctx.translate(W / 2 + 120, 860); ctx.rotate(-0.04);
      rrect(-330, -120, 660, 240, 30); path(PAL.light, INK, 9);
      const off = (u * 260) % 220;
      save(() => { rrect(-310, -100, 620, 200, 20); ctx.clip(); for (let i = -2; i < 4; i++) { const fx = -330 + i * 220 + off; rrect(fx, -80, 190, 160, 12); path(PAL.bg2, INK, 6); text('"uh..."', fx + 95, 0, 44, PAL.a, 'Fredoka', INK, 6); } });
      text('REPLAY x' + (1 + Math.floor(k * 46)), 0, -170, 58, PAL.c, 'Fredoka', INK, 10);
    });
    circle(380, 1050, 26); path(PAL.light, INK, 6); circle(340, 1100, 16); path(PAL.light, INK, 5);
    bed(560, 1795, 860);
    hazel(330, 1795, 1.12, { t, eyes: 'wide', mouth: 'flat', worry: true, brow: -0.6, la: 10, ra: 10, bounce: 0.5, look: 1 });
    frameBorder();
  },
  loop(u, k, d, t) {
    // split screen: left faded compliments blow away, right a big TV on loop with HD
    ctx.fillStyle = PAL.bg1; ctx.fillRect(-200, -200, W / 2 + 200, H + 400);
    ctx.fillStyle = PAL.bg2; ctx.fillRect(W / 2, -200, W / 2 + 200, H + 400);
    halftone(W / 2, 0, W / 2, 1100, PAL.c, 34, -1);
    line(W / 2, -50, W / 2, H + 50, INK, 12);
    for (let i = 0; i < 5; i++) {
      const fx = 140 + i * 30 - ss(0.1, 0.6, k) * (300 + i * 90), fy = 330 + i * 140 + Math.sin(t * 3 + i) * 20;
      save(() => { ctx.globalAlpha = 1 - ss(0.1, 0.55, k); ctx.translate(fx, fy); ctx.rotate(Math.sin(t * 2 + i) * 0.3 - k);
        rrect(-90, -50, 180, 100, 12); path(PAL.light, INK, 6); heart(0, 0, 0.45); });
    }
    if (k > 0.3) stamp('GONE', 270, 760, 90, PAL.a, -0.18, (k - 0.3) * 3);
    const tv = backOut(clamp((k - 0.35) * 3));
    save(() => { ctx.translate(810, 560); ctx.scale(tv, tv);
      rrect(-230, -190, 460, 360, 40); path(PAL.d, INK, 10); rrect(-190, -150, 380, 280, 24); path(PAL.light, INK, 7);
      save(() => { ctx.translate(0, -10); ctx.rotate(t * 3); ctx.beginPath(); ctx.arc(0, 0, 80, 0.3, Math.PI * 1.8); path(null, PAL.a, 22);
        ctx.beginPath(); ctx.moveTo(90, -30); ctx.lineTo(50, 10); ctx.lineTo(115, 20); ctx.closePath(); path(PAL.a, null); });
      text('HD', 150, -230, 80, PAL.c, 'Fredoka', INK, 12); line(-80, 170, -130, 240, INK, 12); line(80, 170, 130, 240, INK, 12);
    });
    hazel(270, 1795, 1.0, { t, eyes: 'normal', mouth: 'frown', la: 60, ra: 10, look: -1, bounce: 0.6 });
    hazel(810, 1795, 1.1, { t, eyes: 'wide', mouth: 'o', la: 150, ra: 150, bristle: 1, bounce: 2, look: 0 });
    frameBorder();
  },
  name(u, k, d, t) {
    poster(W / 2, 520, t, PAL.c, PAL.bg2, 22);
    // brain icon behind the title
    save(() => { ctx.translate(W / 2, 470); const p = 1 + Math.sin(t * 5) * 0.03; ctx.scale(p, p);
      [[-110, -40, 110], [0, -90, 120], [110, -40, 110], [-60, 60, 110], [70, 60, 110]].forEach(([a, b, r]) => { circle(a, b, r); path('#f4acb7', INK, 9); });
      ctx.beginPath(); ctx.moveTo(0, -180); ctx.bezierCurveTo(-30, -60, 30, 40, 0, 160); path(null, INK, 7);
      for (let i = 0; i < 4; i++) { ctx.beginPath(); ctx.arc(-110 + i * 70, -20 + (i % 2) * 70, 34, 0.2, 2.6); path(null, INK, 6); }
    });
    if (k > 0.25) stamp('NEGATIVITY', W / 2, 820, 96, PAL.dark, -0.05, (k - 0.25) * 3);
    if (k > 0.45) stamp('BIAS', W / 2, 980, 110, PAL.a, 0.04, (k - 0.45) * 3);
    if (k < 0.5) stamp('NOT A FLAW', W / 2, 200, 70, PAL.b, 0.05, k * 4);
    hazel(820, 1795, 1.15, { t, eyes: 'normal', mouth: 'smile', talk: true, la: 20, ra: 150, flip: true, look: -1 });
    frameBorder();
  },
  scale(u, k, d, t) {
    // top-down-ish wide shot: a giant balance; one storm cloud outweighs one sun
    sky(PAL.bg2, PAL.bg1); halftone(-40, 0, W + 80, 900, PAL.light + '99', 40, -1);
    const tip = ss(0.3, 0.55, k) * 0.32 + Math.sin(u * 14) * 0.02 * ss(0.5, 0.6, k);
    save(() => { ctx.translate(W / 2, 520);
      rrect(-26, 0, 52, 520, 12); path(PAL.d, INK, 9); rrect(-160, 500, 320, 50, 20); path(PAL.d, INK, 9);
      ctx.rotate(tip); rrect(-420, -18, 840, 36, 18); path('#9c6644', INK, 8); circle(0, 0, 30); path(PAL.c, INK, 7);
      for (const sd of [-1, 1]) { const px = sd * 390; save(() => { ctx.translate(px, 0); ctx.rotate(-tip);
        line(-70, 180, 0, 0, INK, 5); line(70, 180, 0, 0, INK, 5); ell(0, 190, 130, 30); path(PAL.light, INK, 8);
        if (sd < 0) { save(() => { ctx.translate(0, 120); circle(0, 0, 55); path(PAL.c, INK, 7); for (let i = 0; i < 10; i++) { const a = i * Math.PI / 5 + t; line(Math.cos(a) * 70, Math.sin(a) * 70, Math.cos(a) * 95, Math.sin(a) * 95, PAL.c, 12); } text('good', 0, -110, 50, PAL.light, 'Fredoka', INK, 8); }); }
        else { save(() => { ctx.translate(0, 110); cloud(0, 0, 0.75, '#5c677d'); line(-20, 40, -45, 110, PAL.c, 12); line(-45, 110, -10, 100, PAL.c, 12); line(-10, 100, -35, 170, PAL.c, 12); text('bad', 0, -120, 50, PAL.light, 'Fredoka', INK, 8); }); }
      }); }
    });
    if (k > 0.5) badge('THUD!', 840, 300, PAL.a, 90, 0.15);
    hazel(220, 1795, 1.05, { t, eyes: k > 0.45 ? 'wide' : 'normal', mouth: k > 0.45 ? 'o' : 'smile', la: 160, ra: 40, look: 1 });
    frameBorder();
  },
  berry(u, k, d, t) {
    sunburst(W / 2, 1300, t * 0.4, PAL.bg2, PAL.c, 14);
    halftone(-40, 0, W + 80, 700, PAL.a + '66', 38, -1);
    // volcano-ish hills in print style
    ctx.beginPath(); ctx.moveTo(-100, 1350); ctx.lineTo(260, 800); ctx.lineTo(620, 1350); path(PAL.d, INK, 8);
    ctx.beginPath(); ctx.moveTo(400, 1350); ctx.lineTo(820, 700); ctx.lineTo(1200, 1350); path(PAL.b, INK, 8);
    ground(1350, PAL.bg1); halftone(-40, 1350, W + 80, 600, PAL.c + 'aa', 34, 1);
    stamp('10,000 B.C.', W / 2, 250, 72, PAL.dark, -0.04, k * 4);
    bush(780, 1560, 1.15, 7, t);
    // one berry rolls away
    const bx = lerp(700, 1150, ss(0.2, 0.7, k)), by = 1600 + Math.abs(Math.sin(u * 10)) * -40 * (1 - ss(0.2, 0.7, k));
    circle(bx, by, 22); path(PAL.a, INK, 6);
    if (k > 0.55) bubble('grrr...', 330, 830, 320, 1000, { size: 64, fill: PAL.light });
    ogg(330, 1795, 1.25, { t, eyes: 'normal', mouth: k > 0.55 ? 'flat' : 'o', la: 100 + Math.sin(t * 5) * 10, ra: 100 + Math.sin(t * 5) * 10, look: 1 });
    frameBorder();
  },
  lion(u, k, d, t) {
    const second = k > 0.5;
    if (!second) {
      // close-up: lion bursts from the grass
      sunburst(W / 2, 600, t, PAL.a, PAL.c, 20);
      const up = backOut(clamp(k * 4));
      lion(W / 2, lerp(1100, 560, up), 1.55, ss(0.05, 0.25, k), t);
      ground(1300, PAL.b); for (let i = 0; i < 26; i++) { const gx = i * 45 - 20; ctx.beginPath(); ctx.moveTo(gx, 1310); ctx.lineTo(gx + 22, 1180 + (i % 3) * 30); ctx.lineTo(gx + 44, 1310); path(PAL.b, INK, 5); }
      halftone(-40, 1300, W + 80, 650, PAL.d + '88', 34, 1);
      ogg(W / 2 + 230, 1795, 1.2, { t, eyes: 'wide', mouth: 'o', la: 175, ra: 175, hop: true, bristle: 1 });
      badge('NO TOMORROW', W / 2, 220, PAL.light, 76, -0.05);
    } else {
      // inside the head: the alarm bell gets kept, snacks dropped
      const kk = (k - 0.5) * 2;
      poster(W / 2, 560, t, PAL.light, PAL.bg1, 16);
      circle(W / 2, 560, 330); path(PAL.bg2 + 'cc', INK, 10);
      const ring2 = Math.sin(t * 40) * 0.25;
      save(() => { ctx.translate(W / 2, 520); ctx.rotate(ring2); ctx.scale(backOut(kk * 3), backOut(kk * 3));
        ctx.beginPath(); ctx.moveTo(-120, 90); ctx.quadraticCurveTo(-120, -140, 0, -150); ctx.quadraticCurveTo(120, -140, 120, 90); ctx.closePath(); path(PAL.a, INK, 9);
        rrect(-150, 80, 300, 40, 18); path(PAL.c, INK, 8); circle(0, 140, 26); path(PAL.c, INK, 6); circle(0, -165, 20); path(PAL.c, INK, 6);
        for (const sd of [-1, 1]) for (let i = 0; i < 3; i++) line(sd * (170 + i * 10), -60 + i * 50, sd * (230 + i * 14), -80 + i * 60, PAL.dark, 9);
      });
      text('KEEP', W / 2, 960, 80, PAL.light, 'Fredoka', INK, 12);
      for (let i = 0; i < 5; i++) { const fy = 300 + ss(0, 1, kk) * 1400 + i * 60; circle(140 + i * 25 + (i % 2) * 790, fy, 22); path(PAL.a, INK, 6); }
      ogg(W / 2, 1795, 1.15, { t, eyes: 'wide', mouth: 'grin', la: 30, ra: 150, club: true });
    }
    frameBorder();
  },
  tape(u, k, d, t) {
    // top-down desk: left a sticky note taped hard to a brain board, right a smiley egg sliding off a pan
    ctx.fillStyle = PAL.bg1; ctx.fillRect(-200, -200, W + 400, H + 400);
    for (let y = 0; y < H; y += 90) line(-50, y, W + 50, y + 30, PAL.bg2, 6);
    // left: board with taped bad notes
    save(() => { ctx.translate(290, 520); ctx.rotate(-0.06);
      rrect(-220, -260, 440, 520, 24); path(PAL.d, INK, 10);
      ['awkward', 'oops', 'that look'].forEach((s, i) => { const ap = backOut(clamp(k * 3 - i * 0.3));
        save(() => { ctx.translate(0, -150 + i * 150); ctx.scale(ap, ap); ctx.rotate((i - 1) * 0.12);
          rrect(-150, -55, 300, 110, 10); path(PAL.a, INK, 7); text(s, 0, 2, 50, PAL.light, 'Fredoka', INK, 6);
          for (const sd of [-1, 1]) save(() => { ctx.translate(sd * 145, -50); ctx.rotate(sd * 0.6); rrect(-45, -16, 90, 32, 4); path(PAL.c + 'dd', INK, 4); }); }); });
    });
    text('STICKS', 290, 900, 70, PAL.c, 'Fredoka', INK, 12);
    // right: pan seen from above, egg slides off
    save(() => { ctx.translate(800, 480); ctx.rotate(0.35 * ss(0.4, 0.8, k));
      circle(0, 0, 190); path('#3d405b', INK, 10); circle(0, 0, 160); path('#52557a', null); rrect(170, -26, 230, 52, 20); path('#9c6644', INK, 8); });
    const ex = 800 + ss(0.45, 0.95, k) * 260, ey = 480 + ss(0.45, 0.95, k) * 420;
    save(() => { ctx.translate(ex, ey); ctx.rotate(ss(0.45, 1, k) * 2);
      ctx.beginPath(); for (let i = 0; i < 10; i++) { const a = i * Math.PI / 5, r = 95 + (i % 2) * 18; ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r); } ctx.closePath(); path(PAL.light, INK, 7);
      circle(0, 0, 45); path(PAL.c, INK, 6); circle(-14, -8, 5); ctx.fillStyle = INK; ctx.fill(); circle(14, -8, 5); ctx.fill(); ctx.beginPath(); ctx.arc(0, 6, 16, 0.2, Math.PI - 0.2); path(null, INK, 5); });
    if (k > 0.55) text('SLIDES', 800, 900, 70, PAL.light, 'Fredoka', INK, 12);
    hazel(W / 2, 1795, 1.15, { t, eyes: 'normal', mouth: 'flat', la: 120, ra: 120, look: Math.sin(t * 2) });
    frameBorder();
  },
  fix(u, k, d, t) {
    // top-down notebook, three lines get written + ticked
    poster(W / 2, 1600, t, PAL.light, PAL.c + '66', 18);
    save(() => { ctx.translate(W / 2, 560); ctx.rotate(-0.03 + Math.sin(t) * 0.01);
      rrect(-380, -360, 760, 720, 26); path('#fffdf5', INK, 10);
      for (let i = 0; i < 9; i++) line(-340, -240 + i * 70, 340, -240 + i * 70, PAL.b + '66', 4);
      line(-280, -350, -280, 350, PAL.a + 'aa', 5);
      text('3 GOOD THINGS', 30, -300, 62, PAL.d, 'Fredoka', null);
      const items = ['warm tea', 'a funny text', 'finished it!'], whys = ['made it slow', 'Sam remembered', 'I kept going'];
      items.forEach((s, i) => { const p = clamp(k * 3.4 - 0.25 - i * 0.85);
        if (p <= 0) return;
        text((i + 1) + '.', -320, -170 + i * 170, 56, PAL.a, 'Fredoka', null, 0, 'left');
        save(() => { ctx.beginPath(); ctx.rect(-250, -230 + i * 170, 560 * clamp(p * 1.6), 130); ctx.clip();
          text(s, -250, -180 + i * 170, 54, PAL.dark, 'Fredoka', null, 0, 'left'); text('why: ' + whys[i], -250, -120 + i * 170, 38, PAL.b, 'Fredoka', null, 0, 'left'); });
        if (p > 0.8) { const c = backOut((p - 0.8) * 5); save(() => { ctx.translate(300, -170 + i * 170); ctx.scale(c, c); ctx.beginPath(); ctx.moveTo(-30, 0); ctx.lineTo(-6, 26); ctx.lineTo(36, -30); path(null, PAL.b, 14); }); }
      });
      // pencil follows the writing
      const pi = Math.min(2, Math.floor(clamp(k * 3.4 - 0.25) / 0.85)), pp = clamp(k * 3.4 - 0.25 - pi * 0.85);
      save(() => { ctx.translate(-250 + 520 * clamp(pp * 1.6), -150 + pi * 170 + Math.sin(t * 25) * 6); ctx.rotate(-0.7);
        rrect(-14, -170, 28, 160, 6); path(PAL.c, INK, 6); ctx.beginPath(); ctx.moveTo(-14, -10); ctx.lineTo(0, 22); ctx.lineTo(14, -10); ctx.closePath(); path('#f2cc8f', INK, 5); });
    });
    hazel(W / 2, 1795, 1.2, { t, eyes: 'happy', mouth: 'grin', la: 30, ra: 30 });
    frameBorder();
  },
  study(u, k, d, t) {
    sunburst(W / 2, 560, t, PAL.bg2, PAL.light, 18);
    // calendar flipping six months
    const months = ['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN'], m = Math.min(5, Math.floor(k * 7));
    save(() => { ctx.translate(300, 470); ctx.rotate(-0.06);
      rrect(-200, -200, 400, 400, 24); path(PAL.light, INK, 10); rrect(-200, -200, 400, 110, [24, 24, 0, 0]); path(PAL.a, INK, 10);
      text('MONTH ' + (m + 1), 0, -145, 52, PAL.light, 'Fredoka', INK, 6); text(months[m], 0, 40, 120, PAL.d, 'Fredoka', null); });
    // happiness meter rising
    const lvl = ss(0.1, 0.9, k);
    save(() => { ctx.translate(780, 520);
      rrect(-90, -300, 180, 600, 90); path(PAL.light, INK, 10);
      save(() => { rrect(-90, -300, 180, 600, 90); ctx.clip(); ctx.fillStyle = PAL.b; ctx.fillRect(-100, 300 - 600 * (0.25 + 0.6 * lvl), 200, 700); halftone(-90, -300, 180, 600, PAL.d + '55', 26, 1); });
      circle(0, -360, 60); path(PAL.c, INK, 8); circle(-20, -370, 7); ctx.fillStyle = INK; ctx.fill(); circle(20, -370, 7); ctx.fill(); ctx.beginPath(); ctx.arc(0, -355, 26, 0.2, Math.PI - 0.2); path(null, INK, 7);
    });
    if (k > 0.55) for (let i = 0; i < 4; i++) sparkle(640 + i * 90, 160 + (i % 2) * 70, 30, t + i);
    hazel(330, 1795, 1.15, { t, eyes: 'happy', mouth: 'grin', la: 160, ra: 40, hop: k > 0.6 });
    ogg(800, 1795, 1.0, { t, eyes: 'normal', mouth: 'grin', la: 40, ra: 150, flip: true });
    frameBorder();
  },
  end(u, k, d, t) {
    poster(W / 2, 640, t, PAL.bg1, PAL.light);
    for (let i = 0; i < 9; i++) { const ap = backOut(clamp(k * 2.6 - i * 0.1)), col = i % 3, row = Math.floor(i / 3);
      compliment(i + 3, 210 + col * 330, 260 + row * 230, ap * 0.85, clamp(ap)); }
    for (let i = 0; i < 6; i++) heart(160 + i * 150, 1000 + Math.sin(t * 4 + i) * 30, 0.5);
    hazel(W / 2, 1795, 1.25, { t, eyes: 'happy', mouth: 'grin', la: 150, ra: 150, hop: true });
    frameBorder();
  },
});
