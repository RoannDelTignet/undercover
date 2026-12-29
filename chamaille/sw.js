// Garde le jeu sur l'appareil. Chaque fichier est rangé avec son empreinte : une mise à jour ne télécharge
// que ce qui a changé, et ne prend effet qu'au prochain lancement (jamais au milieu d'une partie).
const C = 'chamaille', H = {"icone-180.png":"52fb618e2537846e","icone-192.png":"57da82971968b441","icone-512.png":"88098061a99b1a44","index.html":"af25ba27ea12d1c4","js/dessin.js":"84ded69f49259fe8","js/jeu.js":"7145614601b92521","js/sons.js":"dfa9e6c5462b4a3a","licences/ofl-lilita-one.txt":"255d5debbb80eb2e","licences/ofl-nunito.txt":"580df76c95a1ec5a","manifest.webmanifest":"39c449f56fb84136","style.css":"edfd07a7d3142327","texte.woff2":"3393d4ba18b988c6","titre.woff2":"250ffbe676bc8cf5"};
const cle = f => new URL(f + '?v=' + H[f], registration.scope).href;
const empreinte = async b => [...new Uint8Array(await crypto.subtle.digest('SHA-256', b))].slice(0, 8).map(x => x.toString(16).padStart(2, '0')).join('');
async function ranger(c, f) {
  if (await c.match(cle(f))) return;
  const r = await fetch(new URL(f === 'index.html' ? './' : f, registration.scope), { cache: 'no-cache' });
  if (!r.ok) throw Error(f + ' ' + r.status);
  const b = await r.arrayBuffer();
  if (await empreinte(b) !== H[f]) throw Error('version différente : ' + f);
  await c.put(cle(f), new Response(b, { headers: { 'content-type': r.headers.get('content-type') || 'application/octet-stream' } }));
}
self.addEventListener('install', e => e.waitUntil((async () => {
  const c = await caches.open(C), L = Object.keys(H);
  await Promise.all([0, 1, 2, 3].map(async () => { while (L.length) await ranger(c, L.shift()); }));
})()));
self.addEventListener('activate', e => e.waitUntil((async () => {
  const c = await caches.open(C), ok = new Set(Object.keys(H).map(cle));
  for (const k of await c.keys()) if (!ok.has(k.url)) await c.delete(k);
  await self.clients.claim();
})()));
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || !u.href.startsWith(registration.scope)) return;
  let f = decodeURIComponent(u.href.slice(registration.scope.length).split(/[?#]/)[0]) || 'index.html';
  if (!H[f]) return;
  e.respondWith(caches.open(C).then(c => c.match(cle(f))).then(r => r || fetch(e.request)));
});
