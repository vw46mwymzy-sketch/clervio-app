/* ══ SERVICE WORKER CLERVIO ══════════════════════════════
   Deux rôles : recevoir les notifications push, et recueillir
   un document partagé depuis une autre application Android.
   Le gestionnaire 'fetch' ne répond QU'À ce partage : tout le
   reste passe par le réseau, donc jamais de version périmée.
   ════════════════════════════════════════════════════════ */

const VERSION = '2026-12-27e';
const PARTAGE = 'clervio-partage';

function notificationTarget(value) {
  try {
    const url = new URL(typeof value === 'string' ? value : '/', self.location.origin);
    if (url.origin !== self.location.origin) return '/';
    return url.pathname + url.search + url.hash;
  } catch (err) {
    return '/';
  }
}

self.addEventListener('install', () => {
  self.skipWaiting();
});

self.addEventListener('activate', (e) => {
  e.waitUntil((async () => {
    /* Purge d'éventuels caches laissés par une version antérieure */
    try {
      const noms = await caches.keys();
      await Promise.all(noms.filter((n) => n !== PARTAGE).map((n) => caches.delete(n)));
    } catch (err) { /* sans conséquence */ }
    await self.clients.claim();
  })());
});

self.addEventListener('fetch', (e) => {
  if (e.request.method !== 'POST') return;
  const url = new URL(e.request.url);
  if (url.origin !== self.location.origin || url.pathname !== '/partage') return;
  e.respondWith((async () => {
    try {
      const f = (await e.request.formData()).get('document');
      if (f && f.size) {
        const c = await caches.open(PARTAGE);
        await c.put('/partage-fichier', new Response(f, { headers: { 'Content-Type': f.type || 'application/octet-stream' } }));
      }
    } catch (err) { /* l'app dira qu'aucun document n'est arrivé */ }
    return Response.redirect('/?partage=1', 303);
  })());
});

self.addEventListener('push', (e) => {
  let d = {};
  try { d = e.data ? e.data.json() : {}; }
  catch (err) {
    try { d = { corps: e.data ? e.data.text() : '' }; } catch (err2) { d = {}; }
  }

  const titre = d.titre || d.title || 'CLERVIO';
  const options = {
    body: d.corps || d.body || '',
    icon: d.icone || '/icons/icon-192.png',
    badge: '/icons/badge-72.png',
    tag: d.tag || 'clervio',
    renotify: false,
    requireInteraction: false,
    data: { url: notificationTarget(d.url), recu: Date.now() }
  };

  e.waitUntil(self.registration.showNotification(titre, options));
});

self.addEventListener('notificationclick', (e) => {
  e.notification.close();
  const cible = notificationTarget(e.notification.data && e.notification.data.url);

  e.waitUntil((async () => {
    const liste = await self.clients.matchAll({ type: 'window', includeUncontrolled: true });
    for (const c of liste) {
      if ('focus' in c) {
        try { c.postMessage({ type: 'notification', url: cible }); } catch (err) { /* ignore */ }
        return c.focus();
      }
    }
    if (self.clients.openWindow) return self.clients.openWindow(cible);
  })());
});

/* Renouvellement d'abonnement décidé par le navigateur */
self.addEventListener('pushsubscriptionchange', (e) => {
  e.waitUntil((async () => {
    const liste = await self.clients.matchAll({ type: 'window', includeUncontrolled: true });
    liste.forEach((c) => {
      try { c.postMessage({ type: 'push-resouscrire' }); } catch (err) { /* ignore */ }
    });
  })());
});
