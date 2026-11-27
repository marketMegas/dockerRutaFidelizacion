const CACHE = 'fid-glp-v29'
const SHELL = [
  '/',
  '/index.html',
  '/manifest.webmanifest',
  '/logo.svg',
  '/Politica%20de%20Datos%20personales%20-%20Megas.pdf',
  '/favicon.png',
  '/icon.png',
  '/icon-192.png',
  '/icon-maskable-192.png',
  '/icon-512.png',
  '/icon-maskable-512.png',
  '/icon-180.png',
  '/icon.ico',
]

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(SHELL)).then(() => self.skipWaiting()))
})

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches
      .keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  )
})

self.addEventListener('fetch', (e) => {
  const req = e.request
  const url = new URL(req.url)
  if (req.method !== 'GET' || url.origin !== self.location.origin) return

  if (url.pathname.startsWith('/fid-api/')) {
    e.respondWith(fetch(req).catch(() => caches.match(req)))
    return
  }

  e.respondWith(
    fetch(req)
      .then((resp) => {
        const copy = resp.clone()
        caches.open(CACHE).then((c) => c.put(req, copy))
        return resp
      })
      .catch(() => caches.match(req).then((hit) => hit || caches.match('/index.html')))
  )
})
