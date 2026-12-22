/**
 * Service Worker para RutiPasto (PWA Offline-First)
 * Versión: 2.3 — Cloudflare Workers Safe + Auto-actualización sin mezcla de caché
 *
 * Estrategia de caché diseñada para evitar desajustes HTML/CSS/JS al desplegar:
 * - Navegaciones ('/', '/index.html') y código principal (CSS/JS/lugares): Network-First
 *   con respaldo instantáneo en caché cuando no hay conexión.
 * - Datos pesados inmutables (/data/rutas.js, /assets/*) y mosaicos de mapa: Cache-First.
 * - Limpieza automática de respuestas redirigidas (Cloudflare 308 /index.html -> /).
 */

const CACHE_NAME = 'rutas-pasto-v2.3';
const TILE_CACHE_NAME = 'map-tiles-v2';

// Recursos livianos del cascarón principal (se actualizan con Network-First)
const CORE_SHELL_ASSETS = [
    '/',
    '/styles.v2.css',
    '/router.js',
    '/app.v2.js',
    '/manifest.json',
    '/data/lugares.v2.js',
    '/data/supabase.js'
];

// Recursos pesados o estáticos (se sirven Cache-First para ahorro de datos y velocidad offline)
const STATIC_HEAVY_ASSETS = [
    '/data/rutas.js',
    '/assets/icons/icon-192.png',
    '/assets/icons/icon-512.png',
    '/assets/leaflet/leaflet.js',
    '/assets/leaflet/leaflet.css',
    '/assets/leaflet/images/marker-icon.png',
    '/assets/leaflet/images/marker-icon-2x.png',
    '/assets/leaflet/images/marker-shadow.png'
];

const NETWORK_FIRST_PATHS = new Set([
    '/',
    '/index.html',
    '/styles.v2.css',
    '/router.js',
    '/app.v2.js',
    '/manifest.json',
    '/data/lugares.v2.js',
    '/data/supabase.js'
]);

/**
 * Elimina el indicador `redirected` de una respuesta antes de guardarla en caché.
 * Evita ERR_FAILED en Chromium cuando Cloudflare redirige /index.html -> /.
 */
async function limpiarRespuestaParaCache(response) {
    if (!response || !response.ok) return response;
    if (!response.redirected) return response.clone();
    const body = await response.clone().arrayBuffer();
    const headers = new Headers(response.headers);
    return new Response(body, {
        status: response.status,
        statusText: response.statusText,
        headers
    });
}

// Instalación: pre-almacena en paralelo el cascarón y activa inmediatamente la nueva versión
self.addEventListener('install', (event) => {
    event.waitUntil(
        (async () => {
            const cache = await caches.open(CACHE_NAME);
            const todos = [...CORE_SHELL_ASSETS, ...STATIC_HEAVY_ASSETS];

            await Promise.allSettled(
                todos.map(async (asset) => {
                    try {
                        const res = await fetch(asset, { cache: 'no-cache' });
                        if (res && res.ok) {
                            const clean = await limpiarRespuestaParaCache(res);
                            await cache.put(asset, clean);
                        }
                    } catch (err) {
                        console.warn('[SW v2.3] Advertencia al pre-cachear:', asset, err);
                    }
                })
            );

            // Activar inmediatamente para expulsar cachés antiguas (v1.x / v2.2) sin distorsión visual
            await self.skipWaiting();
        })()
    );
});

// Mensajes explícitos del cliente (compatibilidad con botón "Actualizar ahora")
self.addEventListener('message', (event) => {
    if (event.data && event.data.type === 'SKIP_WAITING') {
        self.skipWaiting();
    }
});

// Activación: elimina todas las cachés de versiones anteriores y toma control inmediato
self.addEventListener('activate', (event) => {
    event.waitUntil(
        caches
            .keys()
            .then((keys) =>
                Promise.all(
                    keys.map((key) => {
                        if (key !== CACHE_NAME && key !== TILE_CACHE_NAME) {
                            console.log('[SW v2.3] Eliminando caché obsoleta:', key);
                            return caches.delete(key);
                        }
                    })
                )
            )
            .then(() => self.clients.claim())
    );
});

// Fetch: manejo limpio para APIs en vivo, mosaicos, navegación PWA y estáticos
self.addEventListener('fetch', (event) => {
    const req = event.request;
    if (req.method !== 'GET') return;

    const url = new URL(req.url);

    // 0. APIs en tiempo real (Supabase y Nominatim): siempre red directa
    if (
        url.hostname.includes('supabase.co') ||
        url.hostname.includes('nominatim.openstreetmap.org')
    ) {
        return;
    }

    // 1. Mosaicos de mapa OpenStreetMap (estilizados vía CSS): Cache-First
    if (url.hostname.includes('tile.openstreetmap.org')) {
        event.respondWith(
            caches.open(TILE_CACHE_NAME).then(async (tileCache) => {
                const cached = await tileCache.match(req);
                if (cached) return cached;
                try {
                    const net = await fetch(req);
                    if (net && net.status === 200) {
                        tileCache.put(req, net.clone());
                    }
                    return net;
                } catch (_) {
                    return new Response('', { status: 408, statusText: 'Tile offline' });
                }
            })
        );
        return;
    }

    // Solo interceptar recursos del mismo origen
    if (url.origin !== self.location.origin) return;

    // Nunca interceptar /sw.js
    if (url.pathname === '/sw.js') return;

    // 2. Navegaciones de documento (/, /index.html): Network-First con respaldo offline limpio
    const esNavegacionApp =
        req.mode === 'navigate' && (url.pathname === '/' || url.pathname === '/index.html');

    if (esNavegacionApp) {
        event.respondWith(
            (async () => {
                const cache = await caches.open(CACHE_NAME);
                try {
                    // Pedir siempre '/' para evitar el redirect 308 de Cloudflare en /index.html
                    const net = await fetch('/', { cache: 'no-cache' });
                    const ct = (net.headers.get('content-type') || '').toLowerCase();
                    if (net.ok && ct.includes('text/html')) {
                        const clean = await limpiarRespuestaParaCache(net);
                        await cache.put('/', clean.clone());
                        return clean;
                    }
                } catch (_) {
                    // Sin red: usar caché offline
                }

                const cached = await cache.match('/');
                if (cached) return cached;

                return new Response('RutiPasto está disponible sin conexión. Recarga cuando recuperes señal.', {
                    status: 200,
                    headers: { 'Content-Type': 'text/html; charset=utf-8' }
                });
            })()
        );
        return;
    }

    // 3. Código principal de la app (CSS, JS, datos curados, manifest): Network-First
    // Garantiza que nunca se mezcle HTML nuevo con CSS/JS viejo al desplegar en Cloudflare.
    if (NETWORK_FIRST_PATHS.has(url.pathname)) {
        event.respondWith(
            (async () => {
                const cache = await caches.open(CACHE_NAME);
                try {
                    const net = await fetch(req, { cache: 'no-cache' });
                    if (net && net.status === 200) {
                        const clean = await limpiarRespuestaParaCache(net);
                        await cache.put(url.pathname, clean.clone());
                        return clean;
                    }
                } catch (_) {
                    // Sin red: servir versión cacheada
                }

                const cached = await cache.match(url.pathname) || await cache.match(req, { ignoreSearch: true });
                if (cached) return cached;

                return new Response('', { status: 408, statusText: 'Resource unavailable offline' });
            })()
        );
        return;
    }

    // 4. Resto de estáticos pesados (/data/rutas.js, /assets/*): Cache-First
    event.respondWith(
        caches.open(CACHE_NAME).then(async (cache) => {
            const cached = await cache.match(url.pathname) || await cache.match(req, { ignoreSearch: true });
            if (cached) return cached;
            try {
                const net = await fetch(req);
                if (net && net.status === 200) {
                    const clean = await limpiarRespuestaParaCache(net);
                    cache.put(url.pathname, clean.clone());
                    return clean;
                }
                return net;
            } catch (_) {
                return new Response('', { status: 408, statusText: 'Resource unavailable offline' });
            }
        })
    );
});
