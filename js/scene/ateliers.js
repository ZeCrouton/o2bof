// Table de travail, pizzas et four : ce que le joueur manipule.
import { THREE, scene, piece, boite, boule, cylindre, tore, groupe, fondre, detruire, rond, photographier } from './base.js';
const Y = 1.34, TX = -4, TZ = 2.1; // dessus de la table
export const HAUT = Y;
let pate, cercle, dechirure, plaie, fissures = [], eponge, taches = [], flammes = [], fumee = [], places = [], feu = .4, chantier, bouche, four, robot, etabli;

export function construireAteliers() {
  const t = groupe(TX, 0, TZ);
  boite(3.3, .24, 2.5, '#c98d4e', 0, 1.2, 0, t); for (let i = -1; i <= 1; i++) boite(3.2, .02, .03, '#b0763c', 0, 1.325, i * .6, t, .01);
  for (const x of [-1.4, 1.4]) for (const z of [-1, 1]) cylindre(.1, .1, 1.2, '#8a5a3b', x, .6, z, t, 10);
  [['#d23a28', -1.35, -.95], ['#fff6ea', -.75, -1.02], ['#3f8f2f', .75, -1.02], ['#f0a0a0', 1.35, -.95]].forEach(([c, x, z]) => { cylindre(.24, .18, .22, '#7ec8e3', x, 1.44, z, t); boule(.21, c, x, 1.54, z, t).scale.y = .1; });
  for (const [x, z, r] of [[-1.3, .85, .1], [1.25, .6, .13], [1.4, 1, .08]]) boule(r, '#fff6e4', x, 1.34, z, t).scale.y = r * .3;
  fondre(t); rond(t, 2.1, 1.7); etabli = t;
  pate = groupe(TX, Y, TZ + .1); cylindre(.62, .66, .14, '#f7dca4', 0, .06, 0, pate, 40); const b = tore(.6, .075, '#efcf8c', 0, .12, 0, pate); b.rotation.x = Math.PI / 2;
  dechirure = boule(.16, '#c98d4e', .12, .14, .1, pate); dechirure.scale.set(.2, .02, .1);
  // Fissures et grande déchirure : des formes plates aux bords en dents de scie, où l'on voit la table.
  const fente = (l, e, n, c, y, g) => { const s = new THREE.Shape(), bord = (q, i) => [-l / 2 + l * i / n, q * (Math.sin(i / n * Math.PI) * e * (i % 2 ? 1 : .62) + .004)]; for (let i = 0; i <= n; i++) s[i ? 'lineTo' : 'moveTo'](...bord(1, i)); for (let i = n; i >= 0; i--) s.lineTo(...bord(-1, i + (i % 2 ? .35 : -.35) * (i > 0 && i < n))); const m = piece(new THREE.ShapeGeometry(s), c, 0, y, 0, g); m.rotation.x = -Math.PI / 2; m.castShadow = false; return m; };
  fissures = [[-.3, -.2, .5], [.28, .12, -.4], [-.05, .34, 1.2], [.1, -.34, 2.4], [-.36, .16, 1.9]].map(([x, z, a]) => { const f = groupe(x, .136, z, pate); f.rotation.y = a; fente(.42, .035, 7, '#b98544', 0, f); return f; });
  plaie = groupe(0, .14, 0, pate); plaie.rotation.y = .45; fente(1.2, .27, 11, '#d9a95c', 0, plaie); fente(1.1, .2, 11, '#a8703a', .008, plaie); plaie.visible = false;
  cercle = tore(1, .025, new THREE.MeshBasicMaterial({ color: '#d9f23c' }), TX, Y + .03, TZ + .1, scene); cercle.rotation.x = Math.PI / 2; cercle.castShadow = false;
  chantier = groupe(TX, Y, TZ + .1);
  eponge = groupe(TX, Y + .15, TZ); boite(.6, .2, .4, '#ffd45c', 0, 0, 0, eponge, .06); boite(.6, .08, .4, '#4fa35d', 0, -.12, 0, eponge, .03);

  const f = four = groupe(3.75, 0, -1.7); f.rotation.y = .04;
  boite(3, 1.2, 2.5, '#9a9aae', 0, .6, 0, f, .2); for (let i = 0; i < 9; i++) boite(.72, .3, .06, i % 2 ? '#8a8a9e' : '#acacc0', -1.05 + (i % 3) * 1.05, .28 + Math.floor(i / 3) * .36, 1.24, f, .05);
  piece(new THREE.SphereGeometry(1.42, 32, 18, 0, Math.PI * 2, 0, Math.PI / 2), '#c8603c', 0, 1.2, -.1, f);
  for (let i = 0; i < 9; i++) { const a = Math.PI * (i + .5) / 9; const br = boite(.32, .22, .22, i % 2 ? '#f1dfba' : '#e0c48f', Math.cos(a) * 1.02, 1.2 + Math.sin(a) * .98, 1.24, f, .05); br.rotation.z = a - Math.PI / 2; }
  cylindre(.25, .3, 1.3, '#7a4030', 0, 2.8, -.4, f); cylindre(.36, .3, .14, '#5a3024', 0, 3.45, -.4, f);
  boite(2.1, .1, 1, '#f1dfba', 0, 1.16, 1.6, f, .05); for (let i = 0; i < 5; i++) { const w = cylindre(.12, .12, .8, i % 2 ? '#8a5a3b' : '#a06a44', 1.95 + (i % 3) * .22, .16 + Math.floor(i / 3) * .2, .7, f, 10); w.rotation.x = Math.PI / 2; }
  bouche = piece(new THREE.CircleGeometry(.93, 32, 0, Math.PI), new THREE.MeshBasicMaterial({ color: '#2a1208' }), 0, 1.21, 1.32, f); bouche.userData.libre = true; bouche.castShadow = false;
  fondre(f);
  for (let i = 0; i < 6; i++) { const m = piece(new THREE.ConeGeometry(.15, .6, 8), new THREE.MeshBasicMaterial({ color: ['#ff7a1f', '#ffc93a', '#ff5a1f'][i % 3] }), -.68 + i * .27, 1.2, 1.36 + (i % 2) * .03, f); m.geometry.translate(0, .3, 0); m.castShadow = false; flammes.push(m); }
  fumee = [0, 1, 2, 3, 4].map(() => { const m = boule(.22, new THREE.MeshLambertMaterial({ color: '#ffffff', transparent: true, opacity: .7 }), 0, 3.6, -.4, f); m.castShadow = false; return m; });
  places = [groupe(-.62, 1.22, 1.72, f), groupe(.05, 1.22, 2.05, f), groupe(.7, 1.22, 1.72, f), groupe(.04, 1.22, 1.36, f), groupe(-.98, 1.22, 1.36, f), groupe(1.02, 1.22, 1.36, f)];
  rond(f, 1.95, 1.75, 0, .2); robot = groupe(TX, 0, TZ + 1.75); const r = groupe(0, 0, 0, robot); cylindre(.42, .46, .24, '#eef0f8', 0, .2, 0, r); cylindre(.3, .34, .08, '#2f9ae8', 0, .35, 0, r); for (const q of [-1, 1]) { boule(.075, '#241a4d', q * .13, .24, .42, r); boule(.03, '#ffffff', q * .13 + .02, .27, .48, r); } cylindre(.025, .025, .3, '#241a4d', 0, .52, -.1, r, 8); boule(.07, '#d9f23c', 0, .7, -.1, r); cylindre(.5, .5, .05, '#7ec8e3', 0, .05, 0, r); fondre(r);
  montrer('rien');
}

// La terrasse prend toute la place : le poste de travail s'efface.
export function ranger(cache) { etabli.visible = four.visible = !cache; materiel?.forEach((g) => { g.visible = !cache; }); if (cache) { montrer('rien'); robot.visible = false; table(false); } }

export function montrer(quoi) {
  pate.visible = cercle.visible = quoi === 'pate'; chantier.visible = quoi === 'garniture'; eponge.visible = quoi === 'nettoyage';
  if (quoi !== 'nettoyage') { taches.forEach((x) => x.m.removeFromParent()); taches = []; }
}
// Des fissures apparaissent avec la tension, puis la pâte s'ouvre en deux.
export function reglerPate({ r: ratio, tension = 0, dechiree = false }) {
  const r = ratio / .67, trou = ratio > 1.12; pate.scale.set(r * (1 + tension * .05), Math.max(.45, 1.5 - ratio), r * (1 - tension * .05));
  dechirure.visible = trou && !dechiree; plaie.visible = dechiree;
  fissures.forEach((f, i) => { const k = Math.max(0, Math.min(1, (tension - .45 - i * .06) * 3)); f.visible = k > 0 && !dechiree; f.scale.set(k, 1, .5 + k * .7); });
  cercle.material.color.set(trou || dechiree ? '#e8343f' : ratio >= .9 ? '#5fae2e' : '#fff6ea');
}

// --- Pizzas ---
const semis = (n, r0, g, f) => { for (let i = 0; i < n; i++) { const a = i * 2.4 + n, r = r0 * Math.sqrt((i + .6) / n); f(Math.cos(a) * r, Math.sin(a) * r, i); } };
const GARNIR = {
  tomate: (g) => cylindre(.84, .84, .05, '#d23a28', 0, .1, 0, g, 36),
  mozza: (g) => semis(8, .68, g, (x, z) => cylindre(.16, .16, .04, '#fff3d0', x, .15, z, g, 12)),
  basilic: (g) => semis(6, .62, g, (x, z, i) => { const b = boule(.1, '#3f9a34', x, .19, z, g); b.scale.set(.13, .03, .07); b.rotation.y = i; }),
  jambon: (g) => semis(8, .66, g, (x, z, i) => { boite(.2, .035, .2, '#f29a9a', x, .175, z, g, .015).rotation.y = i; }),
  champignon: (g) => semis(7, .6, g, (x, z, i) => { cylindre(.11, .11, .035, '#e8d6bd', x + .06, .195, z, g, 12); boite(.06, .035, .12, '#cbb294', x + .06, .195, z + .12, g, .015); }),
  olive: (g) => semis(7, .64, g, (x, z) => { const o = tore(.065, .035, '#2e3326', x, .2, z - .05, g); o.rotation.x = Math.PI / 2; }),
  creme: (g) => cylindre(.84, .84, .05, '#fff8e6', 0, .1, 0, g, 36),
  anchois: (g) => semis(6, .6, g, (x, z, i) => { const b = boule(.1, '#7f93a8', x, .2, z, g); b.scale.set(.17, .035, .045); b.rotation.y = i * 1.1; }),
  chorizo: (g) => semis(8, .68, g, (x, z) => { cylindre(.13, .13, .035, '#c0301f', x, .185, z, g, 14); for (const q of [-1, 1]) cylindre(.02, .02, .04, '#f6b8a0', x + q * .05, .19, z + q * .03, g, 6); }),
  poivron: (g) => semis(8, .66, g, (x, z, i) => { const t = tore(.12, .025, i % 2 ? '#f0a020' : '#5fae2e', x, .19, z, g, Math.PI * 1.2); t.rotation.set(Math.PI / 2, 0, i); }),
  ananas: (g) => semis(8, .64, g, (x, z, i) => { boite(.17, .07, .13, '#ffd23f', x, .2, z, g, .02).rotation.y = i * 1.4; }),
  miel: (g) => { for (let i = 0; i < 3; i++) { const t = tore(.18 + i * .2, .022, '#f0a41c', 0, .215, 0, g, 5.2); t.rotation.set(Math.PI / 2, 0, i * 1.7); } },
  roquette: (g) => semis(12, .7, g, (x, z, i) => { const b = boule(.1, i % 2 ? '#4c9a2e' : '#66b83e', x, .23, z, g); b.scale.set(.14, .025, .04); b.rotation.set(.2, i * 1.9, .25); }),
  thon: (g) => semis(9, .66, g, (x, z, i) => { boite(.16, .08, .1, i % 2 ? '#e3b39c' : '#d49f86', x, .2, z, g, .03).rotation.y = i * 2; }),
  oignon: (g) => semis(8, .66, g, (x, z, i) => { const t = tore(.1, .018, '#b867a6', x, .2, z, g); t.rotation.x = Math.PI / 2; if (i % 2) { const u = tore(.055, .014, '#d9a3cd', x, .2, z, g); u.rotation.x = Math.PI / 2; } }),
  oeuf: (g) => { const b = boule(.1, '#ffffff', .02, .17, .02, g); b.scale.set(.34, .045, .3); boule(.13, '#ffab1a', .04, .2, 0, g).scale.set(.13, .09, .13); },
  saumon: (g) => semis(6, .58, g, (x, z, i) => { const b = boite(.3, .035, .15, '#ff8a65', x, .2, z, g, .017); b.rotation.y = i * 1.2; const c = boite(.02, .04, .14, '#ffd2c0', x, .202, z, g, .005); c.rotation.y = i * 1.2; }),
  patate: (g) => semis(8, .66, g, (x, z) => cylindre(.15, .15, .035, '#f0d488', x, .18, z, g, 14)),
  truffe: (g) => semis(9, .66, g, (x, z, i) => { const c = cylindre(.1, .1, .03, '#2f221d', x, .21, z, g, 9); c.rotation.x = (i % 3 - 1) * .15; cylindre(.06, .06, .033, '#6a5348', x, .212, z, g, 7); }),
  chevre: (g) => semis(5, .58, g, (x, z) => cylindre(.17, .17, .06, '#fffaf0', x, .18, z, g, 14)),
  bleu: (g) => semis(9, .7, g, (x, z, i) => { boite(.12, .07, .12, i % 2 ? '#8aa6c9' : '#e6e9ee', x, .19, z + .05, g, .03).rotation.y = i; }),
  emmental: (g) => semis(7, .66, g, (x, z, i) => { boite(.24, .03, .12, '#ffd45c', x, .2, z, g, .012).rotation.y = i * 1.3; }),
};
const CRU = new THREE.Color('#f3d9a4'), DORE = new THREE.Color('#e0a04a'), NOIR = new THREE.Color('#24140c');
function base(p) { const m = new THREE.MeshLambertMaterial({ color: CRU }); cylindre(1, 1.02, .1, m, 0, .05, 0, p, 40); const b = tore(.93, .085, m, 0, .11, 0, p); b.rotation.x = Math.PI / 2; p.userData.pate = m; }
let chutes = [];
// Chaque ingrédient tourne d'un angle à lui, pour ne pas tomber pile sur le précédent.
const angle = (id) => Object.keys(GARNIR).indexOf(id) * .77;
export function pizzaNeuve() { chantier.clear(); chutes = []; base(chantier); chantier.scale.setScalar(1); }
export function garnir(id) { const g = groupe(0, 1.1, 0, chantier); g.name = id; g.rotation.y = angle(id); GARNIR[id](g); chutes.push(g); }
export function degarnir(id) { const g = chantier.getObjectByName(id); if (g) { chutes = chutes.filter((x) => x !== g); g.removeFromParent(); } }
export function auFour(place, ingredients) {
  const g = places[place]; g.clear(); if (g.userData.pate) g.userData.pate.dispose(); g.userData.pate = null; if (!ingredients) return;
  base(g); ingredients.forEach((i) => { const c = groupe(0, 0, 0, g); c.rotation.y = angle(i); GARNIR[i](c); }); g.scale.setScalar(.34);
}
// Une pizza cuite, à lancer.
export function pizzaVolante(ingredients, p) { const g = groupe(0, 0, 0, p); base(g); g.userData.pate.color.copy(DORE); ingredients.forEach((i) => { const c = groupe(0, 0, 0, g); c.rotation.y = angle(i); GARNIR[i](c); }); return fondre(g); }
// Une pizza dont la pâte change de couleur : 0 crue, 1 dorée, 2 carbonisée.
export function pizzaVive(ingredients, p) { const g = groupe(0, 0, 0, p); base(g); g.poser = (i) => { const c = groupe(0, 0, 0, g); c.rotation.y = angle(i); GARNIR[i](c); return c; }; ingredients.forEach(g.poser); g.cuire = (u) => { const m = g.userData.pate; u < 1 ? m.color.lerpColors(CRU, DORE, u) : m.color.lerpColors(DORE, NOIR, Math.min(1, u - 1)); }; return g; }
const portraits = new Map();
// La vraie pizza, avec ses garnitures, à un degré de cuisson : 0 crue, 1 dorée, 2 brûlée.
export function portrait(ingredients, degre) {
  const cle = `${ingredients.join()}|${degre}`; if (portraits.has(cle)) return portraits.get(cle);
  const g = new THREE.Group(); base(g); g.userData.pate.color.copy([CRU, DORE, NOIR][degre]); ingredients.forEach((i) => { const c = groupe(0, 0, 0, g); c.rotation.y = angle(i); GARNIR[i](c); });
  const url = photographier(g, 1.04); g.userData.pate.dispose(); g.removeFromParent(); portraits.set(cle, url); return url;
}
export function teinter(place, u) { const m = places[place].userData.pate; if (m) u < 1 ? m.color.lerpColors(CRU, DORE, u) : m.color.lerpColors(DORE, NOIR, Math.min(1, u - 1)); }

// --- Ménage ---
export function salir(n = 9) {
  montrer('nettoyage'); const c = ['#a5281b', '#7a3a1a', '#fff3dc', '#4a6a28'];
  for (let i = 0; i < n; i++) { const x = TX - 1.2 + (i % 3) * 1.2 + (Math.random() - .5) * .5, z = TZ - .6 + Math.floor(i / 3) * .72 + (Math.random() - .5) * .3, m = groupe(x, Y - .01, z);
    for (let k = 0; k < 3; k++) boule(.2, c[i % 4], (Math.random() - .5) * .3, 0, (Math.random() - .5) * .24, m).scale.set(.13 + Math.random() * .12, .022, .1 + Math.random() * .1); m.children.forEach((o) => { o.castShadow = false; }); taches.push({ m, x, z, reste: 1 }); }
}
// La table laissée sale la veille se voit pendant tout le service, mouches comprises.
let crasse;
export function table(sale) {
  if (sale && !crasse) {
    crasse = groupe(TX, Y - .01, TZ); [[-1.05, .7, '#a5281b'], [-.2, .95, '#4a6a28'], [.75, .8, '#7a3a1a'], [1.15, .1, '#a5281b'], [-1.3, -.1, '#7a3a1a'], [.2, .35, '#a5281b']].forEach(([x, z, c], i) => { for (let k = 0; k < 3; k++) boule(.2, c, x + Math.cos(i + k * 2) * .13, 0, z + Math.sin(i + k * 2) * .1, crasse).scale.set(.17, .022, .13); });
    fondre(crasse); crasse.userData.mouches = [0, 1, 2, 3].map(() => { const m = groupe(0, 0, 0, crasse); boule(.03, '#17131f', 0, 0, 0, m).scale.z = .045; for (const q of [-1, 1]) boule(.03, '#c9d3e0', q * .035, .025, -.01, m).scale.set(.034, .006, .022); m.children.forEach((o) => { o.castShadow = false; }); return m; });
  }
  if (crasse) crasse.visible = sale;
}
export function frotter(x, z, force) {
  x = Math.max(TX - 1.6, Math.min(TX + 1.6, x)); z = Math.max(TZ - 1.2, Math.min(TZ + 1.2, z)); eponge.position.set(x, Y + .15, z);
  let fini = 0; for (const t of taches) { if (t.reste > 0 && Math.hypot(t.x - x, t.z - z) < .5) { t.reste -= force; t.m.scale.setScalar(Math.max(.001, .35 + .65 * t.reste)); if (t.reste <= 0) { t.m.visible = false; fini++; } } }
  return fini;
}
export const proprete = () => taches.length ? taches.filter((t) => t.reste <= 0).length / taches.length : 1;

// Ce que la boutique change dans l'atelier.
let materiel, vuMateriel = '', bocal, radio, cuve;
export const tinter = () => { if (bocal) bocal.t = 0; };
export function equiper(ameliorations) {
  const a = (x) => ameliorations.includes(x); robot.visible = a('robot'); four.scale.setScalar(a('grandfour') ? 1.16 : 1);
  const cle = ameliorations.join(); if (cle === vuMateriel) return; vuMateriel = cle; if (materiel) materiel.forEach(detruire); materiel = [];
  const g = groupe(), f = groupe(0, 0, 0, four); materiel.push(g, f);
  if (a('rouleau')) { const r = groupe(TX - 1.2, Y + .12, TZ + .55, g); r.rotation.y = 1.25; cylindre(.115, .115, .75, '#f1efea', 0, 0, 0, r, 16).rotation.z = Math.PI / 2; for (const q of [-1, 1]) { cylindre(.045, .045, .2, '#8a5a34', q * .46, 0, 0, r).rotation.z = Math.PI / 2; } boite(.5, .008, .02, '#b9b4c4', .05, .113, .02, r, .002).rotation.y = .3; }
  if (a('petrin')) { const p = groupe(TX - 1.3, Y, TZ - .35, g); p.rotation.y = .5; boite(.56, .16, .62, '#e8343f', 0, .08, 0, p, .05); cylindre(.24, .24, .05, '#d9dbe4', 0, .19, .03, p, 24); cylindre(.19, .19, .03, '#f7dca4', 0, .23, .03, p, 24); boite(.12, .5, .1, '#e8343f', 0, .4, -.27, p, .03); const h = groupe(0, .6, -.24, p); h.rotation.x = -.35; cylindre(.25, .25, .09, '#c9cdd8', 0, 0, .27, h, 24); cylindre(.02, .02, .42, '#2b2640', 0, .16, .42, h, 8).rotation.x = 1.25; boule(.05, '#2b2640', 0, .23, .62, h); }
  if (a('combine')) { const p = groupe(3.15, 0, 1.75, g); cylindre(.05, .07, .95, '#5a3a24', 0, .5, 0, p); cylindre(.3, .3, .06, '#c98d4e', 0, 1, 0, p); cylindre(.24, .26, .1, '#5a3a24', 0, .14, 0, p); boite(.24, .1, .28, '#2b2640', 0, 1.08, 0, p, .04); const t = boite(.09, .36, .09, '#2b2640', 0, 1.26, -.05, p, .04); t.rotation.x = -.2; cylindre(.012, .012, .2, '#2b2640', .03, 1.5, -.09, p, 6); boule(.02, '#5dffa0', 0, 1.36, 0, p); }
  if (a('frigo')) { const p = groupe(TX - 1.75, 0, TZ - 2.35, g); p.rotation.y = .3; boite(1.05, 2.3, .9, '#f1f3f8', 0, 1.2, 0, p, .1); boite(1.06, .03, .92, '#b9bfce', 0, 1.65, 0, p, .01); for (const y of [1.2, 1.95]) boite(.05, .4, .06, '#8a93a8', .38, y, .47, p, .02); for (const [x, y, c] of [[-.25, 2, '#e8343f'], [-.05, 1.9, '#ffc93a'], [-.28, 1.3, '#5fae2e']]) boite(.12, .12, .02, c, x, y, .455, p, .01); }
  if (a('bruleur')) { const p = groupe(-1.72, 0, .75, f); cylindre(.26, .28, .75, '#2f86e0', 0, .42, 0, p); boule(.26, '#2f86e0', 0, .8, 0, p).scale.y = .13; cylindre(.06, .06, .16, '#c9cdd8', 0, .96, 0, p); tore(.13, .025, '#c9cdd8', 0, 1.06, 0, p).rotation.x = Math.PI / 2; const t = tore(.42, .03, '#ff7a1f', .4, .75, 0, p, Math.PI); t.rotation.z = Math.PI; }
  if (a('isolation')) { for (const [y, r] of [[1.42, 1.41], [1.95, 1.2], [2.35, .87]]) { const t = tore(r, .05, '#d9dbe4', 0, y, -.1, f); t.rotation.x = Math.PI / 2; } }
  if (a('rotatif')) { const t = tore(1, .07, '#e0a43a', 0, 1.2, 1.34, f, Math.PI); cylindre(1.02, 1.02, .05, '#e0a43a', 0, 1.2, 1.55, f, 32); cylindre(.17, .17, .1, '#e0a43a', 1.28, .75, 1.26, f).rotation.x = Math.PI / 2; for (let i = 0; i < 6; i++) boite(.07, .46, .08, '#b97f22', 1.28, .75, 1.26, f, .01).rotation.z = i * Math.PI / 6; }
  if (a('pelle')) { const p = groupe(-1.38, 0, 1.75, f); p.rotation.set(-.2, .15, .06); cylindre(.04, .04, 1.9, '#a5763f', 0, 1, 0, p, 8); boule(.06, '#a5763f', 0, .06, 0, p); boite(.13, .24, .06, '#a5763f', 0, 1.95, 0, p, .02); boite(.72, .74, .04, '#d9dbe4', 0, 2.38, 0, p, .02); for (const q of [-.2, 0, .2]) boite(.05, .4, .045, '#9aa3b5', q, 2.42, 0, p, .02); }
  if (a('bacs')) { const p = groupe(TX, Y, TZ - 1.03, g); boite(1.06, .16, .4, '#c9cdd8', 0, .06, 0, p, .03); ['#ffd45c', '#2e3326', '#c0301f', '#e8d6bd'].forEach((c, i) => { const x = -.375 + i * .25; boite(.2, .03, .3, '#8a93a8', x, .135, 0, p, .01); for (let k = 0; k < 7; k++) boule(.055, c, x + (k % 2 - .5) * .09, .15 + (k % 3) * .012, -.1 + Math.floor(k / 2) * .065, p).scale.y = .035; }); }
  if (a('etages')) { const u = groupe(0, 2.02, .98, f); boite(1.3, .12, .5, '#f1dfba', 0, 0, .1, u, .04); const n = piece(new THREE.CircleGeometry(.44, 24, 0, Math.PI), '#2a1208', 0, .06, .26, u); n.castShadow = false; for (let i = 0; i < 5; i++) { const w = Math.PI * (i + .5) / 5, b = boite(.27, .15, .34, i % 2 ? '#f1dfba' : '#e0c48f', Math.cos(w) * .5, .06 + Math.sin(w) * .5, .14, u, .03); b.rotation.z = w - Math.PI / 2; } for (let i = 0; i < 3; i++) piece(new THREE.ConeGeometry(.07, .26, 8), ['#ff7a1f', '#ffc93a', '#ff5a1f'][i], -.2 + i * .2, .19, .28, u); }
  if (a('cave')) { const p = groupe(-3.3, 0, -1.25, g); p.rotation.y = .12; boite(.86, 2.3, .56, '#7a4a28', 0, 1.2, 0, p, .05); boite(.72, 2.04, .02, '#3a2118', 0, 1.22, .28, p, .005); for (let r = 0; r < 4; r++) { const y = .3 + r * .5; boite(.74, .05, .1, '#c98d4e', 0, y, .32, p, .01); if (r % 2) for (const q of [-.18, .18]) { const m = cylindre(.15, .15, .14, q < 0 ? '#ffd45c' : '#fffaf0', q, y + .18, .3, p, 18); m.rotation.x = Math.PI / 2; } else { const m = cylindre(.2, .2, .14, r ? '#e8a020' : '#ffd45c', -.1, y + .23, .3, p, 20); m.rotation.x = Math.PI / 2; boite(.16, .12, .14, '#dfe6f0', .23, y + .09, .3, p, .03); } } }
  for (const x of materiel) if (x.children.length) fondre(x);
  cuve = null;
  // Le dôme de cuivre : le seul objet qui brille.
  if (a('cuivre')) { const p = groupe(0, 0, 0, f), m = new THREE.MeshPhongMaterial({ color: '#d9763a', specular: '#ffd9a8', shininess: 38 }); piece(new THREE.SphereGeometry(1.455, 36, 20, 0, Math.PI * 2, 0, Math.PI / 2), m, 0, 1.2, -.1, p); cylindre(.28, .33, 1.3, m, 0, 2.8, -.4, p); cylindre(.39, .33, .15, m, 0, 3.45, -.4, p); for (const [y, r] of [[1.3, 1.46], [1.95, 1.27], [2.42, .86]]) tore(r, .035, '#ffd08a', 0, y, -.1, p).rotation.x = Math.PI / 2; for (let i = 0; i < 16; i++) { const w = i * Math.PI / 8; boule(.045, '#ffe3b0', Math.cos(w) * 1.44, 1.52, -.1 + Math.sin(w) * 1.44, p); } materiel.push(p); }
  if (a('chefpetrin')) { const p = groupe(-4.98, 0, -1.15), c = groupe(0, 0, 0, p); p.rotation.y = .35; boite(.7, 1.05, .7, '#e9ecf3', 0, .55, -.15, c, .08); boite(.5, .5, .9, '#e9ecf3', 0, 1.85, .05, c, .1); boite(.4, 1.1, .3, '#e9ecf3', 0, 1.4, -.36, c, .06); boule(.05, '#5dffa0', .14, 1.95, .5, c); boule(.05, '#e8343f', -.14, 1.95, .5, c); fondre(c); const r = groupe(0, 1.1, .25, p); cylindre(.44, .34, .4, '#b9bfce', 0, .14, 0, r, 24); cylindre(.38, .38, .06, '#f7dca4', 0, .3, 0, r, 20); boule(.2, '#fbe6b8', .13, .33, .05, r).scale.y = .1; boule(.15, '#fbe6b8', -.14, .33, -.08, r).scale.y = .08; cylindre(.03, .03, .4, '#8a93a8', .1, .5, 0, r); fondre(r); cuve = r; materiel.push(p); }
  // Ceux qui bougent : le bocal et sa pièce, la radio et ses notes.
  bocal = radio = null;
  if (a('bocal')) { const p = groupe(TX + 1.33, Y, TZ - .3), c = groupe(0, 0, 0, p); for (let i = 0; i < 16; i++) { const m = cylindre(.075, .075, .025, i % 3 ? '#ffc93a' : '#e0a92e', Math.cos(i * 2.4) * .1, .05 + i * .017, Math.sin(i * 2.4) * .1, c, 12); m.rotation.set(Math.sin(i) * .5, 0, Math.cos(i) * .5); } tore(.2, .025, '#8a5a34', 0, .56, 0, c).rotation.x = Math.PI / 2; const e = boite(.26, .16, .02, '#fff6ea', 0, .3, .235, c, .005); e.rotation.z = -.06; boite(.14, .035, .025, '#e8343f', 0, .3, .24, c, .005).rotation.z = -.06; fondre(c); const v = cylindre(.23, .21, .54, new THREE.MeshLambertMaterial({ color: '#cfeefb', transparent: true, opacity: .38, depthWrite: false }), 0, .28, 0, p, 20); v.castShadow = false; const piece1 = cylindre(.1, .1, .03, '#ffc93a', 0, 1.4, 0, p, 16); piece1.visible = false; bocal = { g: p, piece: piece1, t: 9 }; materiel.push(p); }
  if (a('radio')) { const p = groupe(-2.45, 0, -.95), c = groupe(0, 0, 0, p); boite(.85, .62, .5, '#c98d4e', 0, .34, 0, c, .04); for (const y of [.2, .46]) boite(.87, .04, .52, '#8a5a34', 0, y, 0, c, .01); const r = groupe(0, .66, 0, p); boite(1.05, .66, .36, '#27a095', 0, .34, 0, r, .12); boite(.96, .06, .38, '#fff6ea', 0, .6, 0, r, .02); for (const q of [-1, 1]) { cylindre(.2, .2, .05, '#fff6ea', q * .3, .3, .18, r, 20).rotation.x = Math.PI / 2; cylindre(.14, .14, .06, '#2b2640', q * .3, .3, .185, r, 20).rotation.x = Math.PI / 2; } boite(.16, .1, .03, '#ffc93a', 0, .42, .18, r, .01); boule(.04, '#e8343f', 0, .24, .2, r); cylindre(.015, .015, .75, '#c9cdd8', .42, .98, -.08, r, 6).rotation.z = -.35; fondre(c); fondre(r); const notes = [0, 1].map((i) => { const n = groupe(0, 0, 0, p), k = ['#ffc93a', '#f57fae'][i]; boule(.1, k, 0, 0, 0, n).scale.y = .075; boite(.03, .34, .03, k, .08, .17, 0, n, .01); boite(.15, .05, .03, k, .14, .33, 0, n, .01).rotation.z = -.4; fondre(n); n.children[0].castShadow = false; return n; }); radio = { r, notes }; materiel.push(p); }
}

export const reglerFeu = (x) => { feu = x; };
export function animer(dt, s) {
  if (crasse?.visible) crasse.userData.mouches.forEach((m, i) => { const a = s * (2.1 + i * .4) + i * 1.7; m.position.set(Math.cos(a) * (1.3 + Math.sin(a * 3.1) * .12), .3 + Math.sin(a * 2.3) * .12, .1 + Math.sin(a) * 1.05); m.rotation.y = -a; });
  if (robot.visible) { const x = TX + .1 + Math.sin(s * .55) * 1.5, v = Math.cos(s * .55); robot.position.set(x, 0, TZ + 1.8 + Math.sin(s * 1.7) * .16); robot.rotation.y += (Math.max(-1, Math.min(1, v * 3)) * 1.25 - robot.rotation.y) * Math.min(1, dt * 5); }
  if (bocal && bocal.t < 1.1) { const u = bocal.t += dt, vu = u < .5; bocal.piece.visible = vu; bocal.piece.position.y = 1.7 - 5 * u * u; bocal.piece.rotation.x = u * 16; const k = vu ? 0 : Math.sin((u - .5) * 28) * Math.max(0, 1.1 - u) * .3; bocal.g.rotation.z = k; }
  if (cuve) cuve.rotation.y = s * 2.2;
  if (radio) { const b = Math.abs(Math.sin(s * 5)); radio.r.scale.set(1 + b * .03, 1 - b * .05, 1); radio.r.rotation.z = Math.sin(s * 5) * .025; radio.notes.forEach((n, i) => { const u = (s * .42 + i / 2) % 1; n.position.set((i ? .4 : -.35) + Math.sin(u * 6 + i) * .16, 1.55 + u * 1.15, .1); n.rotation.z = Math.sin(u * 8) * .3; n.scale.setScalar(Math.sin(u * Math.PI)); }); }
  flammes.forEach((f, i) => { const k = feu * (1.25 + Math.sin(s * 11 + i * 2) * .3); f.scale.set(.6 + feu * .6, Math.max(.02, k), .6); f.visible = feu > .03; });
  bouche.material.color.setRGB(.03 + feu * .3, .012 + feu * .06, .008);
  fumee.forEach((f, i) => { const u = (s * .3 + i / 5) % 1; f.position.set(Math.sin(u * 5) * .2, 3.6 + u * 2, -.4); f.scale.setScalar((.15 + u * .22) * (.6 + feu)); f.material.opacity = .65 * (1 - u) * Math.min(1, feu * 2); });
  chutes = chutes.filter((g) => { g.position.y = Math.max(0, g.position.y - dt * 6); return g.position.y > 0; });
}
