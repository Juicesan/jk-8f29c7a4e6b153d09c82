const CACHE = 'juniorikiekko-pwa-v2-1-release';

const ASSETS = [
    './',
    './index.html',
    './manifest.webmanifest',
    './icon-192.png',
    './icon-512.png'
];

self.addEventListener('install', e => {
    e.waitUntil(
        caches.open(CACHE)
            .then(c => c.addAll(
                ASSETS.map(url =>
                    new Request(url, {cache: "reload"})
                )
            ))
            .then(() => self.skipWaiting())
    );
});

self.addEventListener('activate', e => {
    e.waitUntil(
        caches.keys()
            .then(keys => Promise.all(
                keys.filter(k =>
                    k.startsWith('juniorikiekko-pwa-')
                    && k !== CACHE
                ).map(k => caches.delete(k))
            ))
            .then(() => self.clients.claim())
    );
});

self.addEventListener('fetch', e => {
    if (
        e.request.method !== 'GET' ||
        new URL(e.request.url).origin !== self.location.origin
    ) return;

    if (e.request.mode === 'navigate') {
        e.respondWith(
            caches.open(CACHE)
                .then(c => c.match('./index.html'))
                .then(r => r || fetch(e.request))
        );
        return;
    }

    e.respondWith(
        caches.open(CACHE)
            .then(c => c.match(e.request))
            .then(r => r || fetch(e.request))
    );
});