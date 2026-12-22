/* Keeps Tech Arena working without internet after the first visit. Raise the number when you change files. */
const V = 'tech-arena-2';
const FILES = ['./','index.html','privacy.html','styles.css','manifest.json','icon.svg','icon-192.png','icon-512.png',
 'js/config.js','js/art.js','js/trail.js','js/projects.js','js/engine.js','js/lessons.js','js/habits.js','js/store.js','js/blocks.js','js/app.js','js/arena3d.js',
 'vendor/three.min.js','vendor/firebase-app-compat.js','vendor/firebase-auth-compat.js','vendor/firebase-firestore-compat.js',
 'fonts/andika-latin-400-normal.woff2','fonts/andika-latin-700-normal.woff2','fonts/grandstander-latin-800-normal.woff2',
 ...['a1','a2','a3','a4','a5','a6','a7','a8','a9','a10','free'].map(p => 'pics/' + p + '.jpg')];
self.addEventListener('install', e => e.waitUntil(caches.open(V).then(c => c.addAll(FILES)).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x !== V).map(x => caches.delete(x)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin || u.pathname.startsWith('/__/') || u.pathname.includes('/docs/')) return; /* Google sign-in pages and guides are never kept */
  /* network first, so updates arrive; the saved copy when there is no internet */
  e.respondWith(fetch(e.request).then(r => { if (r.ok) { const c = r.clone(); caches.open(V).then(x => x.put(e.request, c)); } return r; })
    .catch(() => caches.match(e.request, { ignoreSearch: true }).then(r => r || caches.match('index.html'))));
});
