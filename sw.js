const CACHE = 'shimi-taasi-v34.0-1';
const ASSETS = ['./', 'index.html', 'manifest.json?v=29.1', 'bootstrap.js?v=34.0', 'auth-link.js?v=31', 'auth-callback.js?v=31', 'sync-core.js?v=33.9', 'sync-store.js?v=33.9', 'parcel-store.js?v=33.9', 'packages.js?v=33.9', 'activity.js?v=34.0', 'sync.js?v=34.0', 'sync-config.js?v=31', 'sync.css?v=31.1', 'vendor/supabase.js?v=2.120.0', 'shopping.js?v=33.9', 'task-images.js?v=33.9', 'notebook.css?v=34.0', 'notebook.js?v=33.9', 'task-details.js?v=33.9', 'app.js?v=33.9', 'desktop.js?v=34.0', 'desktop.css?v=34.0', 'task-details.css?v=33.4', 'shopping.css?v=33.5', 'packages.css?v=33.9', 'progress.js?v=30.4', 'calendar-swipe.js?v=27.1', 'reorder.js?v=33.3', 'style.css?v=27.1', 'premium.css?v=30.2', 'atelier.css?v=28', 'playful.css?v=29', 'reorder.css?v=30.3', 'today.css?v=30.4.1', 'notebook.svg', 'icons/icon-v29-32.png', 'icons/icon-v29-180.png', 'icons/icon-v29-192.png', 'icons/icon-v29-512.png', 'fonts/heebo-400.ttf', 'fonts/heebo-500.ttf', 'fonts/heebo-600.ttf', 'fonts/heebo-700.ttf', 'fonts/heebo-800.ttf', 'fonts/heebo-900.ttf'];
self.addEventListener('install', event => event.waitUntil(caches.open(CACHE).then(cache => cache.addAll(ASSETS))));
self.addEventListener('activate', event => event.waitUntil(self.clients.claim()));
self.addEventListener('fetch', event => {
  const url = new URL(event.request.url);
  // Never cache auth, cloud snapshots, or other sites/apps on this GitHub origin.
  if (event.request.method !== 'GET' || url.origin !== location.origin || !url.href.startsWith(self.registration.scope)) return;
  event.respondWith(fetch(event.request).then(response => {
    if (response.ok && response.type === 'basic') {
      const copy = response.clone(); event.waitUntil(caches.open(CACHE).then(cache => cache.put(event.request, copy)));
    }
    return response;
  }).catch(async () => {
    const cache = await caches.open(CACHE);
    const cached = await cache.match(event.request);
    if (cached) return cached;
    if (event.request.mode === 'navigate') return (await cache.match(new URL('index.html', self.registration.scope).href)) || Response.error();
    return Response.error();
  }));
});
