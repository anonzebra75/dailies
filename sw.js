// Keeps a copy of the app on the device so it opens without a connection
const CACHE = 'daily-v1';
const SDK = 'https://www.gstatic.com/firebasejs/13.4.0/firebase-';
const FILES = ['./', './index.html', SDK + 'app.js', SDK + 'auth.js', SDK + 'firestore.js'];
const HOSTS = [location.host, 'www.gstatic.com', 'fonts.googleapis.com', 'fonts.gstatic.com'];

self.addEventListener('install', e => {
  self.skipWaiting();
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES)));
});
self.addEventListener('activate', e => e.waitUntil(clients.claim()));

// Serve the saved copy right away, then refresh it in the background
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || !HOSTS.includes(new URL(e.request.url).host)) return;
  e.respondWith(caches.open(CACHE).then(async c => {
    const saved = await c.match(e.request);
    const fresh = fetch(e.request).then(r => {
      if (r.ok || r.type === 'opaque') c.put(e.request, r.clone());
      return r;
    });
    if (!saved) return fresh;
    e.waitUntil(fresh.catch(() => {}));
    return saved;
  }));
});
