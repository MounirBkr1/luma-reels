// Example reel scenes (why plane windows are round). Pattern for specs/<name>.scenes.js
Object.assign(SCENES, {
  hook(u, k, d, t) {
    sky('#4dabf7', '#d0ebff'); clouds(t, 260, 1, 7, 0.95); speedLines(t);
    const shake = k > 0.45 ? Math.sin(u * 60) * 10 * (1 - ss(0.9, 1, k)) : 0;
    plane(W / 2 + 40 + shake, 760 + Math.sin(u * 2) * 20, 0.88, { win: 'square', crack: ss(0.45, 0.75, k), split: ss(0.75, 1, k) * 0.9, trail: true, rot: -0.04 });
    if (k > 0.5) badge('!!', W / 2 + 260, 560, '#ff6b6b', 150, 0.15);
    bean('cap', 260, 1795, 1.22, { t, eyes: k > 0.45 ? 'wide' : 'normal', mouth: k > 0.45 ? 'o' : 'smile', la: k > 0.45 ? 150 : 20, ra: k > 0.45 ? 150 : 20, look: 1 });
  },
  windows(u, k, d, t) {
    sunburst(W / 2, 700, t, '#ffe8a3', '#ffd66b');
    const z = lerp(0.9, 1.15, ss(0, 1, k));
    save(() => { ctx.translate(W / 2, 760); ctx.scale(z, z); ctx.translate(-W / 2, -760); plane(W / 2 + 120, 760, 1.6, { win: 'square' }); });
    // magnifier
    const mx = lerp(1300, 620, easeOut(k * 2)), my = 700;
    save(() => { circle(mx, my, 140); ctx.save(); ctx.clip(); ctx.fillStyle = 'rgba(255,255,255,0.25)'; ctx.fillRect(mx - 150, my - 150, 300, 300); ctx.restore(); path(null, INK, 18); line(mx + 100, my + 100, mx + 220, my + 230, '#8b5a2b', 30); });
    if (k > 0.45) badge('?!', W / 2 - 300, 470, '#ffffff', 130, -0.2);
    bean('pip', 760, 1795, 1.28, { t, eyes: 'wide', mouth: 'o', ra: 160, la: 30, prop: 'pointer', talk: true });
  },
  proud(u, k, d, t) {
    sky('#74c0fc', '#e7f5ff'); clouds(t, 60, 3, 5);
    ctx.fillStyle = '#8ce99a'; ctx.fillRect(-100, 1250, W + 200, 800); line(-100, 1250, W + 100, 1250, INK, 8);
    rrect(-100, 1330, W + 200, 160, 0); path('#868e96', INK, 8); for (let i = 0; i < 8; i++) { rrect(i * 160 - ((t * 0) % 160), 1400, 90, 16, 6); ctx.fillStyle = '#fff'; ctx.fill(); }
    plane(W / 2 + 40, 1170, 1.1, { win: 'square' });
    const pop = backOut(k * 3);
    save(() => { ctx.translate(W / 2, 420); ctx.scale(pop, pop); rrect(-330, -95, 660, 190, 40); path('#ffffff', INK, 10); text('FIRST JET', 0, -28, 76, '#2f6fd6', 'Fredoka', null); text('AIRLINER', 0, 48, 76, '#ff8a3d', 'Fredoka', null); });
    for (let i = 0; i < 5; i++) sparkle(150 + i * 200, 650 + Math.sin(i * 2 + t * 2) * 40, 34, t + i);
    bean('cap', 300, 1795, 1.28, { t, eyes: 'happy', mouth: 'grin', la: 30, ra: 120 + Math.sin(t * 6) * 15, tilt: -0.05 });
    bean('kid', 780, 1795, 1.09, { t, eyes: 'normal', mouth: 'grin', la: 160, ra: 160, hop: true, look: -1 });
  },
  crash(u, k, d, t) {
    ctx.fillStyle = '#2b2d42'; ctx.fillRect(-100, -100, W + 200, H + 200);
    // calendar
    const pages = ['JAN', 'FEB', 'MAR', 'APR'], idx = Math.min(3, Math.floor(k * 4.5));
    save(() => { ctx.translate(W / 2, 520); ctx.rotate(-0.05); rrect(-210, -200, 420, 400, 30); path('#ffffff', INK, 10); rrect(-210, -200, 420, 110, [30, 30, 0, 0]); path('#ff6b6b', INK, 10); text('1954', 0, -145, 64, '#fff', 'Fredoka', null); text(pages[idx], 0, 40, 150, INK, 'Fredoka', null); });
    // two plane icons with X
    for (let i = 0; i < 2; i++) {
      const appear = ss(0.2 + i * 0.35, 0.35 + i * 0.35, k);
      if (appear <= 0) continue;
      save(() => { ctx.globalAlpha = appear; plane(W / 2 + (i ? 230 : -230), 1000, 0.42, { win: 'square', split: 0.6 + 0.1 * Math.sin(t * 4) }); });
      if (appear > 0.9) { const x = W / 2 + (i ? 230 : -230); line(x - 90, 920, x + 90, 1080, '#ff6b6b', 22); line(x + 90, 920, x - 90, 1080, '#ff6b6b', 22); }
    }
    bean('cap', W / 2, 1795, 1.28, { t, eyes: 'wide', mouth: 'frown', worry: true, la: 170, ra: 170, bounce: 2 });
  },
  tank(u, k, d, t) {
    // lab
    ctx.fillStyle = '#dee2e6'; ctx.fillRect(-100, -100, W + 200, H + 200);
    for (let y = 0; y < H; y += 120) line(-100, y, W + 100, y, '#ced4da', 6);
    // tank
    rrect(80, 420, W - 160, 760, 40); path('#a5d8ff', INK, 12);
    const lvl = 0.5 + 0.5 * Math.sin(u * 5);
    save(() => { rrect(80, 420, W - 160, 760, 40); ctx.clip(); ctx.fillStyle = '#4dabf7'; ctx.fillRect(80, 520 + 20 * Math.sin(u * 3), W, 900); for (let i = 0; i < 12; i++) { const bx = 120 + (i * 83) % 840, by = 1150 - ((u * 220 + i * 90) % 650); circle(bx, by, 10); path('rgba(255,255,255,0.6)', null); } });
    plane(W / 2, 820, 1.0, { win: 'square', puff: lvl });
    rrect(80, 420, W - 160, 760, 40); path(null, INK, 12);
    // counter + gauge
    const n = Math.floor(lerp(1, 1830, Math.pow(k, 2)));
    rrect(W / 2 - 250, 230, 500, 140, 30); path('#212529', INK, 10); text('FLIGHT ' + n, W / 2, 300, 70, '#69db7c', 'Fredoka', null);
    // pump
    const ph = Math.sin(u * 5);
    rrect(700, 1330, 180, 200, 20); path('#ff6b6b', INK, 10); line(790, 1330, 790 - 0, 1240 + ph * 40, INK, 14); line(700, 1240 + ph * 40, 880, 1240 + ph * 40, '#495057', 22);
    bean('pip', 520, 1795, 1.22, { t, eyes: 'normal', mouth: 'grin', ra: 150 + ph * 15, la: 150 + ph * 15, tilt: 0.05 * ph });
  },
  split(u, k, d, t) {
    sunburst(W / 2, 800, t * 3, '#ff8787', '#ffa8a8', 20);
    const sh = Math.sin(u * 70) * 14 * (1 - k);
    plane(W / 2 + sh, 800, 1.2, { win: 'square', crack: ss(0, 0.4, k), split: ss(0.35, 0.8, k) * 0.7 });
    if (k > 0.35) { badge('RIIIP!', W / 2, 480, '#ffe066', 140, -0.12); for (let i = 0; i < 10; i++) { const a = i * 0.63, r = 200 + ss(0.35, 1, k) * 300; circle(W / 2 + Math.cos(a) * r, 800 + Math.sin(a) * r, 18); path('#74c0fc', INK, 5); } }
    bean('pip', W / 2, 1795, 1.34, { t, eyes: 'wide', mouth: 'o', la: 160, ra: 160, bounce: 3 });
  },
  corner(u, k, d, t) {
    sky('#e7f5ff', '#a5d8ff');
    const z = lerp(1, 1.12, k);
    save(() => { ctx.translate(W / 2, 800); ctx.scale(z, z); windowCloseup(0, 0, 330, 'square', { t, cracks: ss(0.15, 0.7, k) }); });
    if (k > 0.5) { circle(W / 2 + 192 * z, 800 - 224 * z, 70 + 10 * Math.sin(t * 10)); path(null, '#ff3b3b', 12); }
    bean('pip', 820, 1795, 1.22, { t, eyes: 'normal', brow: -1, mouth: 'smile', talk: true, ra: 175, prop: 'pointer', flip: true });
  },
  balloon(u, k, d, t) {
    sky('#d0bfff', '#f3f0ff'); clouds(t, 80, 5, 5, 0.8);
    const p = 0.5 - 0.5 * Math.cos(u * 3.2);
    plane(W / 2, 850, 1.1, { win: 'square', puff: p * 1.6 });
    for (let i = 0; i < 6; i++) { const x = W / 2 - 300 + i * 120; arrow(x, 760 - 30 * p, x, 600 - 80 * p, '#ff922b', 12); arrow(x, 940 + 30 * p, x, 1100 + 80 * p, '#ff922b', 12); }
    // balloon in kid's hand
    bean('kid', 330, 1795, 1.22, { t, eyes: 'normal', mouth: 'o', ra: 170, look: 1 });
    const br = 70 + 40 * p; line(450, 1500, 500, 1300, INK, 4); ell(500, 1300 - br, br * 0.85, br); path('#ff6b6b', INK, 8);
    bean('pip', 800, 1795, 1.15, { t, eyes: 'normal', mouth: 'smile', talk: true, la: 120, flip: true });
  },
  stress(u, k, d, t) {
    ctx.fillStyle = '#343a40'; ctx.fillRect(-100, -100, W + 200, H + 200);
    save(() => { ctx.translate(W / 2, 820); windowCloseup(0, 0, 330, 'square', { t, stress: ss(0, 0.3, k) }); });
    badge('STRESS', W / 2, 330, '#ff6b6b', 110, -0.06);
    bean('cap', 260, 1795, 1.15, { t, eyes: 'wide', worry: true, mouth: 'frown', la: 30, ra: 30, look: 1 });
  },
  round(u, k, d, t) {
    sunburst(W / 2, 820, t, '#b2f2bb', '#d3f9d8', 18);
    const sw = ss(0, 0.25, k);
    save(() => { ctx.translate(W / 2, 820); ctx.scale(lerp(0.85, 1, backOut(sw)), lerp(0.85, 1, backOut(sw))); windowCloseup(0, 0, 330, 'round', { t, stress: ss(0.15, 0.4, k) }); });
    if (k > 0.45) { save(() => { ctx.translate(W / 2 + 300, 450); ctx.scale(backOut((k - 0.45) * 4), backOut((k - 0.45) * 4)); circle(0, 0, 85); path('#40c057', INK, 10); ctx.beginPath(); ctx.moveTo(-40, 0); ctx.lineTo(-10, 32); ctx.lineTo(45, -30); path(null, '#fff', 18); }); }
    bean('pip', 300, 1795, 1.22, { t, eyes: 'happy', mouth: 'grin', ra: 160, la: 20, hop: k > 0.4 });
  },
  end(u, k, d, t) {
    // inside the cabin: kid at a round window
    ctx.fillStyle = '#f1f3f5'; ctx.fillRect(-100, -100, W + 200, H + 200);
    rrect(-100, 1350, W + 200, 700, 0); path('#5c7cfa', INK, 8);
    const z = lerp(1, 1.35, ss(0.35, 1, k));
    save(() => {
      ctx.translate(W / 2 + 120, 760); ctx.scale(z, z);
      rrect(-230, -300, 460, 600, 230); path('#dee2e6', INK, 10);
      rrect(-170, -235, 340, 470, 170); const g = ctx.createLinearGradient(0, -235, 0, 235); g.addColorStop(0, '#339af0'); g.addColorStop(1, '#a5d8ff'); path(g, INK, 10);
      ctx.save(); ctx.clip(); cloud(-((u * 80) % 500) + 200, 60, 0.9); cloud(-((u * 50) % 600) + 300, -120, 0.6); ctx.restore();
    });
    rrect(-100, 1180, 420, 600, 60); path('#4263eb', INK, 10); // seat
    bean('kid', 330, 1795, 1.34, { t, eyes: k > 0.5 ? 'happy' : 'normal', mouth: 'smile', look: 1, ra: 150, la: 20 });
  },
});
