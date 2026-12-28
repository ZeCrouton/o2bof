// Chaque version est téléchargée en entier, puis remplace l'ancienne d'un coup : jamais de mélange, et le jeu marche hors ligne.
// Un fichier inchangé n'est pas téléchargé à nouveau, et un téléchargement coupé reprend où il en était.
// EMPREINTE et FICHIERS sont remplis par « npm run version » : chemin -> empreinte du contenu.
const EMPREINTE = '4ab96665de0b';
const FICHIERS = {
 "./": "4ab96665de0b",
 "rapide.html": "4ab96665de0b",
 "css/rapide.css": "8f9a624f89c4",
 "js/regles/rapide.js": "9769e0cd02d5",
 "js/regles/surprises.js": "adaad8f63354",
 "js/scene/surprises.js": "912fc6981863",
 "js/scene/rapide.js": "231368fed2ae",
 "js/ui/rapide.js": "fa1e86001d54",
 "manifest.webmanifest": "56f4257c92f2",
 "css/polices.css": "fb3ce216d1b9",
 "css/jeu.css": "95e56d905471",
 "vendor/three.module.min.js": "3e690ac7d180",
 "vendor/RoundedBoxGeometry.js": "f0cb82abfa30",
 "js/jeu.js": "7175d8b4da0d",
 "js/version.js": "d2da958b0af8",
 "js/regles/etat.js": "ec078ee3ac44",
 "js/regles/service.js": "5729f2945e79",
 "js/regles/avis.js": "e8d2cf5af59a",
 "js/regles/textes.js": "d8a0fdb5faa3",
 "js/regles/cuisson.js": "83b7625aba39",
 "js/regles/boutique.js": "f598c26e6f12",
 "js/regles/aides.js": "fd6a96186d93",
 "js/regles/rythme.js": "abd00756fcbf",
 "js/regles/associe.js": "c5e7a8961591",
 "js/regles/four.js": "d92def5721dc",
 "js/regles/speciales.js": "fa12f0fbfeeb",
 "js/regles/livraison.js": "3b6ed127fda8",
 "js/regles/recettes.js": "165c98ecf7d0",
 "js/regles/deco.js": "7a26d2d1993e",
 "js/regles/voix.js": "79b14374fb8e",
 "js/regles/pate.js": "bdc3ba6abcd1",
 "js/regles/vehicules.js": "bf573aa299c3",
 "js/regles/imprevus.js": "c34084218047",
 "js/regles/succes.js": "28bf103c9612",
 "js/regles/tombola.js": "dc90bfe6bf04",
 "js/regles/journee.js": "60b387885eb3",
 "js/regles/foule.js": "97c1c5aacbcd",
 "js/regles/reservation.js": "2a8ae77b00c8",
 "js/regles/signature.js": "59249848a780",
 "js/scene/reserve.js": "9604b4c6fc4e",
 "js/scene/base.js": "8c02d9eea842",
 "js/scene/persos.js": "2196aeed54e1",
 "js/scene/decor.js": "0e804e8c98f6",
 "js/scene/camions.js": "526f01d38a2a",
 "js/scene/ateliers.js": "7c5c68e4b8c4",
 "js/scene/livreurs.js": "a4e16f12fe62",
 "js/scene/objets.js": "518e1cdfdc13",
 "js/scene/lieux.js": "84a1c01f3b41",
 "js/scene/mimes.js": "686dee85c9b7",
 "js/scene/speciales.js": "419486a2eb5a",
 "js/regles/parade.js": "2ac8a5dcd430",
 "js/regles/lancer.js": "05722f8decae",
 "js/regles/ronde.js": "be2b0dcc5e13",
 "js/scene/doudou.js": "1293cdf583e6",
 "js/scene/terrasse.js": "3b9d1cfc2f85",
 "js/regles/descente.js": "5a4608e7ffdc",
 "js/scene/descente.js": "99477c360056",
 "js/regles/show.js": "eebbd40faaec",
 "js/regles/fluidite.js": "1a2a7e9e7ef2",
 "js/scene/show.js": "045c95783dee",
 "js/ui/parade.js": "134e044f1fcd",
 "js/ui/ecrans.js": "85607781eeab",
 "js/ui/icones.js": "837d25ba1e24",
 "js/ui/demos.js": "16cd75f678e4",
 "js/ui/gestes.js": "46ebc2d7488f",
 "js/ui/son.js": "5dcba09b9da1",
 "js/ui/musique.js": "45f83dc143a9",
 "js/ui/maj.js": "9ae30b910821",
 "js/ui/retour.js": "613cb8047208",
 "icones/icone-180.png": "ff245a1c5b44",
 "icones/icone-192.png": "60f1bdfa0d50",
 "icones/icone-512.png": "443e0470bd67"
};
const CACHE = 'o2bof';
const cle = f => new URL(`${f}?v=${FICHIERS[f]}`, self.registration.scope).href;

// Juste après une mise en ligne, l'hébergeur peut encore servir un ancien fichier : on contrôle le contenu avant de le garder.
async function conforme(r, f) {
  const o = await r.clone().arrayBuffer();
  if (FICHIERS[f] === EMPREINTE) return new TextDecoder().decode(o).includes(`name="empreinte" content="${EMPREINTE}"`);
  return [...new Uint8Array(await crypto.subtle.digest('SHA-256', o))].map(x => x.toString(16).padStart(2, '0')).join('').startsWith(FICHIERS[f]);
}
async function telecharger() {
  const c = await caches.open(CACHE);
  await Promise.all(Object.keys(FICHIERS).map(async f => {
    const la = await c.match(cle(f)); if (la && await conforme(la, f)) return;
    for (let n = 1; ; n++) {
      const r = await fetch(`${cle(f)}&n=${n}-${Date.now()}`, { cache: 'reload' }).catch(() => null);
      if (r?.ok && !r.redirected && await conforme(r, f)) return c.put(cle(f), r);
      if (n === 4) throw new Error(f); // l'ancienne version reste en place, la page relancera
      await new Promise(ok => setTimeout(ok, 1500 * n));
    }
  }));
}
async function nettoyer() {
  const c = await caches.open(CACHE), bons = new Set(Object.keys(FICHIERS).map(cle));
  await Promise.all((await c.keys()).filter(r => !bons.has(r.url)).map(r => c.delete(r)));
  for (const n of await caches.keys()) if (n.startsWith('o2bof-')) await caches.delete(n); // avant la version 1.30, un cache par version
}
self.addEventListener('install', e => { self.skipWaiting(); e.waitUntil(telecharger()); });
self.addEventListener('activate', e => e.waitUntil(nettoyer().then(() => self.clients.claim())));
// La page demande quelle version est en place, et la compare à la sienne
self.addEventListener('message', e => { if (e.data === 'version') e.ports[0]?.postMessage(EMPREINTE); });
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url), base = new URL(self.registration.scope).pathname;
  if (e.request.method !== 'GET' || u.origin !== location.origin) return;
  const g = u.pathname.slice(base.length), f = !g || g === 'index.html' ? './' : g;
  if (!FICHIERS[f]) return;
  e.respondWith(caches.open(CACHE).then(c => c.match(cle(f))).then(r => r ?? fetch(e.request)));
});
