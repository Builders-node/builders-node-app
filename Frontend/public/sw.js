/*
 * Retires the service worker that the old (Vite) build registered here.
 *
 * Browsers re-check this file on navigation; when they find this version they
 * install it, it clears every cache the old worker filled, unregisters itself
 * and reloads the open tabs once, so each lands on the current site instead of
 * a cached copy of the old one. After that no worker controls the site.
 */
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', (event) => {
  event.waitUntil(
    (async () => {
      const keys = await caches.keys();
      await Promise.all(keys.map((key) => caches.delete(key)));
      await self.registration.unregister();
      const clients = await self.clients.matchAll({ type: 'window' });
      for (const client of clients) client.navigate(client.url);
    })(),
  );
});
