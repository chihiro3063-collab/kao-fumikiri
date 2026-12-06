const VER = 'kaofumikiri-v4';
const CORE = ['./', 'index.html', 'manifest.webmanifest', 'icon-192.png', 'icon-512.png'];
self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(VER).then((c) => c.addAll(CORE)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k !== VER).map((k) => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin === location.origin) {
    // 自分のファイルは、通信できるときは最新を取りにいく
    e.respondWith(
      fetch(req).then((r) => {
        if (r.ok) { const cp = r.clone(); caches.open(VER).then((c) => c.put(req, cp)).catch(() => {}); }
        return r;
      }).catch(() => caches.match(req).then((m) => m || caches.match('index.html')))
    );
  } else if (/jsdelivr\.net$|storage\.googleapis\.com$|fonts\.(googleapis|gstatic)\.com$/.test(url.hostname)) {
    // 顔認識のファイルとフォントは、いちど取れたら保存して次から速くする
    e.respondWith(
      caches.match(req).then((m) => m || fetch(req).then((r) => {
        if (r.ok && r.status === 200) { const cp = r.clone(); caches.open(VER).then((c) => c.put(req, cp)).catch(() => {}); }
        return r;
      }))
    );
  }
});
