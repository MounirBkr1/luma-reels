// node tools/cartoon/thumb.js <data.json> <scenes.js> <out.jpg> <thumb.json>
// Draws one clean frame of a reel's scene (no subtitles, no flash) and lays a bold cover title over it.
// thumb.json: {"scene": "hook", "at": 0.6, "title": "WHY 3 A.M. *CLOCKS* LIE", "badge": "SLEEP HACK", "color": "#ffe066",
//              "badge_color": "#ff4d6d", "cy": 1180}
// The title block is centred on "cy" (default 1120: the subtitle band, which scenes keep free of key art, and inside
// the 3:4 crop Instagram uses on the profile grid), so the scene's main illustration above stays visible.
// In "title", words wrapped in *stars* are drawn in the highlight colour. Lines break automatically (or at "|").
const { chromium } = require('playwright'); const fs = require('fs'); const path = require('path');
(async () => {
  const [dataPath, scenesPath, out, thumbPath] = process.argv.slice(2);
  const data = JSON.parse(fs.readFileSync(dataPath)); const th = JSON.parse(fs.readFileSync(thumbPath));
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1080, height: 1920 } });
  const errors = []; p.on('pageerror', e => errors.push(String(e)));
  await p.goto('file://' + path.join(__dirname, 'index.html'));
  await p.addScriptTag({ path: path.resolve(scenesPath) });
  const url = await p.evaluate(async ([d, th]) => {
    await document.fonts.load('900 50px Montserrat'); await document.fonts.load('700 50px Fredoka');
    setData(Object.assign({}, d, { chunks: [] }));  // no subtitles on the cover
    const L = d.lines; let i = L.findIndex(l => l.scene === (th.scene || 'hook')); if (i < 0) i = 0;
    const span = (L[i + 1] ? L[i + 1].start : d.total) - L[i].start;
    // well past the scene's punch-in and flash (0.35 s), at the chosen moment of the line
    drawFrame(L[i].start + Math.max(0.5, Math.min(span - 0.05, span * (th.at ?? 0.6))));
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    // title: words, *hot* words in the highlight colour, auto wrap, biggest size that fits in 3 lines
    const words = String(th.title || '').toUpperCase().replace(/\|/g, ' | ').split(/\s+/).filter(Boolean)
      .map(w => ({ s: w.replace(/\*/g, ''), hot: /\*/.test(w), br: w === '|' }));
    const maxW = W * 0.86; let size = 168, rows;
    const layout = sz => {
      ctx.font = `900 ${sz}px Montserrat`; const sp = ctx.measureText(' ').width; const r = [[]]; let wdt = 0;
      for (const w of words) {
        if (w.br) { r.push([]); wdt = 0; continue; }
        const ww = ctx.measureText(w.s).width;
        if (r[r.length - 1].length && wdt + sp + ww > maxW) { r.push([]); wdt = 0; }
        wdt += (r[r.length - 1].length ? sp : 0) + ww; r[r.length - 1].push(w);
      }
      return r.filter(x => x.length);
    };
    for (; size >= 84; size -= 6) {
      rows = layout(size); ctx.font = `900 ${size}px Montserrat`;
      const widest = Math.max(...rows.map(r => ctx.measureText(r.map(w => w.s).join(' ')).width));
      if (rows.length <= 3 && widest <= maxW && rows.length * size * 1.04 <= 520) break;
    }
    const cy0 = th.cy ?? 1120, bh = rows.length * size * 1.04, badgeH = th.badge ? 130 : 0;
    const top = cy0 - (bh + badgeH) / 2;
    // soft dark band behind the title so it pops on any background
    let g = ctx.createLinearGradient(0, top - 160, 0, top + bh + badgeH + 160);
    g.addColorStop(0, 'rgba(10,6,20,0)'); g.addColorStop(0.25, 'rgba(10,6,20,0.5)'); g.addColorStop(0.75, 'rgba(10,6,20,0.5)'); g.addColorStop(1, 'rgba(10,6,20,0)');
    ctx.fillStyle = g; ctx.fillRect(0, top - 160, W, bh + badgeH + 320);
    const hotC = th.color || d.hotColor || '#ffe066';
    const y = top + badgeH;
    // badge pill above the title
    if (th.badge) {
      const bs = String(th.badge).toUpperCase(); ctx.font = '700 62px Fredoka'; const bw = ctx.measureText(bs).width + 90;
      save(() => { ctx.translate(W / 2, top + 52); ctx.rotate(-0.03);
        ctx.shadowColor = 'rgba(0,0,0,0.45)'; ctx.shadowOffsetY = 10; ctx.shadowBlur = 0;
        rrect(-bw / 2, -52, bw, 104, 52); path(th.badge_color || '#ff4d6d', INK, 10); ctx.shadowColor = 'transparent';
        text(bs, 0, 4, 62, '#fff', 'Fredoka', null); });
    }
    rows.forEach((r, ri) => {
      ctx.font = `900 ${size}px Montserrat`; const sp = ctx.measureText(' ').width;
      const tw = r.reduce((a, w, j) => a + ctx.measureText(w.s).width + (j ? sp : 0), 0);
      let x = W / 2 - tw / 2; const cy = y + ri * size * 1.04 + size / 2;
      save(() => {
        ctx.translate(W / 2, cy); ctx.rotate((ri % 2 ? 1 : -1) * 0.012); ctx.translate(-W / 2, -cy);
        ctx.textAlign = 'left'; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round';
        for (const w of r) {
          const ww = ctx.measureText(w.s).width;
          ctx.fillStyle = '#000'; ctx.lineWidth = size * 0.2; ctx.strokeStyle = '#000';
          ctx.strokeText(w.s, x + size * 0.05, cy + size * 0.07); ctx.fillText(w.s, x + size * 0.05, cy + size * 0.07);  // hard shadow
          ctx.lineWidth = size * 0.17; ctx.strokeText(w.s, x, cy);
          ctx.fillStyle = w.hot ? hotC : '#ffffff'; ctx.fillText(w.s, x, cy);
          x += ww + sp;
        }
      });
    });
    return document.getElementById('c').toDataURL('image/jpeg', 0.9);
  }, [data, th]);
  if (errors.length) { console.error('THUMB ERROR', errors); process.exit(2); }
  fs.writeFileSync(out, Buffer.from(url.split(',')[1], 'base64'));
  await b.close();
})();
