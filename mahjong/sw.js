// Garde le jeu sur la tablette ; prend la dernière version quand il y a du réseau.
const C = 'mahjong-0bb8602c', F = ['./', 'manifest.webmanifest', 'icone-180.png', 'icone-192.png', 'icone-512.png'];
self.addEventListener('install', e => e.waitUntil(caches.open(C).then(c => c.addAll(F)).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x.startsWith('mahjong-') && x !== C).map(x => caches.delete(x)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  const cached = () => caches.open(C).then(c => c.match(e.request, { ignoreSearch: true }).then(r => r || (e.request.mode === 'navigate' ? c.match('./') : null))).then(r => r || Response.error());
  const net = fetch(e.request).then(r => { if (r.ok) { const k = r.clone(); caches.open(C).then(c => c.put(e.request, k)); } return r; });
  const slow = new Promise(ok => setTimeout(() => cached().then(r => r.type === 'error' ? net.then(ok, () => ok(r)) : ok(r)), 2500));
  e.respondWith(Promise.race([net.catch(cached), slow]));
});
