const CACHE_NAME = 'rhythmic-gym-v1';

const APP_SHELL = [
  './rhythmic-gym-metronomo-suoni-groove-working.html',
  './manifest.json',
  './rhythmic-gym-icon.svg',
  './android/launchericon-192x192.png',
  './android/launchericon-512x512.png',
  './click.mp3',
  './kick.mp3',
  './snare.mp3',
  './hihat.mp3',
  './clap.mp3',
  './stomp.mp3'
];

self.addEventListener('install', event => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then(cache => cache.addAll(APP_SHELL))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', event => {
  event.waitUntil(
    caches.keys()
      .then(keys => Promise.all(
        keys
          .filter(key => key !== CACHE_NAME)
          .map(key => caches.delete(key))
      ))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', event => {
  if (event.request.method !== 'GET') return;

  event.respondWith(
    caches.match(event.request).then(cachedResponse => {
      if (cachedResponse) return cachedResponse;

      return fetch(event.request)
        .then(networkResponse => {
          const copy = networkResponse.clone();
          if (new URL(event.request.url).origin === self.location.origin) {
            caches.open(CACHE_NAME).then(cache => cache.put(event.request, copy));
          }
          return networkResponse;
        })
        .catch(() => {
          if (event.request.mode === 'navigate') {
            return caches.match('./rhythmic-gym-metronomo-suoni-groove-working.html');
          }
          return new Response('', { status: 504, statusText: 'Offline' });
        });
    })
  );
});
