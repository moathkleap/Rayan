/* يصوّر بيئة مرحلة إلى art/env/<عالم>-<مرحلة>/
   npm i three@0.187.0 playwright   (في مجلد خارج المشروع)
   node tools/env/bake.js <مجلد node_modules/three> [عالم=0] [مرحلة=0] */
const { chromium } = require('playwright'), fs = require('fs'), path = require('path'), http = require('http');
const [, , THREE_DIR, WI = '0', LI = '0'] = process.argv, ROOT = path.resolve(__dirname, '../..');
const OUT = path.join(ROOT, 'art/env', `${WI}-${LI}`), MIME = { '.js': 'text/javascript', '.html': 'text/html', '.css': 'text/css', '.svg': 'image/svg+xml', '.json': 'application/json' };
let level = '{}';
const srv = http.createServer((q, s) => {
  const u = decodeURIComponent(q.url.split('?')[0]);
  if (u === '/level.json') { s.setHeader('content-type', MIME['.json']); return s.end(level); }
  const f = u.startsWith('/three/') ? path.join(THREE_DIR, u.slice(7)) : path.join(ROOT, u === '/' ? 'index.html' : u);
  fs.readFile(f, (e, d) => { if (e) { s.statusCode = 404; return s.end(); } s.setHeader('content-type', MIME[path.extname(f)] || 'application/octet-stream'); s.end(d); });
});
(async () => {
  await new Promise((r) => srv.listen(0, r));
  const base = `http://localhost:${srv.address().port}`;
  const b = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  const p = await b.newPage(); p.on('pageerror', (e) => console.log('ERR', e.message)); p.on('console', (m) => { if (m.type() === 'error') console.log(m.text().slice(0, 500)); });
  // خريطة المرحلة من اللعبة نفسها
  await p.goto(base + "/?env=2d"); await p.waitForFunction('window.RN&&RN.Level&&RN.Env3D');
  level = await p.evaluate(([wi, li]) => {
    const l = new RN.Level(wi, li), T = RN.C.T, rows = [];
    for (let y = 0; y < l.h; y++) { const r = []; for (let x = 0; x < l.w; x++) r.push(l.tileAt(x, y)); rows.push(r); }
    const span = (a) => Math.max(...a) - Math.min(...a) + 1;
    const gates = [...new Set(Object.values(l.gates).filter((c) => c.length).map((c) => span(c.map((q) => q[0])) + ',' + span(c.map((q) => q[1]))))].map((k) => k.split(',').map(Number));
    return JSON.stringify({ T, rows, hash: RN.Env3D.hash(l), gates });
  }, [+WI, +LI]);
  await p.goto(base + '/tools/env/bake.html?level=/level.json'); await p.waitForFunction('window.done', null, { timeout: 100000 });
  fs.rmSync(OUT, { recursive: true, force: true }); fs.mkdirSync(OUT, { recursive: true });
  const save = (n, u) => fs.writeFileSync(path.join(OUT, n + '.webp'), Buffer.from(u.split(',')[1], 'base64'));
  const meta = { hash: JSON.parse(level).hash, back: {}, front: [] }, rect = (o) => [o.x, o.y, o.w, o.h];
  for (const o of await p.evaluate('bakeBack()')) { save(o.name, o.url); meta.back[o.name] = rect(o); }
  for (let i = 0; ; i++) { const o = await p.evaluate(`bakeFront(${i})`); if (!o) break; if (o.empty) continue; save(o.name, o.url); meta.front.push([o.name, ...rect(o)]); }
  const s = await p.evaluate('bakeSprites()'); save('sprites', s.url); save('clouds', s.clouds.url); meta.K = s.K; meta.sprites = s.meta; meta.clouds = s.clouds.list;
  fs.writeFileSync(path.join(OUT, 'meta.json'), JSON.stringify(meta));
  await b.close(); srv.close(); console.log('تم', OUT);
})().catch((e) => { console.error(e); process.exit(1); });
