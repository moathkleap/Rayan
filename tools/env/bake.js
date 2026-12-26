/* يصوّر بيئة العوالم الثلاثية الأبعاد:
     art/env/<عالم>/            ما تشترك فيه المراحل: العناصر والأعداء والخلفيات بأجوائها
     art/env/<رقم>-<مرحلة>/    أرض كل مرحلة
   npm i three@0.187.0 playwright   (في مجلد خارج المشروع)
   node tools/env/bake.js <مجلد node_modules/three> <عمل> [عمل ...]
   والعمل: <رقم العالم>-<shared|boss|مرحلة>، مثل 0-shared 0-boss 1-3 */
const { chromium } = require('playwright'), fs = require('fs'), path = require('path'), http = require('http');
const [, , THREE_DIR, ...JOBS] = process.argv, ROOT = path.resolve(__dirname, '../..'), ART = path.join(ROOT, 'art/env');
const WORLDS = [{ dir: 'forest', page: 'bake-page.js' }, { dir: 'desert', page: 'desert-page.js' }, { dir: 'ice', page: 'ice-page.js' }, { dir: 'lava', page: 'lava-page.js' }, { dir: 'sky', page: 'sky-page.js', light: 'storm' }, { dir: 'stars', page: 'stars-page.js', light: 'storm' }, { dir: 'dark', page: 'dark-page.js', light: 'storm' }];
const THEMES = ['day', 'gold', 'eve', 'storm'];
const LEVEL_THEME = ['day', 'day', 'gold', 'gold', 'eve', 'eve', 'storm', 'storm'];
const MIME = { '.js': 'text/javascript', '.html': 'text/html', '.css': 'text/css', '.svg': 'image/svg+xml', '.json': 'application/json' };
const files = {};
const srv = http.createServer((q, s) => {
  const u = decodeURIComponent(q.url.split('?')[0]);
  if (files[u]) { s.setHeader('content-type', MIME['.json']); return s.end(files[u]); }
  const f = u.startsWith('/three/') ? path.join(THREE_DIR, u.slice(7)) : path.join(ROOT, u === '/' ? 'index.html' : u);
  fs.readFile(f, (e, d) => { if (e) { s.statusCode = 404; return s.end(); } s.setHeader('content-type', MIME[path.extname(f)] || 'application/octet-stream'); s.end(d); });
});
const rect = (o) => [o.x, o.y, o.w, o.h];
const save = (dir, n, u) => fs.writeFileSync(path.join(dir, n + '.webp'), Buffer.from(u.split(',')[1], 'base64'));
(async () => {
  await new Promise((r) => srv.listen(0, r));
  const base = `http://localhost:${srv.address().port}`;
  const b = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  const open = async (q) => {
    const p = await b.newPage();
    p.on('pageerror', (e) => { console.error('ERR', e.message); process.exit(1); }); p.on('console', (m) => { if (m.type() === 'error') console.log(m.text().slice(0, 500)); });
    await p.goto(base + '/tools/env/bake.html?' + q); await p.waitForFunction('window.done', null, { timeout: 100000 });
    return p;
  };
  // الخرائط من اللعبة نفسها
  const g = await b.newPage(); await g.goto(base + '/?env=2d'); await g.waitForFunction('window.RN&&RN.Level&&RN.Env3D');
  const all = await g.evaluate((n) => Array.from({ length: n }, (_, wi) => Array.from({ length: 8 }, (_, li) => {
    const l = new RN.Level(wi, li), rows = [], span = (a) => Math.max(...a) - Math.min(...a) + 1;
    for (let y = 0; y < l.h; y++) { const r = []; for (let x = 0; x < l.w; x++) r.push(l.tileAt(x, y)); rows.push(r); }
    const gates = Object.values(l.gates).filter((c) => c.length && l.tileAt(...c[0]) === RN.C.T.GATE).map((c) => [span(c.map((q) => q[0])), span(c.map((q) => q[1]))]);
    return { T: RN.C.T, rows, hash: RN.Env3D.hash(l), gates, torches: l.entities.filter((e) => /^(torch|mirror|beamSource)$/.test(e.type)).map((e) => e.x), secrets: l.entities.filter((e) => e.type === 'secretZone').map((e) => ({ x: e.x, y: e.y })), goal: (l.entities.find((e) => e.type === 'goalGate') || {}).x };
  })), WORLDS.length); await g.close();
  all.forEach((levels, w) => {
    const uniq = [...new Set(levels.flatMap((l) => l.gates.map(String)))].map((k) => k.split(',').map(Number));
    levels.forEach((l, i) => { files[`/level${w}-${i}.json`] = JSON.stringify(Object.assign(l, { gates: uniq })); });
  });
  for (const name of JOBS) {
    const [w, job] = name.split('-'), world = WORLDS[w], levels = all[w], page = 'page=' + world.page, L = (i) => `level=/level${w}-${i}.json&${page}`;
    if (job === 'boss') {
      const dir = path.join(ART, world.dir); fs.mkdirSync(dir, { recursive: true });
      const p = await open(L(7) + '&what=boss&theme=' + (world.light || 'day')), o = await p.evaluate('bakeBoss()');
      save(dir, 'boss', o.url); fs.writeFileSync(path.join(dir, 'boss.json'), JSON.stringify(o.meta)); await p.close();
    } else if (job === 'shared') {
      const dir = path.join(ART, world.dir); fs.mkdirSync(dir, { recursive: true });
      const meta = { themes: {} };
      for (const t of THEMES) {
        const p = await open(`${L(7)}&what=${t === 'day' ? 'shared' : 'back'}&theme=${t}`);
        const back = meta.themes[t] = {};
        for (const o of await p.evaluate('bakeBack()')) { save(dir, `${t}-${o.name}`, o.url); back[o.name] = rect(o); }
        const c = await p.evaluate('bakeClouds()'); save(dir, `${t}-clouds`, c.url); meta.clouds = c.list;
        if (t === 'day') { const s = await p.evaluate('bakeSprites()'); save(dir, 'sprites', s.url); meta.K = s.K; meta.sprites = s.meta; }
        await p.close();
      }
      fs.writeFileSync(path.join(dir, 'meta.json'), JSON.stringify(meta));
    } else {
      const dir = path.join(ART, name), theme = LEVEL_THEME[job], meta = { hash: levels[job].hash, theme, front: [] };
      const p = await open(`${L(job)}&what=front&theme=${theme}`);
      fs.rmSync(dir, { recursive: true, force: true }); fs.mkdirSync(dir, { recursive: true });
      for (let i = 0; ; i++) { const o = await p.evaluate(`bakeFront(${i})`); if (!o) break; if (o.empty) continue; save(dir, o.name, o.url); meta.front.push([o.name, ...rect(o)]); }
      Object.assign(meta, await p.evaluate('window.extras ? extras() : {}'));
      fs.writeFileSync(path.join(dir, 'meta.json'), JSON.stringify(meta)); await p.close();
    }
    console.log('تم', name);
  }
  await b.close(); srv.close();
})().catch((e) => { console.error(e); process.exit(1); });
