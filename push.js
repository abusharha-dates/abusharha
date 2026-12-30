/* 🔔 أبوشرحة — يستقبل الإشعارات، ويحفظ شكل التطبيق بس عشان يفتح لو النت ضعيف (البيانات ما تنحفظ هنا) */
var API = 'https://script.google.com/macros/s/AKfycbxpOlXx1RaE2eZPxIvHOH2nB7qbcy3MjJjsWNiWZL_nDTgxoUvyU1EmvL57QrClslsJYA/exec';
self.addEventListener('install', function () { self.skipWaiting(); });
self.addEventListener('activate', function (e) { e.waitUntil(caches.keys().then(function (k) { return Promise.all(k.filter(function (x) { return x !== C; }).map(function (x) { return caches.delete(x); })); }).then(function () { return self.clients.claim(); })); });
/* 455: يفتح من المحفوظ بالجوال على طول، والأجدد ينزل بالخلفية ويتركب لحاله. ما يرجع أبداً لنسخة أقدم */
var C = 'abu-shell-1';
function bldOf(x) { return Number((/var APP_BUILD = (\d+)/.exec(x) || [])[1]) || 0; }
/* الصفحة: نفس البصمة = ما تغير شي. غيرها: تنحفظ إذا كاملة ورقمها مو أقل */
function keep(key, res, m, nav) {
  if (!res || !res.ok) return Promise.resolve(); var et = res.headers.get('etag');
  return caches.open(C).then(function (c) {
    if (!nav) return c.put(key, res); if (m && et && et === m.headers.get('etag')) return;
    var cp = res.clone();
    return res.text().then(function (x) { if (!/<\/html>\s*$/.test(x)) return; var n = bldOf(x); if (!n) return; return (m ? m.text() : Promise.resolve('')).then(function (o) { var b = bldOf(o); if (n < b) return; return c.put(key, cp).then(function () { if (!b || n === b) return; return self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(function (L) { L.forEach(function (k) { k.postMessage({ nv: n }); }); }); }); }); });
  }).catch(function () { });
}
self.addEventListener('fetch', function (e) {
  var r = e.request, u = new URL(r.url), nav = r.mode === 'navigate'; if (r.method !== 'GET' || u.origin !== location.origin) return;
  if (nav ? !/^\/(index\.html)?$/.test(u.pathname) : !/^\/(config\.js|manifest\.json|[\w-]+\.png)$/.test(u.pathname)) return;
  var fast = nav || u.pathname === '/config.js' && !u.search, key = nav ? '/' : u.pathname;
  var old = caches.open(C).then(function (c) { return c.match(key); }).catch(function () { });
  var net = function () { return fetch(nav ? '/' : key, { cache: 'no-cache', credentials: 'same-origin' }); };
  if (fast) { var bg; var done = new Promise(function (ok) { bg = ok; });
    e.waitUntil(done);
    e.respondWith(old.then(function (m) {
      if (m) { var m2 = m.clone(); net().then(function (res) { return keep(key, res, m2, nav); }).catch(function () { }).then(bg); return m; }
      return net().then(function (res) { keep(key, res.clone(), null, nav).then(bg); return res; }, function () { bg(); return Response.error(); });
    })); return; }
  var g = net().then(function (res) { var cp = res.clone(); e.waitUntil(keep(key, cp, null, false)); return res; });
  e.respondWith(g.catch(function () { return old.then(function (m) { return m || Response.error(); }); }));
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
