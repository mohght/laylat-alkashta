// ليلة الكشتة — يحفظ اللعبة بالجوال عشان تشتغل بدون نت
const CACHE = 'kashta-1.0.0-467a6ecff4';
const ASSETS = ["./", "index.html", "manifest.webmanifest", "icons/apple-touch-icon.png", "icons/icon-192.png", "icons/icon-512.png", "icons/maskable-512.png"];
self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(ASSETS)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k.startsWith('kashta-') && k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== location.origin) return;
  if (req.mode === 'navigate') {
    // الصفحة: جرّب النت ثلاث ثواني عشان التحديثات، وإلا من المحفوظ
    e.respondWith(new Promise((resolve) => {
      let done = false;
      const fromCache = () => caches.match('index.html').then((r) => r || caches.match('./'));
      const t = setTimeout(() => { if (!done) { done = true; resolve(fromCache()); } }, 3000);
      fetch(req).then((r) => {
        if (r && r.ok) { const copy = r.clone(); caches.open(CACHE).then((c) => c.put('index.html', copy)); }
        if (!done) { done = true; clearTimeout(t); resolve(r.ok ? r : fromCache()); }
      }).catch(() => { if (!done) { done = true; clearTimeout(t); resolve(fromCache()); } });
    }));
    return;
  }
  e.respondWith(caches.match(req, { ignoreSearch: true }).then((hit) => hit || fetch(req).then((r) => {
    if (r && r.ok) { const copy = r.clone(); caches.open(CACHE).then((c) => c.put(req, copy)); }
    return r;
  })));
});
