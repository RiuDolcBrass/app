// Permite abrir la app sin conexión. Solo guarda esta puerta de entrada, el lector de PDF y las letras.
const C = 'rdb-1', BASE = ['./', 'icono-180.png'];
self.addEventListener('install', e => e.waitUntil(caches.open(C).then(c => c.addAll(BASE)).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));
self.addEventListener('fetch', e => {
  const r = e.request, u = new URL(r.url), mio = u.href.startsWith(self.registration.scope);
  if (r.method !== 'GET' || !(mio || /^(fonts\.(googleapis|gstatic)|cdnjs\.cloudflare)\.com$/.test(u.hostname))) return;
  const k = r.mode === 'navigate' ? './' : r;
  e.respondWith(fetch(r).then(x => { if (x.ok) { const y = x.clone(); caches.open(C).then(c => c.put(k, y)); } return x; }).catch(() => caches.match(k).then(x => x || Response.error())));
});
