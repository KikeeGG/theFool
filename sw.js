/* the fool — service worker: guarda la app en caché para que abra sin conexión.
   Sube la versión de CACHE cada vez que cambies archivos de la app. */

const CACHE = 'fool-v14';

const ARCHIVOS = [
    './',
    'index.html',
    'boton.html',
    'manifest.webmanifest',
    'css/estilos.css',
    'css/boton.css',
    'js/app.js',
    'js/splash.js',
    'img/logo.jpg',
    'img/logo.png',
    'img/fondo.jpg',
    'img/colmillos.png',
    'img/iconos/icon-192.png',
    'img/iconos/icon-512.png',
    'img/iconos/apple-touch-icon.png'
];

self.addEventListener('install', e => {
    e.waitUntil(caches.open(CACHE).then(c => c.addAll(ARCHIVOS)));
    self.skipWaiting();
});

self.addEventListener('activate', e => {
    e.waitUntil(
        caches.keys().then(k => Promise.all(k.filter(x => x !== CACHE).map(x => caches.delete(x))))
    );
    self.clients.claim();
});

/* Primero la red; si no hay conexión, lo guardado */
self.addEventListener('fetch', e => {
    if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
    e.respondWith(
        fetch(e.request)
            .then(r => {
                const copia = r.clone();
                caches.open(CACHE).then(c => c.put(e.request, copia));
                return r;
            })
            .catch(() => caches.match(e.request).then(r => r || caches.match('index.html')))
    );
});
