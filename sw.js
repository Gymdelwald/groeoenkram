// Gröönkram: Hintergrunddienst für den Offline-Betrieb. Bei jeder neuen Version ändert sich der Cache-Name;
// die neue Version wird übernommen, sobald die App im Hintergrund ist oder neu startet (die App sendet dann »skipWaiting«).
const CACHE = 'groeoenkram-1.6.0-7ac5d272';
const FILES = ["./", "index.html", "manifest.webmanifest", "fonts/bricolage-grotesque-latin-500-normal.woff2", "fonts/bricolage-grotesque-latin-700-normal.woff2", "fonts/nunito-sans-latin-400-normal.woff2", "fonts/nunito-sans-latin-600-normal.woff2", "fonts/nunito-sans-latin-700-normal.woff2", "fonts/caveat-latin-600-normal.woff2", "fonts/caveat-latin-700-normal.woff2", "icons/apple-touch-icon.png", "icons/icon-192.png", "icons/icon-512.png", "icons/icon-maskable-512.png", "icons/icon.svg"];
// Beim Installieren immer frisch vom Server laden, nie aus dem Browser-Zwischenspeicher (GitHub Pages hält Dateien bis zu 10 Minuten vor)
self.addEventListener('install', e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES.map(f => new Request(f, { cache: 'reload' }))))); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE && k.startsWith('groeoenkram-')).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('message', e => { if (e.data === 'skipWaiting') self.skipWaiting(); });
self.addEventListener('fetch', e => {
  const r = e.request; if (r.method !== 'GET' || new URL(r.url).origin !== location.origin) return;
  e.respondWith(caches.match(r, { ignoreSearch: true }).then(hit => hit || fetch(r).then(res => { if (res.ok && res.type === 'basic') { const cp = res.clone(); caches.open(CACHE).then(c => c.put(r, cp)); } return res; }).catch(() => r.mode === 'navigate' ? caches.match('index.html') : undefined)));
});

// Wöchentliche Erinnerung: liest die von der App abgelegte Kurzfassung und meldet sich einmal je Kalenderwoche
async function weekNotify() { const c = await caches.open('gk-remind'), r = await c.match('/__remind.json'); if (!r) return; const d = await r.json(), seen = await c.match('/__remind-shown.json'), last = seen ? await seen.json() : {};
  if (!d.n || (last.kw === d.kw && last.y === d.y)) return; await self.registration.showNotification('Gröönkram · Diese Woche', { body: d.n + (d.n === 1 ? ' Aufgabe' : ' Aufgaben') + ': ' + d.items.join(', ') + (d.n > d.items.length ? ' …' : ''), icon: 'icons/icon-192.png', badge: 'icons/icon-192.png', tag: 'gk-week', lang: 'de' });
  await c.put('/__remind-shown.json', new Response(JSON.stringify({ kw: d.kw, y: d.y }))); }
self.addEventListener('periodicsync', e => { if (e.tag === 'gk-week') e.waitUntil(weekNotify()); });
self.addEventListener('message', e => { if (e.data === 'remindNow') e.waitUntil ? e.waitUntil(weekNotify()) : weekNotify(); });
self.addEventListener('notificationclick', e => { e.notification.close(); e.waitUntil(self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(cs => { const w = cs[0]; return w ? w.focus() : self.clients.openWindow('./'); })); });
