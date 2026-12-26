// Keeps the game on the device after the first visit, so it opens fast and without a connection.
// Files are fetched past the browser's own cache, so a new version never stores old files.
const VERSION = 'lekzing-64d4fdbda6cb', CORE = ["./", "app.js", "assets/board_a.webp", "assets/board_b.webp", "assets/board_light.webp", "assets/city.gz.json", "assets/city.json", "assets/dome.webp", "assets/env.json", "assets/grunge.webp", "assets/labels.webp", "city.js", "core.js", "fx.js", "game.js", "icons/icon-192.png", "icons/icon-512.png", "lib/chakra-petch-latin-500-normal.woff2", "lib/chakra-petch-latin-700-italic.woff2", "lib/chakra-petch-latin-700-normal.woff2", "lib/chakra-petch-thai-500-normal.woff2", "lib/chakra-petch-thai-700-italic.woff2", "lib/chakra-petch-thai-700-normal.woff2", "lib/font.css", "lib/three.min.js", "manifest.webmanifest", "models/asani.json", "models/asani.webp", "models/drone.json", "models/hemant.json", "models/hemant.webp", "models/ngao.json", "models/ngao.webp", "models/plerng.json", "models/plerng.webp", "models/sila.json", "models/sila.webp", "models/vayu.json", "models/vayu.webp", "models.js", "moves.js", "sound.js", "style.css", "track.js", "view.js"];
self.addEventListener('install', e => e.waitUntil(caches.open(VERSION).then(c => c.addAll(CORE.map(f => new Request(f, { cache: 'reload' })))).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(n => n.startsWith('lekzing-') && n !== VERSION).map(n => caches.delete(n)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url); if (e.request.method !== 'GET' || u.origin !== location.origin || !u.href.startsWith(self.registration.scope)) return;
  e.respondWith(caches.open(VERSION).then(async c => {
    const hit = await c.match(e.request, { ignoreSearch: true }); if (hit) return hit;
    const r = await fetch(u.href, { cache: 'reload' }); if (r.ok && r.status === 200) c.put(e.request, r.clone()).catch(() => {}); return r;
  }));
});
