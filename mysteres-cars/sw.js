// Garde le jeu sur l'appareil. Chaque fichier est rangé avec son empreinte : une mise à jour ne télécharge
// que ce qui a changé, et ne prend effet qu'au prochain lancement (jamais au milieu d'une partie).
const C = 'mysteres-cars', H = {"data/musique-electro.json":"63ace1b34adb9d1f","data/musique-hiphop.json":"328abd40e33d596e","data/musique-japonaise.json":"22aeda091b28edc5","data/musique-kpop.json":"ab36da90d7d15c46","data/musique-orientale.json":"69df2bb5a32a6224","data/musique-pop.json":"2ca742c6bcdc7e42","data/musique-rock.json":"28a06744d7e9a3da","data/pieces.json":"0c5c75fd02e427b4","icone-180.png":"6ae092fce4d9a644","icone-192.png":"92fdbaa71d856b83","icone-512.png":"34f006b6fbfdced9","index.html":"5eff8dd2dac4e031","js/ambiances.js":"d7f225a1f838b643","js/chateau.js":"7bfcabb487b43b1a","js/ciel.js":"598effbcaea552ea","js/circuit.js":"d1c06bb7028fed17","js/collisions.js":"2326a844a3a707c0","js/course.js":"d45f324cff70b48d","js/decor.js":"5358064213d22c22","js/grotte.js":"18929bc77cd38284","js/jungle.js":"67536066795a27c0","js/main.js":"f20a6e6524db2643","js/meteo.js":"36e4073ae9222ab6","js/mondes.js":"0af69ab36797437e","js/moteurs.js":"63df6695520afbec","js/musiques.js":"66a1cc885677eb2b","js/ocean.js":"ed23ef31461be8fb","js/ouvrages.js":"c7ed36bbaf2f62b5","js/plage.js":"95cca74dc3237f4d","js/son.js":"65b8521350d72160","js/three.js":"e6cd06071accf84a","js/tokyo.js":"e8e18eca6de77597","js/trace.js":"d79f730e8b177e0b","js/traces.js":"03aabfa703e155a7","js/voiture.js":"362c74a8ea117d58","manifest.webmanifest":"effd33925765a9a6","polices/fredoka.woff2":"27d49d7c8362279b","polices/pacifico.woff2":"1a47a54e53bbfd3c","polices/sairacondensed.woff2":"4773efcf48db56fc","style.css":"bef780ffd14b366f","tex/affiches.jpg":"08bbfd7d07974333","tex/automne.webp":"35603324ca735c7a","tex/banderoles.jpg":"9ad53898de516609","tex/bois.jpg":"d9163855e41fb3fe","tex/bougainvillier.webp":"0cfd2ce2ed77ec35","tex/champs.webp":"081dd22ac46c9b49","tex/chaume.jpg":"a99b6717f9dff562","tex/decor-chateau.jpg":"cb6856ca44312827","tex/decor-ciel.jpg":"f3b183baa30d58fc","tex/decor-grotte.jpg":"d2519c8db0b078bc","tex/decor-jungle.jpg":"9bfab55243c5492b","tex/decor-ocean.jpg":"8d6e4ddfb71a6144","tex/decor-plage.jpg":"90dc8b1484780e20","tex/decor-sakura.jpg":"2609149d472eb82d","tex/ecorce.jpg":"8aa421b0e50d9e63","tex/feuilles.webp":"06dee4b2454b6daf","tex/garage-chateau.jpg":"7939f2bb86eec9bd","tex/garage-ciel.jpg":"035e3316d3e1623f","tex/garage-grotte.jpg":"3a91e84861d7c20b","tex/garage-jungle.jpg":"781dd7f98a0ef66e","tex/garage-ocean.jpg":"4fbfdc5d82d07caa","tex/garage-plage.jpg":"2428a44004edcf0f","tex/garage-sakura.jpg":"d46cb7279b326d6f","tex/gravier.jpg":"3d53a01fc4ead93f","tex/grotte.jpg":"3cb3183d228f2328","tex/herbe.jpg":"6d3821c0556bb487","tex/hibiscus.webp":"03abfd16e5960469","tex/monstera.webp":"b42afaeb15eebde2","tex/neons.jpg":"377ba9d26604b155","tex/nuage1.webp":"7de3de8e5c874cc6","tex/nuage2.webp":"1217a84ee287d482","tex/palme.webp":"43efa183d641a774","tex/pave.jpg":"faaccd05285b6135","tex/pierre.jpg":"afaa815a3b5bbd65","tex/pin.webp":"843473eb7a93485a","tex/plage.jpg":"34aa7f58bf3a840f","tex/prairie.jpg":"9dacb418c9ad9574","tex/public.webp":"7450e02045ab7608","tex/reflets-chateau.jpg":"fa29073edd061af3","tex/reflets-ciel.jpg":"d39efaf12c7594f6","tex/reflets-grotte.jpg":"0766a85db1aeedaa","tex/reflets-jungle.jpg":"e264340d70c1a094","tex/reflets-ocean.jpg":"172c007faa8178d4","tex/reflets-plage.jpg":"e3e73860faac863c","tex/reflets-sakura.jpg":"4c43e5cb7dee8aa6","tex/roche.jpg":"7357ab52870867a0","tex/roses.webp":"837d3bb25aa658e8","tex/route.jpg":"c7f7cb63c6428ae9","tex/sable.jpg":"919fe26d3f4ce130","tex/sakura.webp":"89c78150a0e8b14b","tex/sapin.webp":"6ee1ac585d04cc98","tex/sousbois.jpg":"1a76c55a2e8b855d","tex/terre.jpg":"d2a354419e23eda1","tex/vue-chateau.jpg":"8264c07262b977a1","tex/vue-ciel.jpg":"e7e01705b53002de","tex/vue-grotte.jpg":"82e5e909337fbd30","tex/vue-jungle.jpg":"3423738fdb8475b5","tex/vue-ocean.jpg":"b16a59176a22e6e8","tex/vue-plage.jpg":"95ee296080f312f5","tex/vue-tokyo.jpg":"b26e1e5e5a5c742f"};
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
