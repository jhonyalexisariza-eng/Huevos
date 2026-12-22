// Permite abrir la aplicación sin señal.
const CACHE = 'huevos-v1';
const SDK = ['app', 'auth', 'firestore'].map(n => `https://www.gstatic.com/firebasejs/13.4.0/firebase-${n}.js`);
self.addEventListener('install', e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(['./', 'manifest.json', 'icon.png', ...SDK]))); self.skipWaiting(); });
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x.startsWith('huevos-') && x !== CACHE).map(x => caches.delete(x)))).then(() => clients.claim())));
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  const sdk = u.href.startsWith('https://www.gstatic.com/firebasejs/');
  if (e.request.method !== 'GET' || (!sdk && u.origin !== location.origin)) return;
  const red = () => fetch(e.request).then(r => { if (r.ok) { const copia = r.clone(); caches.open(CACHE).then(c => c.put(e.request, copia)); } return r; });
  // Las librerías no cambian: primero la copia. La aplicación: primero la red, para recibir actualizaciones.
  e.respondWith(sdk ? caches.match(e.request).then(c => c || red()) : red().catch(() => caches.match(e.request, { ignoreSearch: true })));
});
