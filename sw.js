// Gröönkram: Hintergrunddienst für den Offline-Betrieb. Bei jeder neuen Version ändert sich der Cache-Name;
// die neue Version wartet, bis die Nutzerin in der App auf »Aktualisieren« tippt.
const CACHE = 'groeoenkram-1.2.1-9549d949';
const FILES = ["./", "index.html", "manifest.webmanifest", "fonts/bricolage-grotesque-latin-500-normal.woff2", "fonts/bricolage-grotesque-latin-700-normal.woff2", "fonts/nunito-sans-latin-400-normal.woff2", "fonts/nunito-sans-latin-600-normal.woff2", "fonts/nunito-sans-latin-700-normal.woff2", "fonts/caveat-latin-600-normal.woff2", "fonts/caveat-latin-700-normal.woff2", "icons/apple-touch-icon.png", "icons/icon-192.png", "icons/icon-512.png", "icons/icon-maskable-512.png", "icons/icon.svg"];
// Beim Installieren immer frisch vom Server laden, nie aus dem Browser-Zwischenspeicher (GitHub Pages hält Dateien bis zu 10 Minuten vor)
self.addEventListener('install', e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES.map(f => new Request(f, { cache: 'reload' }))))); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE && k.startsWith('groeoenkram-')).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('message', e => { if (e.data === 'skipWaiting') self.skipWaiting(); });
self.addEventListener('fetch', e => {
  const r = e.request; if (r.method !== 'GET' || new URL(r.url).origin !== location.origin) return;
  e.respondWith(caches.match(r, { ignoreSearch: true }).then(hit => hit || fetch(r).then(res => { if (res.ok && res.type === 'basic') { const cp = res.clone(); caches.open(CACHE).then(c => c.put(r, cp)); } return res; }).catch(() => r.mode === 'navigate' ? caches.match('index.html') : undefined)));
});
