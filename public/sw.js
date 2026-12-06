/* Service worker: shows message notifications and opens the class page when one is tapped. */

self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', (event) => event.waitUntil(self.clients.claim()));

/* pushes sent by a server (when one is connected) */
self.addEventListener('push', (event) => {
  let data = {};
  try { data = event.data ? event.data.json() : {}; } catch { data = { body: event.data ? event.data.text() : '' }; }
  event.waitUntil(self.registration.showNotification(data.title || '우리교실 새 메시지', {
    body: data.body || '',
    tag: data.tag,
    renotify: !!data.tag,
    icon: 'icons/icon-192.png',
    badge: 'icons/badge-72.png',
    data: { url: data.url || 'class/' },
  }));
});

self.addEventListener('notificationclick', (event) => {
  event.notification.close();
  const target = new URL(event.notification.data?.url || 'class/', self.registration.scope).href;
  event.waitUntil(
    self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then((list) => {
      const page = target.split('#')[0].replace(/\/$/, '');
      for (const c of list) {
        if (c.url.split('#')[0].replace(/\/$/, '') === page && 'focus' in c) return c.focus();
      }
      return self.clients.openWindow(target);
    }),
  );
});
