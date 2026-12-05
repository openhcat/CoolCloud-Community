const VERSION = 'cc-v62';
/* Files that belong to an offline-pinned folder live in their own cache, so
   clearing the shell cache never removes someone's pinned documents. */
const FILE_CACHE = 'cc-files-v1';
const SHELL = [
  '/',
  '/index.html',
  '/26/',
  '/26/index.html',
  '/v27/',
  '/v27/index.html',
  '/css/v27.css',
  '/vendor/remixicon/remixicon.css',
  '/vendor/remixicon/remixicon.woff2',
  '/js/v27/main.js',
  '/js/v27/registry.js',
  '/js/v27/modules.js',
  '/js/v27/cody.js',
  '/js/v27/setup.js',
  '/offline.html',
  '/manifest.webmanifest',
  '/favicon.svg',
  '/css/tokens.css',
  '/css/base.css',
  '/css/components.css',
  '/css/layout.css',
  '/css/apps.css',
  '/css/workspace.css',
  '/css/fresh.css',
  '/css/shadcn.css',
  '/css/heroui.css',
  '/css/redesign.css',
  '/brand/mark.webp',
  '/css/ws.css',
  '/css/whiteboard.css',
  '/css/meet.css',
  '/css/u1.css',
  '/vendor/fa/css/all.min.css',
  '/vendor/fonts/inter.css',
  '/js/boot.js',
  '/js/shell.js',
  '/js/core.js',
  '/js/whiteboard.js'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches
      .open(VERSION)
      .then((cache) => cache.addAll(SHELL).catch(() => undefined))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) => Promise.all(keys.filter((key) => key !== VERSION).map((key) => caches.delete(key))))
      .then(() => self.clients.claim())
  );
});

/* The Files app asks for a folder to be cached, or forgets one. */
self.addEventListener('message', (event) => {
  const data = event.data || {};
  if (data.type === 'cc:pin-cache' && Array.isArray(data.urls)) {
    event.waitUntil(
      caches
        .open(FILE_CACHE)
        .then((cache) =>
          Promise.all(
            data.urls.map((url) =>
              fetch(url, { credentials: 'same-origin' })
                .then((response) => (response.ok ? cache.put(url, response) : null))
                .catch(() => null)
            )
          )
        )
        .then(() => event.source?.postMessage({ type: 'cc:pin-cached', count: data.urls.length }))
        .catch(() => undefined)
    );
    return;
  }
  if (data.type === 'cc:pin-forget' && Array.isArray(data.urls)) {
    event.waitUntil(
      caches
        .open(FILE_CACHE)
        .then((cache) => Promise.all(data.urls.map((url) => cache.delete(url))))
        .catch(() => undefined)
    );
  }
});

self.addEventListener('fetch', (event) => {
  const request = event.request;
  if (request.method !== 'GET') return;
  const url = new URL(request.url);
  if (url.origin !== location.origin) return;
  /* Pinned files stay readable offline; every other API call goes to the
     network only, so nothing personal is cached by accident. */
  if (url.pathname === '/api/files/raw') {
    event.respondWith(
      (async () => {
        try {
          const response = await fetch(request);
          if (response.ok) {
            const copy = response.clone();
            caches.open(FILE_CACHE).then((cache) => cache.put(request, copy)).catch(() => undefined);
          }
          return response;
        } catch {
          const cached = await caches.match(request);
          if (cached) return cached;
          return new Response('This file is not available offline.', { status: 503, headers: { 'Content-Type': 'text/plain' } });
        }
      })()
    );
    return;
  }
  if (url.pathname.startsWith('/api/')) return;

  if (request.mode === 'navigate') {
    event.respondWith(
      fetch(request)
        .then((response) => {
          /* Only the default 27 shell is stored under /index.html, so visiting
             the 26 client at /26/ cannot overwrite the offline shell. */
          if (url.pathname === '/' || url.pathname === '/index.html') {
            const copy = response.clone();
            caches.open(VERSION).then((cache) => cache.put('/index.html', copy)).catch(() => undefined);
          }
          return response;
        })
        .catch(async () => (await caches.match('/index.html')) || (await caches.match('/offline.html')) || Response.error())
    );
    return;
  }

  /* Vendor assets (fonts, icons) are immutable: cache first.
     App code and styles are network-first with an offline fallback so a
     deploy is visible on the next load instead of a stale cached bundle. */
  const vendor = url.pathname.startsWith('/vendor/');

  event.respondWith(
    (async () => {
      const cached = await caches.match(request);
      if (vendor && cached) return cached;
      try {
        const response = await fetch(request);
        if (response.ok && response.type === 'basic') {
          const copy = response.clone();
          caches.open(VERSION).then((cache) => cache.put(request, copy)).catch(() => undefined);
        }
        return response;
      } catch {
        return cached || Response.error();
      }
    })()
  );
});
