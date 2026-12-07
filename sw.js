const CACHE_NAME = 'news-portal-test-v17';
const STATIC_ASSETS = [
  '/news-hub-test/',
  '/news-hub-test/index.html',
  '/news-hub-test/bengali.html',
  '/news-hub-test/national.html',
  '/news-hub-test/world.html',
  '/news-hub-test/opinion.html',
  '/news-hub-test/neighbour.html',
  '/news-hub-test/player.html',
  '/news-hub-test/india_watch.html',
  '/news-hub-test/manifest.json',
  '/news-hub-test/icons/icon-192.png',
  '/news-hub-test/icons/icon-512.png',
  '/news-hub-test/data/geo-utils.js',
  '/news-hub-test/data/geo-districts.js',
  '/news-hub-test/data/geo-states.js',
  '/news-hub-test/data/geo-countries.js',
];

// HTML pages — always fetch fresh, these change with every deploy
const HTML_PAGES = [
  '/news-hub-test/', '/news-hub-test/index.html',
  '/news-hub-test/bengali.html', '/news-hub-test/national.html', '/news-hub-test/world.html',
  '/news-hub-test/opinion.html', '/news-hub-test/neighbour.html', '/news-hub-test/player.html', '/news-hub-test/india_watch.html',
];

self.addEventListener('install', e => {
  e.waitUntil(
    caches.open(CACHE_NAME).then(cache => cache.addAll(STATIC_ASSETS))
  );
  self.skipWaiting();
});

self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys().then(keys =>
      Promise.all(keys.filter(k => k !== CACHE_NAME).map(k => caches.delete(k)))
    )
  );
  self.clients.claim();
});

// Fetch strategy:
//   HTML pages + videos.json → network first, cache fallback (always fresh)
//   geo data / manifest      → cache first, network fallback (rarely changes)
self.addEventListener('fetch', e => {
  const url = new URL(e.request.url);
  const isHtml = HTML_PAGES.some(p => url.pathname === p || url.pathname.endsWith('.html'));
  const isData = url.pathname.includes('videos.json');

  if (isHtml || isData) {
    e.respondWith(
      fetch(e.request)
        .then(res => {
          const clone = res.clone();
          caches.open(CACHE_NAME).then(c => c.put(e.request, clone));
          return res;
        })
        .catch(() => caches.match(e.request))
    );
    return;
  }

  e.respondWith(
    caches.match(e.request).then(cached => cached || fetch(e.request))
  );
});
