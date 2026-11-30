const CACHE = 'juniorikiekko-pwa-v2-2-release';
const PREFIX = 'juniorikiekko-pwa-';
const ASSETS = ['./','./index.html','./manifest.webmanifest','./icon-192.png','./icon-512.png'];
const urls = ASSETS.map(p => new URL(p, self.registration.scope).href);
const index = urls[1];
async function refreshAssets() {
  const cache = await caches.open(CACHE);
  await cache.addAll(urls.map(url => new Request(url, {cache:'reload'})));
  for (const key of await caches.keys()) {
    if (key.startsWith(PREFIX) && key !== CACHE) await caches.delete(key);
  }
}
self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(urls.map(url => new Request(url, {cache:'reload'})))).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil((async () => {
    for (const key of await caches.keys()) if (key.startsWith(PREFIX) && key !== CACHE) await caches.delete(key);
    await self.clients.claim();
  })());
});
self.addEventListener('fetch', e => {
  const r = e.request;
  if (r.method !== 'GET' || !r.url.startsWith(self.registration.scope)) return;
  const url = new URL(r.url); url.search = ''; url.hash = '';
  const navigation = r.mode === 'navigate';
  if (!navigation && !urls.includes(url.href)) return;
  e.respondWith((async () => {
    const cache = await caches.open(CACHE);
    const key = navigation ? index : url.href;
    try {
      const response = await fetch(r, {cache:'no-store'});
      if (!response.ok) throw new Error('HTTP '+response.status);
      try { await cache.put(key, response.clone()); } catch (_) {}
      return response;
    } catch (_) {
      return (await cache.match(key)) || Response.error();
    }
  })());
});
self.addEventListener('message', e => {
  if (e.data?.type !== 'REFRESH_APP_CACHE') return;
  e.waitUntil(refreshAssets().then(() => e.ports[0]?.postMessage({ok:true})).catch(() => e.ports[0]?.postMessage({ok:false})));
});