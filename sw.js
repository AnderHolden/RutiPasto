/**
 * Service Worker para RutiPasto (PWA Offline-First)
 * Versión: 2.2 — Planeador Estilo Uber + Base de Datos Completa de Pasto (SETPasto)
 * Garantiza disponibilidad offline instantánea, actualización automática sin reinstalar
 * y caché optimizada para mosaicos de mapa OpenStreetMap (estilizados estilo Uber).
 */

const CACHE_NAME = 'rutas-pasto-v2.2';
const TILE_CACHE_NAME = 'map-tiles-v2';

const STATIC_ASSETS = [
    '/',
    '/index.html',
    '/styles.css',
    '/router.js',
    '/app.js',
    '/manifest.json',
    '/data/rutas.js',
    '/data/lugares.js',
    '/data/supabase.js',
    '/assets/icons/icon-192.png',
    '/assets/icons/icon-512.png',
    '/assets/leaflet/leaflet.js',
    '/assets/leaflet/leaflet.css',
    '/assets/leaflet/images/marker-icon.png',
    '/assets/leaflet/images/marker-icon-2x.png',
    '/assets/leaflet/images/marker-shadow.png'
];

// Instalación: Pre-almacena en caché cada recurso esencial de la PWA
self.addEventListener('install', (event) => {
    event.waitUntil(
        caches.open(CACHE_NAME).then(async (cache) => {
            console.log('[SW v2.1] Pre-almacenando recursos esenciales...');
            for (const asset of STATIC_ASSETS) {
                try {
                    const response = await fetch(asset, { cache: 'no-cache' });
                    if (response.ok) {
                        await cache.put(asset, response.clone());
                        if (asset === '/' || asset === '/index.html') {
                            await cache.put('/', response.clone());
                            await cache.put('/index.html', response.clone());
                            await cache.put('./', response.clone());
                            await cache.put('./index.html', response.clone());
                        }
                    }
                } catch (err) {
                    console.warn('[SW v2.1] Advertencia al cachear:', asset, err);
                }
            }
            console.log('[SW v2.1] Pre-caché completado con éxito.');
        })
    );
});

// Escucha mensajes del cliente para activar inmediatamente la nueva versión (SKIP_WAITING)
self.addEventListener('message', (event) => {
    if (event.data && event.data.type === 'SKIP_WAITING') {
        self.skipWaiting();
    }
});

// Activación: Limpieza de cachés antiguas y toma de control de clientes
self.addEventListener('activate', (event) => {
    event.waitUntil(
        caches.keys().then((keys) => {
            return Promise.all(
                keys.map((key) => {
                    if (key !== CACHE_NAME && key !== TILE_CACHE_NAME) {
                        console.log('[SW v2.1] Eliminando caché antigua:', key);
                        return caches.delete(key);
                    }
                })
            );
        }).then(() => self.clients.claim())
    );
});

// Fetch: Manejo optimizado para APIs en vivo, mosaicos de mapa, navegación PWA y estáticos
self.addEventListener('fetch', (event) => {
    const url = new URL(event.request.url);

    // 0. APIs en tiempo real (Supabase y geocodificación Nominatim): siempre red directa
    if (
        url.hostname.includes('supabase.co') ||
        url.hostname.includes('nominatim.openstreetmap.org') ||
        event.request.method !== 'GET'
    ) {
        return;
    }

    // 1. Mosaicos de mapa (OpenStreetMap estilizados como mapa Uber)
    if (url.hostname.includes('tile.openstreetmap.org')) {
        event.respondWith(
            caches.open(TILE_CACHE_NAME).then(async (tileCache) => {
                const cachedResponse = await tileCache.match(event.request);
                if (cachedResponse) {
                    return cachedResponse;
                }
                try {
                    const networkResponse = await fetch(event.request);
                    if (networkResponse && networkResponse.status === 200) {
                        tileCache.put(event.request, networkResponse.clone());
                    }
                    return networkResponse;
                } catch (error) {
                    return new Response('', { status: 408, statusText: 'Tile offline' });
                }
            })
        );
        return;
    }

    // 2. Peticiones de Navegación (apertura de la PWA instalada)
    const isNavigation =
        event.request.mode === 'navigate' ||
        (event.request.method === 'GET' && event.request.headers.get('accept')?.includes('text/html'));

    if (isNavigation) {
        event.respondWith(
            (async () => {
                const cache = await caches.open(CACHE_NAME);

                const cached =
                    (await cache.match(event.request, { ignoreSearch: true })) ||
                    (await cache.match('/', { ignoreSearch: true })) ||
                    (await cache.match('/index.html', { ignoreSearch: true })) ||
                    (await cache.match('./', { ignoreSearch: true }));

                if (cached) {
                    fetch(event.request, { cache: 'no-cache' })
                        .then((networkResponse) => {
                            if (networkResponse && networkResponse.status === 200) {
                                cache.put(event.request, networkResponse.clone());
                                cache.put('/', networkResponse.clone());
                            }
                        })
                        .catch(() => {});
                    return cached;
                }

                try {
                    const networkResponse = await fetch(event.request);
                    if (networkResponse && networkResponse.status === 200) {
                        cache.put(event.request, networkResponse.clone());
                        cache.put('/', networkResponse.clone());
                    }
                    return networkResponse;
                } catch (err) {
                    const fallback =
                        (await cache.match('/', { ignoreSearch: true })) ||
                        (await cache.match('/index.html', { ignoreSearch: true }));
                    if (fallback) return fallback;

                    return new Response('RutiPasto disponible sin conexión.', {
                        status: 200,
                        headers: { 'Content-Type': 'text/html; charset=utf-8' }
                    });
                }
            })()
        );
        return;
    }

    // 3. Recursos estáticos del mismo origen (CSS, JS, datos, iconos) - Cache First
    if (url.origin === self.location.origin) {
        event.respondWith(
            caches.match(event.request, { ignoreSearch: true }).then((cachedResponse) => {
                if (cachedResponse) {
                    return cachedResponse;
                }
                return fetch(event.request)
                    .then((networkResponse) => {
                        if (networkResponse && networkResponse.status === 200) {
                            const responseClone = networkResponse.clone();
                            caches.open(CACHE_NAME).then((cache) => {
                                cache.put(event.request, responseClone);
                            });
                        }
                        return networkResponse;
                    })
                    .catch(() => {
                        return new Response('', { status: 408, statusText: 'Resource unavailable offline' });
                    });
            })
        );
    }
});
