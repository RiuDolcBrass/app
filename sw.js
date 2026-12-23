// Permite abrir la app sin conexión y recibir notificaciones. Solo guarda esta puerta de entrada, el lector de PDF y las letras.
const C = 'rdb-1', BASE = ['./', 'icono-180.png'];
self.addEventListener('install', e => e.waitUntil(caches.open(C).then(c => c.addAll(BASE)).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));
self.addEventListener('fetch', e => {
  const r = e.request, u = new URL(r.url), mio = u.href.startsWith(self.registration.scope);
  if (r.method !== 'GET' || !(mio || /^(fonts\.(googleapis|gstatic)|cdnjs\.cloudflare)\.com$/.test(u.hostname))) return;
  const k = r.mode === 'navigate' ? './' : r;
  e.respondWith(fetch(r).then(x => { if (x.ok) { const y = x.clone(); caches.open(C).then(c => c.put(k, y)); } return x; }).catch(() => caches.match(k).then(x => x || Response.error())));
});

/* Notificaciones. El aviso llega sin texto: con las claves que dejó la app en este dispositivo se pregunta entonces qué hay de nuevo. */
const IR = { sos: 'caja', cj: 'caja', fo: 'foro', re: 'repertorio', com: 'viaje' };
async function novedades() {
  const g = await (await caches.open('rdb-aviso')).match('aviso');
  if (!g) return null;
  const { api, id, s } = await g.json();
  for (let i = 0; i < 2; i++) {
    try {
      const r = await fetch(api, { method: 'POST', body: JSON.stringify({ a: 'avisa', id, s }), signal: AbortSignal.timeout(10000) });
      return (await r.json()).l || null;
    } catch (e) { /* un segundo intento, y si no, aviso sin detalle */ }
  }
  return null;
}
self.addEventListener('push', e => e.waitUntil((async () => {
  const l = await novedades(), pinta = (c, x) => self.registration.showNotification('RiuDolç Brass', {
    body: x, icon: 'icono-180.png', tag: c + x, renotify: true, requireInteraction: c === 'sos', data: { ir: IR[c] || 'agenda' },
    vibrate: c === 'sos' ? [500, 200, 500, 200, 500] : [200]
  });
  // El navegador exige enseñar algo en cada aviso
  if (!l || !l.length) return pinta(l ? 'nada' : 'sos', l ? 'Todo al día.' : 'Hay algo nuevo. Abre la app para verlo.');
  for (const x of l) await pinta(x.c, x.x);
  for (const v of await self.clients.matchAll({ type: 'window', includeUncontrolled: true })) v.postMessage({ ya: 1 });   // si está abierta, que lo enseñe y suene ya
})()));
self.addEventListener('notificationclick', e => {
  e.notification.close();
  const ir = (e.notification.data || {}).ir || 'inicio';
  e.waitUntil((async () => {
    const v = (await self.clients.matchAll({ type: 'window', includeUncontrolled: true })).find(c => c.url.startsWith(self.registration.scope));
    if (v) { v.postMessage({ ir }); return v.focus(); }
    return self.clients.openWindow('./#' + ir);
  })());
});
