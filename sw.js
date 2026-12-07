// Gröönkram: Hintergrunddienst für den Offline-Betrieb. Bei jeder neuen Version ändert sich der Cache-Name;
// die neue Version wird übernommen, sobald die App im Hintergrund ist oder neu startet (die App sendet dann »skipWaiting«).
const CACHE = 'groeoenkram-1.8.9-4158e7c0';
const FILES = ["./", "index.html", "manifest.webmanifest", "fonts/fredoka-latin-600-normal.woff2", "fonts/bricolage-grotesque-latin-500-normal.woff2", "fonts/bricolage-grotesque-latin-700-normal.woff2", "fonts/nunito-sans-latin-400-normal.woff2", "fonts/nunito-sans-latin-600-normal.woff2", "fonts/nunito-sans-latin-700-normal.woff2", "fonts/caveat-latin-600-normal.woff2", "fonts/caveat-latin-700-normal.woff2", "icons/apple-touch-icon-f70e07.png", "icons/badge-96-f70e07.png", "icons/icon-192-f70e07.png", "icons/icon-512-f70e07.png", "icons/icon-maskable-512-f70e07.png", "icons/icon-f70e07.svg"];
// Beim Installieren immer frisch vom Server laden, nie aus dem Browser-Zwischenspeicher (GitHub Pages hält Dateien bis zu 10 Minuten vor)
self.addEventListener('install', e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES.map(f => new Request(f, { cache: 'reload' }))))); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE && k.startsWith('groeoenkram-')).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('message', e => { if (e.data === 'skipWaiting') self.skipWaiting(); });
self.addEventListener('fetch', e => {
  const r = e.request, u = new URL(r.url); if (r.method !== 'GET' || u.origin !== location.origin) return;
  if (u.searchParams.has('pruef')) return; // Abgleich mit dem Server (checkServerFiles): immer direkt vom Server, nie aus dem Zwischenspeicher
  e.respondWith(caches.match(r, { ignoreSearch: true }).then(hit => hit || fetch(r).then(res => { if (res.ok && res.type === 'basic') { const cp = res.clone(); caches.open(CACHE).then(c => c.put(r, cp)); } return res; }).catch(() => r.mode === 'navigate' ? caches.match('index.html') : undefined)));
});

// Wöchentliche Erinnerung: liest die von der App abgelegte Kurzfassung und meldet sich einmal je Kalenderwoche
async function weekNotify() { const c = await caches.open('gk-remind'), r = await c.match('/__remind.json'); if (!r) return; const d = await r.json(), seen = await c.match('/__remind-shown.json'), last = seen ? await seen.json() : {};
  if (!d.n || (last.kw === d.kw && last.y === d.y)) return; await self.registration.showNotification('Gröönkram · Diese Woche', { body: d.n + (d.n === 1 ? ' Aufgabe' : ' Aufgaben') + ': ' + d.items.join(', ') + (d.n > d.items.length ? ' …' : ''), icon: 'icons/icon-192-f70e07.png', badge: 'icons/badge-96-f70e07.png', tag: 'gk-week', lang: 'de' });
  await c.put('/__remind-shown.json', new Response(JSON.stringify({ kw: d.kw, y: d.y }))); }
// Tägliche Frostwarnung: Vorhersage für die nächsten 20 Stunden; nur bei Frost und wenn Empfindliches im Beet steht, höchstens einmal am Tag
async function frostNotify() { const c = await caches.open('gk-remind'), r = await c.match('/__frost.json'); if (!r) return; const d = await r.json(); if (!d.on || typeof d.lon !== 'number' || !(d.names || []).length) return;
  const today = new Date().toISOString().slice(0, 10), seen = await c.match('/__frost-shown.json'), last = seen ? await seen.json() : {}; if (last.day === today) return;
  const res = await fetch('https://api.open-meteo.com/v1/forecast?latitude=' + d.lat + '&longitude=' + d.lon + '&hourly=temperature_2m&timezone=auto&forecast_days=2'); if (!res.ok) return; const w = await res.json(), now = Date.now();
  let min = null; (w.hourly && w.hourly.time || []).forEach((tm, i) => { const h = (Date.parse(tm) - now) / 3600e3; if (h > -1 && h < 20) { const v = w.hourly.temperature_2m[i]; if (min === null || v < min) min = v; } });
  if (min === null || min > 0.5) return;
  await self.registration.showNotification('Gröönkram · Nachtfrost', { body: 'Heute Nacht bis ' + String(Math.round(min)).replace('-', '−') + ' °C. Abdecken oder hereinholen: ' + d.names.slice(0, 5).join(', ') + (d.names.length > 5 ? ' …' : ''), icon: 'icons/icon-192-f70e07.png', badge: 'icons/badge-96-f70e07.png', tag: 'gk-frost' });
  await c.put('/__frost-shown.json', new Response(JSON.stringify({ day: today }))); }
self.addEventListener('periodicsync', e => { if (e.tag === 'gk-week') e.waitUntil(Promise.all([weekNotify().catch(() => { }), frostNotify().catch(() => { })])); });
self.addEventListener('message', e => { if (e.data === 'remindNow') e.waitUntil ? e.waitUntil(weekNotify()) : weekNotify(); if (e.data === 'frostNow') e.waitUntil ? e.waitUntil(frostNotify()) : frostNotify(); });
self.addEventListener('notificationclick', e => { e.notification.close(); e.waitUntil(self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(cs => { const w = cs[0]; return w ? w.focus() : self.clients.openWindow('./'); })); });
