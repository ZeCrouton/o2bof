// Hors ligne : tout est gardé sur l'appareil. En ligne : la version la plus récente passe d'abord.
const CACHE = 'o2bof-1';
const FICHIERS = ['./', 'index.html', 'manifest.webmanifest', 'css/polices.css', 'css/jeu.css', 'vendor/three.module.min.js', 'vendor/RoundedBoxGeometry.js',
  'js/jeu.js', 'js/regles/etat.js', 'js/regles/service.js', 'js/regles/avis.js', 'js/regles/textes.js', 'js/regles/cuisson.js', 'js/regles/boutique.js', 'js/regles/journee.js',
  'js/scene/base.js', 'js/scene/persos.js', 'js/scene/decor.js', 'js/scene/ateliers.js', 'js/ui/ecrans.js', 'js/ui/gestes.js', 'js/ui/son.js',
  'icones/icone-180.png', 'icones/icone-192.png', 'icones/icone-512.png'];
self.addEventListener('install', (e) => e.waitUntil(caches.open(CACHE).then((c) => c.addAll(FICHIERS)).then(() => self.skipWaiting())));
self.addEventListener('activate', (e) => e.waitUntil(caches.keys().then((k) => Promise.all(k.filter((n) => n.startsWith('o2bof-') && n !== CACHE).map((n) => caches.delete(n)))).then(() => self.clients.claim())));
self.addEventListener('fetch', (e) => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith(fetch(e.request, { cache: 'no-cache' }).then((r) => { if (r.ok) { const copie = r.clone(); caches.open(CACHE).then((c) => c.put(e.request, copie)); } return r; })
    .catch(() => caches.match(e.request, { ignoreSearch: true }).then((r) => r ?? caches.match('index.html'))));
});
