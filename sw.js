/* Cache offline: guarda o app inteiro na primeira visita. Mude VERSION a cada atualização. */
const VERSION = 'realce4k-v2';
const FILES = ['./','index.html','app.css','app.js','fonts.css','manifest.webmanifest','icon-180.png','icon-192.png','icon-512.png',
  'vendor/mp4box.all.min.js','vendor/mp4-muxer.js',
  'fonts/Anton400.woff2','fonts/BebasNeue400.woff2','fonts/Montserrat800.woff2','fonts/Pacifico400.woff2','fonts/PlayfairDisplay700.woff2',
  'fonts/Poppins400.woff2','fonts/Poppins500.woff2','fonts/Poppins600.woff2','fonts/Poppins700.woff2','fonts/Poppins800.woff2'];
self.addEventListener('install', e => { e.waitUntil(caches.open(VERSION).then(c => c.addAll(FILES)).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k!==VERSION).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', e => {
  if(e.request.method!=='GET') return;
  e.respondWith(caches.match(e.request, {ignoreSearch:true}).then(r => r || fetch(e.request).catch(() => caches.match('index.html'))));
});
