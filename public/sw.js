// =====================================================================
//  Service Worker de Los Chuys
//  - La app (HTML/JS/CSS/imágenes) se guarda en caché para abrir rápido
//    y funcionar aunque se caiga el internet.
//  - El menú (productos y categorías) se guarda como respaldo.
//  - Sesión y pedidos SIEMPRE van a la red (deben estar en vivo).
//  Sube el número de VERSION cuando quieras forzar que se renueve la caché.
// =====================================================================
const VERSION = 'v1';
const CACHE_APP = 'chuys-app-' + VERSION;
const CACHE_MENU = 'chuys-menu-' + VERSION;

const ARCHIVOS_BASE = ['/', '/index.html', '/manifest.webmanifest', '/icon-192.png', '/icon-512.png', '/apple-touch-icon.png', '/logo.webp'];

self.addEventListener('install', (event) => {
  event.waitUntil(caches.open(CACHE_APP).then((cache) => cache.addAll(ARCHIVOS_BASE)));
  self.skipWaiting();
});

// Borra las cachés de versiones anteriores
self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((nombres) => {
      const borrar = [];
      for (const nombre of nombres) {
        if (nombre !== CACHE_APP && nombre !== CACHE_MENU) {
          borrar.push(caches.delete(nombre));
        }
      }
      return Promise.all(borrar);
    }),
  );
  self.clients.claim();
});

self.addEventListener('fetch', (event) => {
  const req = event.request;

  // Solo GET del mismo servidor
  if (req.method !== 'GET') {
    return;
  }
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) {
    return;
  }

  // 1. Navegación (abrir /menu, /pedidos/5...): red primero, si no hay red -> index.html guardado
  if (req.mode === 'navigate') {
    event.respondWith(
      fetch(req).catch(() => caches.match('/index.html')),
    );
    return;
  }

  // 2. Menú público: red primero y se guarda copia; sin red se usa la copia
  if (url.pathname === '/api/v1/productos' || url.pathname === '/api/v1/categorias') {
    event.respondWith(
      fetch(req)
        .then((respuesta) => {
          const copia = respuesta.clone();
          caches.open(CACHE_MENU).then((cache) => cache.put(req, copia));
          return respuesta;
        })
        .catch(() => caches.match(req)),
    );
    return;
  }

  // 3. Resto de la API (login, pedidos...): nunca desde caché
  if (url.pathname.startsWith('/api/')) {
    return;
  }

  // 4. Archivos de la app (/assets con hash, iconos): caché primero
  event.respondWith(
    caches.match(req).then((guardado) => {
      if (guardado) {
        return guardado;
      }
      return fetch(req).then((respuesta) => {
        if (respuesta.ok) {
          const copia = respuesta.clone();
          caches.open(CACHE_APP).then((cache) => cache.put(req, copia));
        }
        return respuesta;
      });
    }),
  );
});
