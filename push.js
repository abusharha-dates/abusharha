/* 🔔 أبوشرحة — يستقبل الإشعارات، ويحفظ شكل التطبيق بس عشان يفتح لو النت ضعيف (البيانات ما تنحفظ هنا) */
var API = 'https://script.google.com/macros/s/AKfycbxpOlXx1RaE2eZPxIvHOH2nB7qbcy3MjJjsWNiWZL_nDTgxoUvyU1EmvL57QrClslsJYA/exec';
self.addEventListener('install', function () { self.skipWaiting(); });
self.addEventListener('activate', function (e) { e.waitUntil(caches.keys().then(function (k) { return Promise.all(k.filter(function (x) { return x !== C; }).map(function (x) { return caches.delete(x); })); }).then(function () { return self.clients.claim(); })); });
/* 412: من الإنترنت أولاً دائماً. لو مقطوع، أو الصفحة تأخرت 8 ثواني، تفتح المحفوظة، والجديدة تكمّل للمرة الجاية */
var C = 'abu-shell-1';
self.addEventListener('fetch', function (e) {
  var r = e.request, u = new URL(r.url), nav = r.mode === 'navigate'; if (r.method !== 'GET' || u.origin !== location.origin) return;
  if (nav ? !/^\/(index\.html)?$/.test(u.pathname) : !/^\/(config\.js|manifest\.json|[\w-]+\.png)$/.test(u.pathname)) return;
  var key = nav ? '/' : u.pathname, put = Promise.resolve(), old = function () { return caches.open(C).then(function (c) { return c.match(key); }); };
  var net = fetch(nav ? '/' : key, { cache: 'no-cache', credentials: 'same-origin' }).then(function (res) { if (res && res.ok) { var cp = res.clone(); put = caches.open(C).then(function (c) { return c.put(key, cp); }).catch(function () { }); } return res; });
  var safe = net.catch(function () { return old().then(function (m) { return m || Response.error(); }); });
  e.waitUntil(net.then(function () { return put; }, function () { }));
  e.respondWith(nav ? Promise.race([safe, new Promise(function (ok) { setTimeout(function () { old().then(function (m) { if (m) ok(m); }); }, 8000); })]) : safe);
});
self.addEventListener('push', function (e) {
  var d = {}; try { d = e.data.json(); } catch (x) { }
  /* 400: يبلّغ الخادم إن الإشعار وصل هذا الجوال (بدون نصه) */
  if (d.v && d.y) e.waitUntil(fetch(API, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify({ fn: 'pnGot', args: [d.v, d.y, d.m || ''] }) }).catch(function () { }));
  /* 417: الجديد عن نفس الشي يشيل القديم (بعض الجوالات ما تشيله لحالها) */
  var old = self.registration.getNotifications ? self.registration.getNotifications({ tag: d.k || 'x' }).then(function (L) { L.forEach(function (n) { n.close(); }); }).catch(function () { }) : Promise.resolve();
  e.waitUntil(old.then(function () { return self.registration.showNotification(d.t || '🔔 أبوشرحة', { body: d.b || '', tag: d.k || 'x', renotify: true, icon: 'icon-192.png', badge: 'icon-192.png', dir: d.l === 'hi' || d.l === 'bn' ? 'ltr' : 'rtl', lang: d.l || 'ar', data: { g: d.g || '', c: d.c || '', i: d.i || '' } }); }));
});
self.addEventListener('notificationclick', function (e) {
  var d = e.notification.data || {}; e.notification.close();
  e.waitUntil(self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(function (L) {
    L = L.filter(function (c) { return c.url.indexOf(self.registration.scope) === 0; }); var c = L.find(function (x) { return x.focused; }) || L.find(function (x) { return x.visibilityState === 'visible'; }) || L[0];
    if (c) { c.postMessage({ pn: 1, g: d.g, c: d.c, i: d.i }); return c.focus ? c.focus().catch(function () { }) : null; }
    /* الرمز ما ينكتب في الرابط أبداً */
    return self.clients.openWindow('./' + (d.g && !d.c ? '?go=' + encodeURIComponent(d.g) : ''));
  }));
});
