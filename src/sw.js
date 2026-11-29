/* 서비스워커 — 페이지는 인터넷 먼저(새 버전), 안 되면 저장해 둔 것. 도구 코드·라이브러리는 저장해 둔 것 먼저.
 * 버전과 미리 담을 목록은 빌드할 때 채워진다(tools/build.mjs) */
const VER = '__VERSION__';
const CORE = `core-${VER}`, LIB = 'lib-v1';
const PRECACHE = __PRECACHE__;

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CORE).then((c) => c.addAll(PRECACHE)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k.startsWith('core-') && k !== CORE).map((k) => caches.delete(k)))).then(() => self.clients.claim()));
});

const LIB_HOSTS = ['cdn.jsdelivr.net', 'huggingface.co', 'cdn-lfs.hf.co', 'cas-bridge.xethub.hf.co', 'storage.googleapis.com'];
self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  // 광고·통계는 손대지 않는다
  if (url.origin !== location.origin && !LIB_HOSTS.some((h) => url.hostname === h || url.hostname.endsWith('.' + h))) return;
  if (url.origin === location.origin && req.mode === 'navigate') {
    e.respondWith(fetch(req).then((r) => { const c = r.clone(); caches.open(CORE).then((cc) => cc.put(req, c)); return r; })
      .catch(() => caches.match(req, { ignoreSearch: true }).then((r) => r || caches.match('/'))));
    return;
  }
  // 라이브러리(버전이 박힌 주소)·우리 js/css — 저장본 먼저, 없으면 받아서 저장
  const bucket = url.origin === location.origin && !url.pathname.startsWith('/vendor/') ? CORE : LIB;
  e.respondWith(caches.match(req, { ignoreSearch: url.origin === location.origin }).then((hit) => hit || fetch(req).then((r) => {
    if (r.ok || r.type === 'opaque') { const c = r.clone(); caches.open(bucket).then((cc) => cc.put(req, c)); }
    return r;
  })));
});
