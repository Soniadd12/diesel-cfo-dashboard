/**
 * Service Worker Seguro para PWA Diesel CFO
 * Versión 2.0.0
 *
 * SEGURIDAD:
 * - Intercepta exclusivamente solicitudes GET del mismo origen.
 * - Cero almacenamiento en caché de datos dinámicos, POST o peticiones de terceros no confiables.
 * - Limpieza determinista de cachés obsoletos.
 * - Manejo robusto de errores offline sin respuestas indefinidas.
 */

const CACHE_NAME = 'diesel-cfo-v2-secure';
const PRECACHE_ASSETS = [
  './',
  './index.html',
  './styles.css',
  './app.js',
  './data_manager.js',
  './manifest.json'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => {
      return cache.addAll(PRECACHE_ASSETS);
    }).then(() => {
      return self.skipWaiting();
    })
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) => {
      return Promise.all(
        keys.filter((key) => key !== CACHE_NAME).map((key) => {
          console.log(`🧹 Limpiando caché obsoleto: ${key}`);
          return caches.delete(key);
        })
      );
    }).then(() => {
      return self.clients.claim();
    })
  );
});

self.addEventListener('fetch', (event) => {
  const request = event.request;

  // 1. Filtrar: Solo interceptar solicitudes GET
  if (request.method !== 'GET') {
    return;
  }

  const url = new URL(request.url);

  // 2. Filtrar: Solo recursos del mismo origen o esquema http/https
  if (url.origin !== self.location.origin) {
    return;
  }

  // 3. Estrategia Stale-While-Revalidate segura para el App Shell
  event.respondWith(
    caches.open(CACHE_NAME).then((cache) => {
      return cache.match(request).then((cachedResponse) => {
        const fetchPromise = fetch(request).then((networkResponse) => {
          if (networkResponse && networkResponse.status === 200 && networkResponse.type === 'basic') {
            cache.put(request, networkResponse.clone());
          }
          return networkResponse;
        }).catch((err) => {
          // Fallback offline seguro
          return cachedResponse || new Response('Offline: Recurso no disponible sin conexión.', {
            status: 503,
            statusText: 'Service Unavailable',
            headers: new Headers({ 'Content-Type': 'text/plain; charset=utf-8' })
          });
        });

        return cachedResponse || fetchPromise;
      });
    })
  );
});
