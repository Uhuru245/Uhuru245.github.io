// MRET Glass Command service worker: shows push notifications and opens the app when one is tapped.
// It does not cache anything (the offline app shell comes in a later phase).
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));
self.addEventListener('push', e => {
  let d = {}; try { d = e.data ? e.data.json() : {}; } catch (_) { d = { title: 'Glass Command', body: e.data ? e.data.text() : '' }; }
  e.waitUntil(self.registration.showNotification(d.title || 'Glass Command', {
    body: d.body || '', tag: d.tag || 'gc', renotify: true, icon: './icon-192.png', badge: './icon-192.png',
    requireInteraction: d.priority === 'critical', data: { url: d.url || './#notifications' } }));
});
self.addEventListener('notificationclick', e => {
  e.notification.close();
  const url = new URL((e.notification.data && e.notification.data.url) || './#notifications', self.registration.scope).href;
  e.waitUntil(self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(list => {
    for (const c of list) if (c.url.startsWith(self.registration.scope)) { c.focus(); c.navigate(url); return; }
    return self.clients.openWindow(url);
  }));
});
