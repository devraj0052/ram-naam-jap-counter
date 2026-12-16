const CACHE_NAME = 'shri-ram-jap-v5';

const getScopedPath = (relativePath) => {
  try {
    return new URL(relativePath, self.registration.scope).pathname;
  } catch {
    return relativePath.replace(/^\./, '');
  }
};

const getStaticAssets = () => [
  getScopedPath('./'),
  getScopedPath('./index.html'),
  getScopedPath('./manifest.webmanifest'),
  getScopedPath('./icon-192.png'),
  getScopedPath('./icon-512.png'),
  getScopedPath('./favicon.ico'),
  getScopedPath('./assets/ram/darshan_1.png'),
];

// Install: Cache critical static assets with repository subpath awareness
self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => {
      console.log('[ServiceWorker] Caching app shell for scope:', self.registration.scope);
      return cache.addAll(getStaticAssets());
    })
  );
  self.skipWaiting();
});

// Activate: Cleanup older caches
self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) => {
      return Promise.all(
        keys.map((key) => {
          if (key !== CACHE_NAME) {
            console.log('[ServiceWorker] Removing old cache', key);
            return caches.delete(key);
          }
        })
      );
    })
  );
  self.clients.claim();
});

// Fetch: Strategy
self.addEventListener('fetch', (event) => {
  const url = new URL(event.request.url);

  // For API calls: Network-First with offline vs server error diagnosis
  if (url.pathname.includes('/api/')) {
    event.respondWith(
      fetch(event.request).catch(() => {
        const isOffline = typeof navigator !== 'undefined' && !navigator.onLine;
        const msg = isOffline
          ? 'You are currently offline. Local changes have been saved and will sync automatically when connected.'
          : 'Unable to reach backend server. Local counting and history remain available offline.';
        return new Response(
          JSON.stringify({
            offline: isOffline,
            error: msg,
            message: msg,
          }),
          {
            status: 503,
            headers: { 'Content-Type': 'application/json' },
          }
        );
      })
    );
    return;
  }

  // Only cache GET requests
  if (event.request.method !== 'GET') {
    return;
  }

  // Navigation requests (HTML): Network-First so new deployments load immediately, with offline cache fallback
  if (event.request.mode === 'navigate') {
    event.respondWith(
      fetch(event.request)
        .then((networkResponse) => {
          if (networkResponse && networkResponse.status === 200) {
            const responseToCache = networkResponse.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put(event.request, responseToCache));
          }
          return networkResponse;
        })
        .catch(() => {
          return caches.match(event.request).then(
            (cached) =>
              cached ||
              caches.match(getScopedPath('./index.html')).then((idx) => idx || caches.match(getScopedPath('./')))
          );
        })
    );
    return;
  }

  // Static assets, fonts, and images: Cache-First with background refresh (Stale-While-Revalidate)
  event.respondWith(
    caches.match(event.request).then((cachedResponse) => {
      if (cachedResponse) {
        fetch(event.request)
          .then((networkResponse) => {
            if (
              networkResponse &&
              networkResponse.status === 200 &&
              (networkResponse.type === 'basic' || networkResponse.type === 'cors')
            ) {
              caches.open(CACHE_NAME).then((cache) => cache.put(event.request, networkResponse));
            }
          })
          .catch(() => {});
        return cachedResponse;
      }

      return fetch(event.request).then((networkResponse) => {
        if (
          !networkResponse ||
          networkResponse.status !== 200 ||
          (networkResponse.type !== 'basic' && networkResponse.type !== 'cors')
        ) {
          return networkResponse;
        }
        const responseToCache = networkResponse.clone();
        caches.open(CACHE_NAME).then((cache) => {
          cache.put(event.request, responseToCache);
        });
        return networkResponse;
      });
    })
  );
});

// Skip waiting message handler for clean updates
self.addEventListener('message', (event) => {
  if (event.data && event.data.type === 'SKIP_WAITING') {
    self.skipWaiting();
  }
});

// Background Sync: Re-sync pending Ram Naam counts when connectivity returns
self.addEventListener('sync', (event) => {
  if (event.tag === 'ramjap-sync-queue') {
    console.log('[ServiceWorker] Background sync event triggered: ramjap-sync-queue');
    event.waitUntil(
      self.clients.matchAll({ includeUncontrolled: true, type: 'window' }).then((clients) => {
        clients.forEach((client) => {
          client.postMessage({ type: 'TRIGGER_BACKGROUND_SYNC' });
        });
      })
    );
  }
});
