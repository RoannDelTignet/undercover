// Garde le jeu sur le téléphone ; prend la dernière version quand il y a du réseau.
const C = 'undercover-3', F = ['./','manifest.webmanifest','police-600.woff2','police-800.woff2','icone-180.png','icone-192.png','icone-512.png', ...[...Array(13).keys()].flatMap(i => [`k${i}.jpg`, `a${i}.jpg`])];
self.addEventListener('install', e => e.waitUntil(caches.open(C).then(c => c.addAll(F)).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x.startsWith('undercover-') && x !== C).map(x => caches.delete(x)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  const cached = () => caches.match(e.request, { ignoreSearch: true }).then(r => r || (e.request.mode === 'navigate' ? caches.match('./') : Response.error()));
  const net = fetch(e.request).then(r => { if (r.ok) { const k = r.clone(); caches.open(C).then(c => c.put(e.request, k)); } return r; });
  const slow = new Promise(ok => setTimeout(() => cached().then(r => r.type === 'error' ? net.then(ok, () => ok(r)) : ok(r)), 2500));
  e.respondWith(Promise.race([net.catch(cached), slow]));
});
