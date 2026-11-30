// Service Worker: App-Hülle offline verfügbar, Termine "network first" mit Fallback auf den letzten Stand.
// Alle Städte teilen sich eine Adresse: der Cache-Name enthält den eigenen Pfad, aufgeräumt wird nur der eigene.
const PFAD = new URL(self.registration.scope).pathname;
const EIGENE = `agenda:${PFAD}:`;
const CACHE = `${EIGENE}v37`;
const veraltet = (k) => k !== CACHE && (k.startsWith(EIGENE) || (PFAD.endsWith('/bonn/') && k.startsWith('bonner-agenda-')));
const SHELL = ['./', 'index.html', 'style.css', 'app.js', 'manifest.webmanifest', 'icon.svg', 'icon-192.png', 'icon-512.png'];

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(SHELL)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys().then((keys) => Promise.all(keys.filter(veraltet).map((k) => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', (e) => {
  const url = new URL(e.request.url);
  if (e.request.method !== 'GET' || url.origin !== location.origin) return;
  if (url.pathname === '/api/events' || !url.pathname.startsWith('/api/')) {
    e.respondWith(
      fetch(e.request).then((res) => {
        const copy = res.clone();
        caches.open(CACHE).then((c) => c.put(e.request, copy));
        return res;
      }).catch(() => caches.open(CACHE).then((c) => c.match(e.request, { ignoreSearch: true })))
    );
  }
});
