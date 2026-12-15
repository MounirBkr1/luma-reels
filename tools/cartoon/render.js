// node tools/cartoon/render.js <data.json> <scenes.js> <out.mp4|stills_dir> [t1,t2,...]
// Films the canvas engine frame by frame (30 fps) with Playwright's Chromium and pipes JPEGs to ffmpeg.
const { chromium } = require('playwright'); const fs = require('fs'); const path = require('path'); const { spawn } = require('child_process');
(async () => {
  const [dataPath, scenesPath, out, times] = process.argv.slice(2);
  const data = JSON.parse(fs.readFileSync(dataPath)); const FPS = 30;
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1080, height: 1920 } });
  const errors = []; p.on('pageerror', e => errors.push(String(e)));
  await p.goto('file://' + path.join(__dirname, 'index.html'));
  await p.addScriptTag({ path: path.resolve(scenesPath) });
  await p.evaluate(async d => { await document.fonts.load('900 50px Montserrat'); await document.fonts.load('700 50px Fredoka'); setData(d); }, data);
  const missing = await p.evaluate(d => d.lines.map(l => l.scene).filter(s => !SCENES[s]), data);
  if (errors.length || missing.length) { console.error('SCENE ERROR', errors, 'missing:', missing); process.exit(2); }
  const grab = async t => Buffer.from((await p.evaluate(t => { drawFrame(t); return document.getElementById('c').toDataURL('image/jpeg', 0.93); }, t)).split(',')[1], 'base64');
  if (times) { fs.mkdirSync(out, { recursive: true }); for (const t of times.split(',')) fs.writeFileSync(path.join(out, `s_${(+t).toFixed(2).padStart(6, '0')}.jpg`), await grab(+t)); }
  else {
    const N = Math.round(data.total * FPS);
    const ff = spawn('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'image2pipe', '-framerate', '' + FPS, '-c:v', 'mjpeg', '-i', '-', '-c:v', 'libx264', '-preset', 'medium', '-crf', '19', '-pix_fmt', 'yuv420p', out], { stdio: ['pipe', 'inherit', 'inherit'] });
    // optional cover frames first (LEAD_JPG, LEAD_FRAMES): platforms that take the first frame as the thumbnail show the cover
    const lead = process.env.LEAD_JPG ? fs.readFileSync(process.env.LEAD_JPG) : null;
    for (let i = 0; lead && i < +(process.env.LEAD_FRAMES || 0); i++) if (!ff.stdin.write(lead)) await new Promise(r => ff.stdin.once('drain', r));
    for (let i = 0; i < N; i++) { const buf = await grab(i / FPS); if (!ff.stdin.write(buf)) await new Promise(r => ff.stdin.once('drain', r)); if (i % 300 == 0) console.log('frame', i, '/', N); }
    ff.stdin.end(); await new Promise(r => ff.on('close', r));
  }
  if (errors.length) { console.error('SCENE ERROR', errors); process.exit(2); }
  await b.close();
})();
