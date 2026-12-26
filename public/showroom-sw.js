/* Amanuel Travel showroom: keeps the showroom on the phone so it opens with
   no internet. Pages and deals: try the network, fall back to the saved copy.
   Pictures, fonts and app code: use the saved copy, fetch once if missing. */
const VERSION = 'ata-showroom-v3'
const SHELL = [
  '/showroom',
  '/showroom.webmanifest',
  '/api/showroom',
  '/showroom/icon-192.png',
  '/showroom/icon-512.png',
  '/fonts/showroom/fraunces-latin-full-normal.woff2',
  '/fonts/showroom/fraunces-latin-full-italic.woff2',
  '/fonts/showroom/figtree-latin-400-normal.woff2',
  '/fonts/showroom/figtree-latin-600-normal.woff2',
  '/images/dest-asmara-1200.webp',
  '/images/dest-massawa-1200.webp',
  '/images/dest-keren-1200.webp',
  '/images/dest-dahlak-1200.webp',
]

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(VERSION).then((cache) =>
      Promise.all(SHELL.map((url) => cache.add(new Request(url, { cache: 'reload' })).catch(() => null)))
    ).then(() => self.skipWaiting())
  )
})

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k.startsWith('ata-showroom-') && k !== VERSION).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  )
})

// The page sends the list of files it loaded before this worker was running,
// so the app code is saved on the first visit too.
self.addEventListener('message', (event) => {
  const urls = (event.data && event.data.cache) || []
  event.waitUntil(
    caches.open(VERSION).then((cache) =>
      Promise.all(urls.filter((u) => new URL(u, self.location.origin).origin === self.location.origin)
        .map((u) => cache.match(u).then((hit) => hit || cache.add(u).catch(() => null))))
    )
  )
})

function networkFirst(request, cacheKey) {
  return fetch(request)
    .then((res) => {
      if (res && res.ok) {
        const copy = res.clone()
        caches.open(VERSION).then((cache) => cache.put(cacheKey || request, copy))
      }
      return res
    })
    .catch(() => caches.match(cacheKey || request, { ignoreSearch: true }).then((hit) => hit || caches.match('/showroom')))
}

// Deals: live when there is signal; otherwise the saved copy, marked as saved.
function dealsData(request) {
  return fetch(request)
    .then((res) => {
      if (res && res.ok) {
        const copy = res.clone()
        caches.open(VERSION).then((cache) => cache.put('/api/showroom', copy))
      }
      return res
    })
    .catch(() => caches.match('/api/showroom', { ignoreSearch: true }).then((hit) => {
      if (!hit) return new Response(JSON.stringify({ error: 'offline' }), { status: 503, headers: { 'Content-Type': 'application/json' } })
      return hit.text().then((body) => new Response(body, { status: 200, headers: { 'Content-Type': 'application/json', 'X-Showroom-Saved': '1' } }))
    }))
}

function cacheFirst(request) {
  return caches.match(request).then((hit) => hit || fetch(request).then((res) => {
    if (res && res.ok) {
      const copy = res.clone()
      caches.open(VERSION).then((cache) => cache.put(request, copy))
    }
    return res
  }))
}

self.addEventListener('fetch', (event) => {
  const req = event.request
  if (req.method !== 'GET') return
  const url = new URL(req.url)
  if (url.origin !== self.location.origin) return
  if (req.mode === 'navigate' && url.pathname.startsWith('/showroom')) {
    event.respondWith(networkFirst(req, '/showroom'))
  } else if (url.pathname === '/api/showroom') {
    event.respondWith(dealsData(req))
  } else if (url.pathname.startsWith('/_next/static/') || url.pathname.startsWith('/images/') ||
             url.pathname.startsWith('/fonts/') || url.pathname.startsWith('/showroom/')) {
    event.respondWith(cacheFirst(req))
  }
})
