// Keeps the game on the device after the first visit, so it opens fast and without a connection.
// Files are fetched past the browser's own cache, so a new version never stores old files.
const VERSION = 'lekzing-3d74fe81728a', CORE = ["./", "app.js", "arms.js", "assets/props.json", "core.js", "fx.js", "icons/icon-192.png", "icons/icon-512.png", "kitfx.js", "lib/chakra-petch-latin-500-normal.woff2", "lib/chakra-petch-latin-700-italic.woff2", "lib/chakra-petch-latin-700-normal.woff2", "lib/chakra-petch-thai-500-normal.woff2", "lib/chakra-petch-thai-700-italic.woff2", "lib/chakra-petch-thai-700-normal.woff2", "lib/font.css", "lib/three.min.js", "main.js", "manifest.webmanifest", "meta.js", "models/asani.json", "models/asani.webp", "models/drone.json", "models/hemant.json", "models/hemant.webp", "models/ngao.json", "models/ngao.webp", "models/plerng.json", "models/plerng.webp", "models/sila.json", "models/sila.webp", "models/vayu.json", "models/vayu.webp", "models.js", "path.js", "run.js", "sound.js", "style.css", "view.js", "world.js"];
self.addEventListener('install', e => e.waitUntil(caches.open(VERSION).then(c => c.addAll(CORE.map(f => new Request(f, { cache: 'reload' })))).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(n => n.startsWith('lekzing-') && n !== VERSION).map(n => caches.delete(n)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url); if (e.request.method !== 'GET' || u.origin !== location.origin || !u.href.startsWith(self.registration.scope)) return;
  e.respondWith(caches.open(VERSION).then(async c => {
    const hit = await c.match(e.request, { ignoreSearch: true }); if (hit) return hit;
    const r = await fetch(u.href, { cache: 'reload' }); if (r.ok && r.status === 200) c.put(e.request, r.clone()).catch(() => {}); return r;
  }));
});
