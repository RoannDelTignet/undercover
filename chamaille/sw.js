// L'ancienne adresse renvoie vers ../les-relous/ : on efface la copie gardée sur l'appareil.
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil((async () => {
  await caches.delete('chamaille'); await self.registration.unregister();
  for (const c of await self.clients.matchAll({ type: 'window' })) if (c.url.includes('/chamaille/')) c.navigate(c.url).catch(() => {});
})()));
