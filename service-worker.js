// service-worker.js - SOLO LO ESENCIAL
const CACHE_NAME = 'tutorial-app-offline-v1';
const urlsToCache = [
  './',
  './index.html',
  './login.html', 
  './dashboard.html',
  './styles/main.css',
  './styles/login.css',
  './js/app.js',
  './js/auth.js',
  './js/sensors.js',
  './js/services.js',
  './js/packaging.js',
  './manifest.json'
];

self.addEventListener('install', function(event) {
  console.log('🚀 Service Worker instalado - Modo offline activado');
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then(function(cache) {
        return cache.addAll(urlsToCache);
      })
  );
});

self.addEventListener('fetch', function(event) {
  event.respondWith(
    caches.match(event.request)
      .then(function(response) {
        return response || fetch(event.request);
      })
  );
});