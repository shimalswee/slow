const CACHE = 'stillness-dec19f7f02';
const FILES = ["./","index.html","apple-touch-icon.png","icon-192.png","icon-512.png","icon.svg","manifest.webmanifest","maskable-512.png","index-EpHumZv5.js","index-D7jhrS0p.css"];
const scope = self.registration.scope;
const url = (f) => new URL(f, scope).href;

self.addEventListener('install', (e) => {
  e.waitUntil(
    caches.open(CACHE).then((c) => c.addAll(FILES.map(url))).then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => (k.startsWith('stillness-') && k !== CACHE) || k === 'slow-v1').map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

const timeout = (p, ms) =>
  new Promise((ok, fail) => {
    const t = setTimeout(() => fail(new Error('timeout')), ms);
    p.then((v) => { clearTimeout(t); ok(v); }, (e) => { clearTimeout(t); fail(e); });
  });

self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== location.origin) return;

  // The page itself: network first, so a new deploy shows up on the very next open.
  // Falls back to the saved copy when offline or the network is slow.
  if (req.mode === 'navigate') {
    e.respondWith(
      timeout(fetch(req), 3000)
        .then((res) => {
          if (res.ok) {
            const copy = res.clone();
            caches.open(CACHE).then((c) => c.put(url('./index.html'), copy));
          }
          return res;
        })
        .catch(() => caches.match(url('./index.html')).then((hit) => hit || caches.match(url('./'))))
    );
    return;
  }

  // Scripts, styles, icons: file names carry a content hash, so the saved copy is always right.
  e.respondWith(
    caches.match(req, { ignoreSearch: true, ignoreVary: true }).then(
      (hit) =>
        hit ||
        fetch(req).then((res) => {
          if (res.ok) {
            const copy = res.clone();
            caches.open(CACHE).then((c) => c.put(req, copy));
          }
          return res;
        })
    )
  );
});
