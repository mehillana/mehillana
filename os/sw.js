// Meh OS: permet obrir el sistema sense connexió (les webs i el temps necessiten internet)
const CACHE = 'meh-os-v5';
const FITXERS = ['./', 'index.html', 'estil.css?v=5', 'fons.js?v=5', 'xarxa.js?v=5', 'sistema.js?v=5', 'apps.js?v=5', 'icona.svg', 'fons-herba.svg', 'manifest.webmanifest'];
self.addEventListener('install', e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(FITXERS)).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin || !u.pathname.includes('/os/')) return;
  e.respondWith(fetch(e.request).then(r => { const c = r.clone(); caches.open(CACHE).then(k => k.put(e.request, c)); return r; }).catch(() => caches.match(e.request)));
});
