/* Rayan & Naya — Service Worker: تشغيل دون اتصال مع تحديث تلقائي */
const CACHE = 'rayan-naya-v22';
const ASSETS = [
  './',
  './index.html',
  './css/style.css',
  './manifest.webmanifest',
  './icon.svg',
  './js/main.js',
  './js/core/utils.js',
  './js/core/i18n.js',
  './js/core/input.js',
  './js/core/audio.js',
  './js/core/save.js',
  './js/core/engine.js',
  './js/game/config.js',
  './js/game/physics.js',
  './js/game/textures.js',
  './js/game/characters.js',
  './js/game/particles.js',
  './js/game/background.js',
  './js/game/env3d.js',
  './js/game/levelgen.js',
  './js/game/entities.js',
  './js/game/enemies.js',
  './js/game/bosses.js',
  './js/game/player.js',
  './js/game/achievements.js',
  './js/game/hud.js',
  './js/game/cinematics.js',
  './js/game/levelscene.js',
  './js/game/scenes.js',
  './js/game/rayan3d.js',
  './art/3d/rayan.bin',
  './art/3d/rayan.webp',
  './art/3d/rayan-lid.webp',
  './art/3d/naya.bin',
  './art/3d/naya.webp',
  './art/3d/naya-lid.webp',
  './art/env/dark/king.json',
  './art/env/dark/king.webp',
  './art/env/story/meta.json',
  './art/env/story/village.webp',
  './art/env/story/ruins.webp',
  './art/env/story/ruins-night.webp',
  './art/env/story/path.webp',
  './art/env/story/blades.webp',
  './art/env/story/swirl.webp',
  './art/env/story/islands.webp',
  './art/env/forest/gold-sky.webp',
  './art/env/forest/gold-clouds.webp',
  './art/env/dark/day-sky.webp',
  './art/env/dark/day-clouds.webp',
  './art/env/stars/day-sky.webp',
  './art/env/stars/day-clouds.webp',
  // بقية المراحل تُحفظ عند أول دخول إليها
  './art/env/forest/meta.json',
  './art/env/forest/sprites.webp',
  './art/env/forest/day-sky.webp',
  './art/env/forest/day-mountains.webp',
  './art/env/forest/day-valley.webp',
  './art/env/forest/day-clouds.webp',
  './art/env/0-0/meta.json',
  './art/env/0-0/g0.webp',
  './art/env/0-0/g1.webp',
  './art/env/0-0/g2.webp',
  './art/env/0-0/g3.webp',
  './art/env/0-0/g4.webp',
  './art/env/0-0/g5.webp',
  './art/env/0-0/g6.webp',
  './art/env/0-0/g7.webp',
  './js/vendor/three/three.custom.min.js',
];

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(ASSETS)));
  self.skipWaiting();
});

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

// شبكة أولاً: عند الاتصال يجلب أحدث نسخة دائمًا (فتظهر التحديثات فورًا)،
// ويحدّث الكاش في الخلفية، وعند انقطاع الشبكة يعود للنسخة المخزّنة.
self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET') return;
  e.respondWith(
    fetch(req)
      .then((res) => {
        if (res && res.ok && new URL(req.url).origin === self.location.origin) {
          const copy = res.clone();
          caches.open(CACHE).then((c) => c.put(req, copy));
        }
        return res;
      })
      .catch(() => caches.match(req).then((hit) => hit || caches.match('./index.html')))
  );
});
