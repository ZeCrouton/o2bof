// Chaque livraison est téléchargée en entier, puis remplace l'ancienne d'un coup : jamais de mélange, et le jeu marche hors ligne.
const EMPREINTE = '35c5a8107331';
const CACHE = `o2bof-${EMPREINTE}`;
const FICHIERS = ['index.html', 'rapide.html', 'css/rapide.css', 'js/regles/rapide.js', 'js/regles/surprises.js', 'js/scene/surprises.js', 'js/scene/rapide.js', 'js/ui/rapide.js', 'manifest.webmanifest', 'css/polices.css', 'css/jeu.css', 'vendor/three.module.min.js', 'vendor/RoundedBoxGeometry.js',
  'js/jeu.js', 'js/version.js', 'js/regles/etat.js', 'js/regles/service.js', 'js/regles/avis.js', 'js/regles/textes.js', 'js/regles/cuisson.js', 'js/regles/boutique.js', 'js/regles/aides.js', 'js/regles/rythme.js', 'js/regles/associe.js', 'js/regles/four.js', 'js/regles/speciales.js', 'js/regles/livraison.js', 'js/regles/recettes.js', 'js/regles/deco.js', 'js/regles/voix.js', 'js/regles/pate.js', 'js/regles/vehicules.js', 'js/regles/imprevus.js', 'js/regles/succes.js', 'js/regles/tombola.js', 'js/regles/journee.js',
  'js/regles/foule.js', 'js/regles/reservation.js', 'js/regles/signature.js', 'js/scene/reserve.js', 'js/scene/base.js', 'js/scene/persos.js', 'js/scene/decor.js', 'js/scene/camions.js', 'js/scene/ateliers.js', 'js/scene/livreurs.js', 'js/scene/objets.js', 'js/scene/lieux.js', 'js/scene/mimes.js', 'js/scene/speciales.js', 'js/regles/parade.js', 'js/regles/lancer.js', 'js/regles/ronde.js', 'js/scene/doudou.js', 'js/scene/terrasse.js', 'js/regles/descente.js', 'js/scene/descente.js', 'js/regles/show.js', 'js/regles/fluidite.js', 'js/scene/show.js', 'js/ui/parade.js', 'js/ui/ecrans.js', 'js/ui/icones.js', 'js/ui/gestes.js', 'js/ui/son.js', 'js/ui/musique.js', 'js/ui/maj.js', 'js/ui/retour.js',
  'icones/icone-180.png', 'icones/icone-192.png', 'icones/icone-512.png'];

async function telecharger() {
  const c = await caches.open(CACHE);
  // « ?v= » évite les copies périmées gardées en route par l'hébergeur ou le navigateur.
  await Promise.all(FICHIERS.map(async (f) => { const r = await fetch(`${f}?v=${EMPREINTE}`, { cache: 'reload' }); if (!r.ok) throw new Error(f); await c.put(f, r); }));
}
self.addEventListener('install', (e) => { self.skipWaiting(); e.waitUntil(telecharger()); });
self.addEventListener('activate', (e) => e.waitUntil(caches.keys().then((k) => Promise.all(k.filter((n) => n.startsWith('o2bof-') && n !== CACHE).map((n) => caches.delete(n)))).then(() => self.clients.claim())));
self.addEventListener('fetch', (e) => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  const cle = e.request.mode === 'navigate' ? (new URL(e.request.url).pathname.endsWith('/rapide.html') ? 'rapide.html' : 'index.html') : e.request;
  e.respondWith(caches.open(CACHE).then((c) => c.match(cle, { ignoreSearch: true })).then((r) => r ?? fetch(e.request)));
});
