/* SkyFire SDS v0.1 demo: app-shell caching only.
   This is NOT production SDS storage or genuine offline worker-report delivery. */
const CACHE_PREFIX = 'skyfire-sds-demo-shell-';
const CACHE_NAME = `${CACHE_PREFIX}v0.1-guided-root-1`;
const SHELL_URLS = [
  './',
  './index.html',
  './styles.css?v=skyfire-guided-v1',
  './app.mjs?v=skyfire-guided-v1',
  './model.mjs?v=skyfire-guided-v1',
  './manifest.webmanifest',
  './icons/skyfire-logo-192.jpg',
  './icons/skyfire-home-icon-v2.jpg',
  './icons/family-home/sds-teal-180.png',
  './icons/family-home/sds-teal-192.png',
  './icons/family-home/sds-teal-512.png',
  './icons/skyfire-logo-512.jpg'
];

self.addEventListener('install', event => {
  event.waitUntil((async () => {
    const cache = await caches.open(CACHE_NAME);
    await cache.addAll(SHELL_URLS);
    await self.skipWaiting();
  })());
});

self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    const keys = await caches.keys();
    await Promise.all(keys.filter(key => key.startsWith(CACHE_PREFIX) && key !== CACHE_NAME).map(key => caches.delete(key)));
    await self.clients.claim();
  })());
});

self.addEventListener('fetch', event => {
  const request = event.request;
  if (request.method !== 'GET') return;
  const url = new URL(request.url);
  if (url.origin !== self.location.origin || !url.href.startsWith(self.registration.scope)) return;
  // The root registration must not intercept the independently scoped UX preview.
  const relative = url.pathname.slice(new URL(self.registration.scope).pathname.length);
  if (relative.startsWith('ux-preview/')) return;
  if (request.mode === 'navigate' && relative !== '' && relative !== 'index.html') return;

  // This single-page demonstration has no backend, no personal data uploads, and no real SDS documents.
  if (request.mode === 'navigate') {
    event.respondWith((async () => {
      try {
        const fresh = await fetch(request);
        if (fresh.ok) (await caches.open(CACHE_NAME)).put('./index.html', fresh.clone());
        return fresh;
      } catch (_) {
        return (await (await caches.open(CACHE_NAME)).match('./index.html')) || Response.error();
      }
    })());
    return;
  }

  // Code modules use network-first online. Versioned app+model URLs must stay
  // paired; never prefer an old cached processing module for a new form.
  if (/\/(?:app|model)\.mjs$/.test(url.pathname)) {
    event.respondWith((async () => {
      const cache = await caches.open(CACHE_NAME);
      try {
        const fresh = await fetch(request, { cache: 'no-store' });
        if (!fresh.ok) throw new Error('Module HTTP '+fresh.status);
        await cache.put(request, fresh.clone());
        return fresh;
      } catch (_) {
        return (await cache.match(request)) || Response.error();
      }
    })());
    return;
  }

  event.respondWith((async () => {
    const cache = await caches.open(CACHE_NAME);
    const stored = await cache.match(request);
    if (stored) return stored;
    try {
      const response = await fetch(request);
      if (response.ok && response.type === 'basic') await cache.put(request, response.clone());
      return response;
    } catch (_) {
      return Response.error();
    }
  })());
});