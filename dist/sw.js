const prefix = 'folio-' + encodeURIComponent(self.registration.scope) + '-';
const version = '20c564acb4f175ca';
const cacheName = prefix + version;
const assets = ['./', './index.html', './style.css', './focus.js', './session-model.js', './focus-page.js', './assets/fonts/google-sans-latin.woff', './study-view.js', './data/desk.json', './assets/woodland-mobile.webp', './app.js', './catalogue-view.js', './engine.js', './markdown.js', './vendor/markdown-it.js', './vendor/prism.js', './icons.js', './manifest.webmanifest', './assets/mark.svg',
'./assets/icon-192.png', './assets/icon-512.png', './assets/woodland.webp', './data/backend.json', './data/ai.json', './data/dsa.json',
'./data/questions.json', './interview-prep.js', './prep/sql.js', './java-course.js', './java/foundations.js', './java/objects.js', './java/collections.js', './java/modern.js', './java/runtime.js'];
self.addEventListener('install', event => {
  event.waitUntil(caches.open(cacheName).then(cache => cache.addAll(assets.map(path => new Request(new URL(path, self.registration.scope),
  {cache:'reload'})))));
});
self.addEventListener('activate', event => {
  event.waitUntil((async() => {
    const names = await caches.keys();
    await Promise.all(names.filter(n => n.startsWith(prefix) && n !== cacheName).map(n => caches.delete(n)));
    await self.clients.claim()
  })());
});
self.addEventListener('fetch', event => {
  if (event.request.method !== 'GET' || !event.request.url.startsWith(self.registration.scope))return;
  event.respondWith((async() => {
    const cache = await caches.open(cacheName);
    if (event.request.mode === 'navigate') {
      const path = new URL(event.request.url).pathname;
      const root = new URL(self.registration.scope).pathname;
      if (path !== root && path !== root + 'index.html') return fetch(event.request);
      return await cache.match(new URL('./index.html', self.registration.scope)) || fetch(event.request);
    }
    return await cache.match(event.request) || fetch(event.request);
  })());
});
