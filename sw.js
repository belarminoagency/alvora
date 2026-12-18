// Guarda só os arquivos do app, para ele abrir rápido e sem internet. Sempre tenta a versão nova antes.
const CACHE = 'alvora-1';
const ARQ = ['./', 'index.html', 'config.js', 'rotina.js', 'nuvem.js', 'manifest.webmanifest', 'icone-192.png', 'icone-512.png'];
self.addEventListener('install', e => e.waitUntil(caches.open(CACHE).then(c => c.addAll(ARQ)).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith('alvora-') && k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  const firebase = u.href.startsWith('https://www.gstatic.com/firebasejs/');
  if (e.request.method !== 'GET' || (u.origin !== location.origin && !firebase)) return;
  e.respondWith(fetch(e.request).then(r => {
    if (r.ok) { const copia = r.clone(); e.waitUntil(caches.open(CACHE).then(c => c.put(e.request, copia))); }
    return r;
  }).catch(async () => (await caches.match(e.request)) || Response.error()));
});
