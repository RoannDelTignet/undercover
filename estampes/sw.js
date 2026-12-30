// Garde le jeu sur l'appareil. Chaque fichier est rangé avec son empreinte : une mise à jour ne télécharge
// que ce qui a changé, et prend effet dès la page suivante (la page ouverte garde ses scripts).
const C = 'estampes', H = {"ambiance.js":"66baff3a46536f06","atelier.js":"cda57643d4c9ac09","contour-data.js":"cb49f9f8f8b31ade","contour.js":"654435ead2d823e5","estampes.js":"687faf141ce5b067","icone-180.png":"fd6a0f46ce7c70b9","icone-192.png":"2801ea02369f9afe","icone-512.png":"deb93a16eb4642f8","img/dragon.jpg":"caecd494968d0dad","img/grue.jpg":"ddb2b0a11dc28065","img/kitsune.jpg":"1aefaadb4ce23fc2","img/pagode.jpg":"13155196f0ffdb39","img/paon.jpg":"d3107f7d46564dc2","img/vague.jpg":"e777c737daeec089","index.html":"522c544f5a545b20","jeu.js":"1f590b2653725ab4","licences/apache-2.0.txt":"8707eef0533987ef","licences/mit-onnxruntime.txt":"2f07c72751aed997","licences/ofl-shippori-mincho.txt":"41fba056279be5f4","licences/ofl-zen-kaku-gothic-new.txt":"a4ebda09ff6a4a75","licences.txt":"bf079cb22ab77ca8","manifest.webmanifest":"4ff8d80396f06e12","musique.js":"f7e7e3ea649928b8","reglages.js":"05efc398536e51bc","seg-data.js":"b52541e5df5e7b18","seg-moteur.js":"9406e7e30843bdca","seg.js":"a4720d2d2374ec9d","solveur.js":"ede6ab84dffd1f74","texte.woff2":"4c85b668d7be24c4","titre.woff2":"02bbefc158c7f6ba","traitement.js":"d6e6d54efe339e11","verif.js":"c68bfca49d7a87ba"};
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
  await self.skipWaiting();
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
