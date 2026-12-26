// Meh OS: permet obrir el sistema sense connexió (les webs i el temps necessiten internet)
const CACHE = 'meh-os-v19';
const FITXERS = ['./', 'index.html', 'estil.css?v=19', 'fons.js?v=19', 'veu.js?v=19', 'xarxa.js?v=19', 'sistema.js?v=19', 'naan-idiomes.js?v=19', 'apps.js?v=19', 'naan.js?v=19', 'jocs.js?v=19', 'jocs2.js?v=19', 'apps2.js?v=19', 'apps3.js?v=19', 'apps4.js?v=19', 'jocs3.js?v=19', 'sistema2.js?v=19', 'lletra/LiberationSans-Regular.woff2', 'lletra/LiberationSans-Bold.woff2', 'icona.svg', 'fons-herba.svg', 'manifest.webmanifest'];
self.addEventListener('install', e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(FITXERS)).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin || !u.pathname.includes('/os/')) return;
  e.respondWith(fetch(e.request).then(r => { const c = r.clone(); caches.open(CACHE).then(k => k.put(e.request, c)); return r; }).catch(() => caches.match(e.request)));
});
// avisos quan Meh OS està tancat (els envia el servidor de la Raspberry Pi; no porten el contingut del missatge)
self.addEventListener('push', e => {
  let d = {}; try { d = e.data ? e.data.json() : {}; } catch (er) {}
  e.waitUntil(self.registration.showNotification(d.titol || 'Meh OS', { body: d.text || 'Tens un missatge o una trucada nova.', icon: 'icona.svg', badge: 'icona.svg', tag: 'meh-os', renotify: true }));
});
self.addEventListener('notificationclick', e => {
  e.notification.close();
  e.waitUntil(self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(ll => { const c = ll.find(x => x.url.includes('/os/')); return c ? c.focus() : self.clients.openWindow('./'); }));
});
