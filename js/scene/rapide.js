// La scène de la partie rapide, vue depuis la roulotte : les clients au comptoir, trois fours, la table et les bacs.
import * as M from './base.js';
import { construireDecor } from './decor.js';
import { poserLieu } from './lieux.js';
import { pizzaiolo, client as creerClient } from './persos.js';
import { pizzaVive } from './ateliers.js';
import { BACS, PILE } from '../regles/rapide.js';
import { RECETTES } from '../regles/recettes.js';
const { THREE, groupe, cylindre, boite, boule, tore, piece, fondre, detruire } = M;
export const X = [-1.95, 0, 1.95], XC = [-2.62, 0, 2.62]; // les trois fours, et les trois clients, plus loin donc plus écartés
export const DEVANT = 1.42, SOLE = .62, TABLE = .5;
const PIZZA = [0, TABLE + .02, 3.42], ECH = .98, CLIENT_Y = .52, CLIENT_Z = -1.6, CLIENT_E = 1.22;
const lisse = (u) => u * u * (3 - 2 * u), alea = (a, b) => a + Math.random() * (b - a), borne = (x) => Math.max(0, Math.min(1, x));
export const posBac = (i) => [(i % 5 - 2) * .82, TABLE, i < 5 ? 6 : 5.1];

let animerDecor, chef, flammes, anneaux, bacs, pizza, fours = [null, null, null], clients = new Map(), pigeon, particules, ip = 0, anims = [], braise = [0, 0, 0], secousse = 0;
// Une animation : f reçoit l'avancement de 0 à 1.
export const animer = (duree, f, fin, retard = 0) => { anims.push({ t: -retard, duree, f, fin }); };

function construire() {
  // Le comptoir et ses trois fours en brique, dos aux clients.
  const g = groupe(); boite(7.4, 1.5, 1.9, '#b9553a', 0, .75, -.1, g, .08);
  for (let r = 0; r < 4; r++) for (let i = 0; i < 12; i++) boite(.54, .28, .05, ['#c8644a', '#b04c33', '#d0705a'][(i * 7 + r * 5) % 3], -3.42 + i * .62 + (r % 2) * .2, .3 + r * .36, .86, g, .02);
  boite(8.2, .2, 1.25, '#c98d4e', 0, 1.62, -.55, g, .08); boite(8.24, .06, 1.3, '#8a5a34', 0, 1.5, -.55, g, .02);
  for (const x of X) {
    const m = piece(new THREE.CircleGeometry(.78, 32, 0, Math.PI), '#2a1208', x, SOLE, .9, g); m.castShadow = false;
    for (let i = 0; i < 9; i++) { const a = Math.PI * (i + .5) / 9; boite(.3, .24, .22, i % 2 ? '#f1dfba' : '#e0c48f', x + Math.cos(a) * .88, SOLE + Math.sin(a) * .86, .93, g, .04).rotation.z = a - Math.PI / 2; }
    boite(1.86, .12, 1.3, '#8a93a8', x, SOLE - .07, 1.45, g, .05); boite(1.7, .5, 1.1, '#6d778c', x, .3, 1.4, g, .05);
  }
  // La table de travail, farinée.
  boite(7.6, .3, 7, '#d59a58', 0, TABLE - .15, 5.65, g, .08); for (let i = 1; i < 9; i++) boite(7.56, .012, .035, '#b0763c', 0, TABLE + .002, 2.2 + i * .7, g, .004);
  for (const [x, z, r] of [[-1.62, 3, .3], [1.66, 3.75, .36], [-1.5, 4, .16], [1.5, 2.75, .13]]) cylindre(r, r, .012, '#f3e4c4', x, TABLE + .004, z, g, 20);
  cylindre(1.13, 1.13, .02, '#e9cfa0', PIZZA[0], TABLE + .004, PIZZA[2], g, 40);
  fondre(g);
  flammes = X.map((x) => [-.4, -.13, .14, .4].map((d, i) => { const m = piece(new THREE.ConeGeometry(.15, .62, 9), new THREE.MeshBasicMaterial({ color: ['#ff7a1f', '#ffc93a', '#ff5a1f', '#ffab1a'][i] }), x + d, SOLE, .93, M.scene); m.geometry.translate(0, .31, 0); m.castShadow = m.receiveShadow = false; return m; }));
  // L'anneau de cuisson se remplit autour de la pizza : blanc, puis vert quand elle est dorée, puis rouge.
  anneaux = X.map((x) => { const f = groupe(x, SOLE + .03, DEVANT); const fait = (geo, c, y) => { const m = piece(geo, new THREE.MeshBasicMaterial({ color: c }), 0, y, 0, f); m.rotation.x = -Math.PI / 2; m.castShadow = m.receiveShadow = false; return m; }; fait(new THREE.RingGeometry(.75, .87, 48), '#4a4460', 0); f.plein = fait(new THREE.RingGeometry(.75, .87, 48, 1, Math.PI / 2, -Math.PI * 2), '#ffffff', .012); f.plein.material.side = THREE.DoubleSide; f.visible = false; return f; });
}
// Un bac en inox rempli du vrai ingrédient.
const TAS = {
  tomate: (g) => { cylindre(.27, .27, .08, '#c22f1f', 0, .2, 0, g, 20); for (const [x, z] of [[-.1, .05], [.1, -.06]]) boule(.13, '#e8442f', x, .23, z, g).scale.y = .07; const l = cylindre(.02, .02, .5, '#c9cdd8', .16, .42, -.1, g, 8); l.rotation.z = -.6; },
  mozza: (g) => { for (let i = 0; i < 7; i++) boule(.12, i % 2 ? '#fffaf0' : '#f3ecdc', Math.cos(i * 1.05) * (i ? .16 : 0), .24 + (i ? 0 : .08), Math.sin(i * 1.05) * (i ? .16 : 0), g); },
  basilic: (g) => { for (let i = 0; i < 12; i++) { const b = boule(.1, i % 2 ? '#3f9a34' : '#57b548', Math.cos(i * 2.4) * .045 * i ** .55 * 1.4, .24 + (i % 3) * .05, Math.sin(i * 2.4) * .045 * i ** .55 * 1.4, g); b.scale.set(.15, .035, .085); b.rotation.set(.4, i * 1.3, .3); } },
  jambon: (g) => { for (let i = 0; i < 8; i++) { const b = boite(.27, .05, .23, i % 2 ? '#f29a9a' : '#f7b3b0', Math.cos(i * 2.2) * .11, .2 + i * .022, Math.sin(i * 2.2) * .1, g, .02); b.rotation.y = i; } },
  // Couchés, le pied vers le joueur : leur silhouette ne se confond pas avec la mozza.
  champignon: (g) => { for (const [x, z, y, a] of [[-.15, -.14, .22, .25], [.15, -.13, .22, -.3], [-.14, .13, .26, -.2], [.15, .14, .26, .3]]) { const c = groupe(x, y, z, g); c.rotation.y = a; boule(.1, '#b98a5c', 0, 0, -.05, c).scale.set(.15, .08, .1); boite(.27, .07, .04, '#8f6540', 0, .01, .025, c, .02); const t = cylindre(.05, .06, .17, '#fbf3e4', 0, .02, .1, c, 10); t.rotation.x = Math.PI / 2; } },
  olive: (g) => { for (let i = 0; i < 12; i++) boule(.085, i % 3 ? '#39402c' : '#4c5638', Math.cos(i * 2.4) * .058 * i ** .6, .24 + (i < 4 ? .06 : 0), Math.sin(i * 2.4) * .058 * i ** .6, g); },
  ananas: (g) => { for (let i = 0; i < 9; i++) { const b = boite(.17, .13, .15, i % 2 ? '#ffd23f' : '#ffc21f', Math.cos(i * 2.4) * .065 * i ** .55, .22 + (i < 3 ? .08 : 0), Math.sin(i * 2.4) * .065 * i ** .55, g, .03); b.rotation.y = i; } },
  chorizo: (g) => { for (let i = 0; i < 8; i++) { const b = cylindre(.13, .13, .05, i % 2 ? '#c0301f' : '#d8452f', Math.cos(i * 2.4) * .06 * i ** .6, .2 + i * .018, Math.sin(i * 2.4) * .06 * i ** .6, g, 16); b.rotation.set(.2, 0, i % 2 ? .2 : -.2); for (const [u, v] of [[-.06, -.04], [.05, -.06], [0, .05], [.07, .04], [-.07, .05]]) boule(.02, '#ffd0b8', u, .025, v, b).scale.set(.021, .01, .021); } },
  poivron: (g) => { for (let i = 0; i < 9; i++) { const t = tore(.11, .035, ['#f0a020', '#5fae2e', '#e8442f'][i % 3], Math.cos(i * 2.4) * .06 * i ** .6, .22 + i * .012, Math.sin(i * 2.4) * .06 * i ** .6, g, 4.2); t.rotation.set(1.3, 0, i); } },
  anchois: (g) => { for (let i = 0; i < 8; i++) { const b = boule(.1, i % 2 ? '#7f93a8' : '#a3b4c5', (i % 2 - .5) * .1, .2 + i * .016, -.17 + (i % 4) * .11, g); b.scale.set(.24, .045, .055); b.rotation.y = i * .2 - .4; } },
};
function construireBacs() {
  bacs = BACS.map(([id], i) => { const [x, y, z] = posBac(i), g = groupe(x, y, z); boite(.76, .2, .76, '#c9cdd8', 0, .1, 0, g, .07); boite(.64, .02, .64, '#8a93a8', 0, .195, 0, g, .01); TAS[id](g); fondre(g); g.visible = false; return { id, g, vu: false }; });
}
// La photo du contenu de chaque bac : c'est elle que montrent les commandes, pour qu'on reconnaisse l'ingrédient au premier coup d'œil.
export const photos = {};
function photographierBacs() { for (const [id] of BACS) { const g = groupe(0, -.24, 0); TAS[id](g); fondre(g); photos[id] = M.photographier(g, .33, 128, .5); detruire(g); } }
function construirePigeon() {
  const g = groupe(0, -9, 0), c = groupe(0, 0, 0, g); boule(.42, '#8d97ab', 0, 0, 0, c).scale.set(.56, .4, .4); boule(.25, '#5f7a8f', .46, .38, 0, c); for (const q of [-1, 1]) { boule(.08, '#fffaf0', .58, .46, q * .15, c); boule(.045, '#17131f', .64, .47, q * .17, c); } cylindre(0, .08, .26, '#ffab1a', .78, .36, 0, c, 8).rotation.z = -Math.PI / 2; boite(.5, .08, .4, '#6d778c', -.62, .08, 0, c, .03); fondre(c);
  const ailes = [-1, 1].map((q) => { const a = groupe(0, .15, q * .3, g); boite(.5, .07, .8, '#6d778c', 0, 0, q * .4, a, .03); return a; }); g.visible = false; return { g, corps: c, ailes, etat: 'loin' };
}
export function ouvrirRapide() {
  animerDecor = construireDecor(); poserLieu('village'); M.cadre([0, 6.7, 9.35], [0, 1.16, 1.2], 62);
  construire(); construireBacs(); photographierBacs(); pigeon = construirePigeon();
  chef = pizzaiolo({}); chef.position.set(0, CLIENT_Y - .1, -1.75); chef.visible = false;
  particules = Array.from({ length: 90 }, () => { const m = piece(new THREE.SphereGeometry(1, 8, 6), new THREE.MeshLambertMaterial({ transparent: true }), 0, -9, 0); m.castShadow = m.receiveShadow = false; m.visible = false; return { m, t: 0 }; });
  neuve(false);
}
// --- Particules : farine, étincelles, fumée, confettis ---
export function jet(n, x, y, z, { c, v = 3, haut = 4, g = 12, r = [.05, .11], vie = .7, grossit = 0 }) {
  for (let i = 0; i < n; i++) { const p = particules[ip = (ip + 1) % particules.length], a = alea(0, 6.3), k = alea(.3, 1) * v; p.m.position.set(x, y, z); p.m.material.color.set(Array.isArray(c) ? c[i % c.length] : c); p.v = [Math.cos(a) * k, alea(.4, 1) * haut, Math.sin(a) * k]; p.g = g; p.r = alea(...r); p.vie = p.t = vie * alea(.7, 1.2); p.grossit = grossit; p.m.visible = true; }
}
const FETE = ['#ffc93a', '#e8343f', '#d9f23c', '#5cc8ff', '#f57fae'];
export const farine = () => jet(12, PIZZA[0], TABLE + .15, PIZZA[2], { c: '#fff6e4', v: 2.4, haut: 1.8, g: 4, vie: .5, grossit: .6 });
export const etoiles = (i, n) => jet(n, XC[i], CLIENT_Y + 3, CLIENT_Z + .3, { c: FETE, v: 3.4, haut: 6, r: [.06, .12], vie: 1 });

// --- La pizza en préparation ---
function neuve(anime = true) {
  const p = pizza = pizzaVive([]); p.position.set(...PIZZA); p.scale.setScalar(ECH); p.mis = new Map(); p.decal = [0, 0]; p.bosse = 0;
  if (anime) { p.entree = true; p.scale.setScalar(.01); animer(.22, (u) => { p.scale.setScalar(ECH * (.3 + .7 * lisse(u)) * (1 + Math.sin(u * Math.PI) * .12)); p.position.y = PIZZA[1] + (1 - u) ** 2 * 1.2; }, () => { p.entree = false; farine(); }, .12); }
}
export function montrerPizza(ingredients) { for (const g of pizza.mis.values()) detruire(g); pizza.mis.clear(); ingredients.forEach((i) => { pizza.mis.set(i, fondre(pizza.poser(i))); }); }
export function garnir(id) {
  const p = pizza, c = fondre(p.poser(id)), ang = c.rotation.y; p.mis.set(id, c); const [bx, , bz] = posBac(BACS.findIndex(([i]) => i === id)), dx = (bx - PIZZA[0]) / ECH, dz = (bz - PIZZA[2]) / ECH; const b = bacs.find((x) => x.id === id).g;
  animer(.12, (u) => { b.scale.set(1 + Math.sin(u * 3.14) * .1, 1 - Math.sin(u * 3.14) * .22, 1 + Math.sin(u * 3.14) * .1); });
  c.scale.setScalar(.25); animer(.17, (u) => { c.position.set(dx * (1 - u), Math.sin(u * Math.PI) * 1.3 + (1 - u) * .3, dz * (1 - u)); c.scale.setScalar(.25 + .75 * u); c.rotation.y = ang + (1 - u) * 3; }, () => { c.position.set(0, 0, 0); c.scale.setScalar(1); c.rotation.y = ang; p.bosse = 1; });
}
export function degarnir(id, vole = false) {
  const c = pizza.mis.get(id); if (!c) return; pizza.mis.delete(id);
  if (vole) { const m = c.getWorldPosition(new THREE.Vector3()); M.scene.attach(c); animer(.9, (u) => { c.position.set(m.x + u * 5, m.y + .5 + u * 5, m.z - u * 4); c.scale.setScalar(ECH * (1 - u * .4)); }, () => detruire(c)); }
  else animer(.16, (u) => { c.position.y = u * 1.2; c.scale.setScalar(1 - u * .95); }, () => detruire(c));
}
export const suivreDoigt = (dx, dy) => { pizza.decal = [Math.max(-1, Math.min(1, dx)), Math.max(-.2, Math.min(.8, dy))]; };
export const refuser = () => { const p = pizza; animer(.32, (u) => { p.rotation.z = Math.sin(u * 12.6) * .16 * (1 - u); }, () => { p.rotation.z = 0; }); };
// Glisse la pizza dans le four i.
export function auFour(i) {
  const p = pizza, x0 = p.position.x, z0 = p.position.z; for (const g of p.mis.values()) { g.position.set(0, 0, 0); g.scale.setScalar(1); } p.parti = true; fours[i] = p; p.cuit = false;
  animer(.24, (u) => { const k = lisse(u); p.position.set(x0 + (X[i] - x0) * k, PIZZA[1] + (SOLE + .05 - PIZZA[1]) * k + Math.sin(u * Math.PI) * .55, z0 + (DEVANT - z0) * k); p.scale.setScalar(ECH + (.7 - ECH) * k); p.rotation.y = u * 6.28; p.rotation.x = -Math.sin(u * Math.PI) * .35; }, () => { p.position.set(X[i], SOLE + .05, DEVANT); p.rotation.set(0, 0, 0); p.pose = true; braise[i] = 1; jet(7, X[i], SOLE + .3, 1, { c: ['#ffc93a', '#ff7a1f'], v: 1.6, haut: 3, r: [.03, .06], vie: .5 }); });
  neuve();
}
// Remet une pizza déjà au four, quand on reprend une partie.
export function replacer(i, recette) { const p = pizzaVive(RECETTES[recette].ingredients); p.position.set(X[i], SOLE + .05, DEVANT); p.scale.setScalar(.7); p.pose = true; p.mis = new Map(); fours[i] = p; }
// Du four aux mains du client ; sans client, c'est toi qui la manges.
export function servir(i, id, fin) {
  const p = fours[i]; fours[i] = null; anneaux[i].visible = false; const c = clients.get(id), a = p.position.clone(); braise[i] = 1;
  if (!c) return animer(.55, (u) => { p.position.set(a.x * (1 - u), a.y + u * 4.6, a.z + u * 5.6); p.rotation.x = u * 1.1; p.scale.setScalar(.7 + u * .5); }, () => { detruire(p); fin?.(); });
  c.etat = 'attrape'; if (c.objet) c.objet.visible = false; const bx = XC[c.place], by = CLIENT_Y + 3.35, bz = CLIENT_Z + .35;
  animer(.36, (u) => { const k = lisse(u); p.position.set(a.x + (bx - a.x) * k, a.y + (by - a.y) * k + Math.sin(u * Math.PI) * 1.5, a.z + (bz - a.z) * k); p.rotation.y = u * 12.5; p.rotation.x = Math.sin(u * Math.PI) * .7; p.scale.setScalar(.7 + .1 * k); }, () => { p.rotation.set(.75, 0, 0); c.pizza = p; c.etat = 'content'; c.t = 0; fin?.(); });
}
export function cramer(i) { const p = fours[i]; if (!p) return; fours[i] = null; anneaux[i].visible = false; secousse = 1; p.cuire(2); const x = X[i], s = i < 1 ? -1 : 1; jet(16, x, SOLE + .3, DEVANT, { c: ['#2b2640', '#4a4460', '#6d6690'], v: 1.6, haut: 3.4, g: -1, r: [.07, .15], vie: .9, grossit: .8 }); animer(.7, (u) => { p.position.set(x + s * u * 5, SOLE + Math.sin(u * 2.4) * 2.4, DEVANT + u * 1.2); p.rotation.set(u * 7, 0, u * 9); }, () => detruire(p)); }
export const doree = (i) => { const p = fours[i]; if (p) p.bosse = 1; jet(6, X[i], SOLE + .3, DEVANT, { c: '#d9f23c', v: 2, haut: 3.2, r: [.03, .07], vie: .5 }); };
export const secouer = () => { secousse = 1; };

// --- Les clients ---
// Le journal de celui qui n'est pas pressé, le billet de celui qui paie double.
function accessoire(g, sorte) {
  if (sorte === 'journal') { const j = groupe(0, 1.22, .74, g); j.rotation.x = -.3; for (const q of [-1, 1]) { const f = groupe(q * .29, 0, 0, j); f.rotation.y = q * .3; boite(.6, .74, .03, '#f6f1e4', 0, 0, 0, f, .01); boite(.46, .1, .01, '#241a4d', 0, .26, .02, f, .004); boite(.22, .2, .01, '#b9b2cc', -.11, .06, .02, f, .004); for (let i = 0; i < 5; i++) boite(i < 2 ? .18 : .46, .025, .01, '#8a84a0', i < 2 ? .14 : 0, .12 - i * .09, .02, f, .004); } fondre(j); return j; }
  const b = groupe(0, -.72, .05, g.userData.bras[1]); for (let i = 0; i < 3; i++) { const x = boite(.62, .34, .02, i % 2 ? '#8fdc6a' : '#6cc438', (i - 1) * .1, -.06, i * .03, b, .01); x.rotation.z = (i - 1) * .22; } cylindre(.1, .1, .02, '#e6ffd6', 0, -.06, .085, b, 14).rotation.x = Math.PI / 2; b.rotation.z = Math.PI; fondre(b); return b;
}
export function arriver(id, nom, place, tout = false, sorte = null) { const g = creerClient(nom); g.scale.setScalar(CLIENT_E); const cote = place ? 1 : -1, c = { g, place, cote, etat: tout ? 'la' : 'vient', t: 0, humeur: 0, sorte }; if (sorte) c.objet = accessoire(g, sorte); g.position.set(XC[place] + (tout ? 0 : cote * 6), CLIENT_Y, CLIENT_Z); clients.set(id, c); }
export function partir(id) { const c = clients.get(id); if (c) { c.etat = 'fache'; c.t = 0; } }
export const humeur = (id, u) => { const c = clients.get(id); if (c) c.humeur = u; };
export const calmer = () => jet(18, 0, CLIENT_Y + 2.4, CLIENT_Z + .6, { c: ['#fff6ea', '#e9dccb'], v: 5, haut: 2, g: -1, r: [.08, .16], vie: 1, grossit: .8 });
// Où poser la bulle d'un client, à l'écran.
export const tete = (place) => M.ecranBrut(XC[place], CLIENT_Y + 3.1, CLIENT_Z);
export const ecranFour = (i) => M.ecranBrut(X[i], SOLE, DEVANT), ecranPizza = () => M.ecranBrut(...PIZZA);
export function ecranBac(i) { const [x, y, z] = posBac(i), a = M.ecranBrut(x - .4, y + .1, z - .4), b = M.ecranBrut(x + .4, y + .1, z + .42); return [a[0], a[1], b[0] - a[0], b[1] - a[1]]; }
function animerClient(id, c, dt, s) {
  const g = c.g, bras = g.userData.bras, leve = (a, x = 0) => bras.forEach((b, i) => { b.rotation.set(x, 0, i ? a : -a); }); c.t += dt;
  if (c.etat === 'vient') { const d = XC[c.place] - g.position.x, v = Math.sign(d) * Math.min(Math.abs(d), dt * (4 + Math.abs(d) * 2.4)); g.position.x += v; g.position.z = CLIENT_Z - 1.5 * borne(Math.abs(d) - .15); g.position.y = CLIENT_Y + Math.abs(Math.sin(s * 13)) * .14; g.rotation.y = Math.sign(d) * .9 * borne(Math.abs(d)); leve(.4, Math.sin(s * 13) * .6); if (Math.abs(d) < .02) c.etat = 'la'; return; }
  if (c.etat === 'la' || c.etat === 'attrape') { // De plus en plus penché sur le comptoir, les bras qui montent.
    const u = c.etat === 'attrape' ? 0 : borne((c.humeur - .55) / .45); g.position.x += (XC[c.place] - g.position.x) * Math.min(1, dt * 8); g.position.z = CLIENT_Z; g.position.y = CLIENT_Y + Math.abs(Math.sin(s * (2 + u * 3) + c.place)) * (.03 + u * .07); g.rotation.y = Math.sin(s * 1.3 + c.place * 2) * .12; g.rotation.x += (u * .22 - g.rotation.x) * Math.min(1, dt * 5); c.etat === 'attrape' ? leve(2.75, -.15) : leve(.4 + u * 1.5 + Math.sin(s * 4 + c.place) * u * .2, -u * .5); if (c.etat === 'la' && c.sorte === 'journal') bras.forEach((b, i) => b.rotation.set(-1, 0, i ? .12 : -.12)); if (c.etat === 'la' && c.sorte === 'genereux') bras[1].rotation.set(-.35, 0, 2.5 + Math.sin(s * 7) * .28); return; }
  if (c.etat === 'content') { g.rotation.x = 0; const u = c.t; if (u < .5) { g.position.y = CLIENT_Y + Math.abs(Math.sin(u * 12.6)) * .42; leve(2.75, -.15); } else { g.position.x += c.cote * dt * (3 + (u - .5) * 9); g.position.z = CLIENT_Z - 1.5 * borne((u - .5) * 3); g.position.y = CLIENT_Y + Math.abs(Math.sin(s * 14)) * .16; g.rotation.y = c.cote * 1.1; leve(2.75, -.15); } c.pizza.position.set(g.position.x, g.position.y + 3.35, g.position.z + .35); c.pizza.rotation.z = Math.sin(u * 8) * .1; }
  if (c.etat === 'fache') { const u = c.t; g.rotation.x = 0; if (u < .55) { g.rotation.y = Math.sin(u * 22) * .3; leve(2.6 + Math.sin(u * 30) * .2); } else { g.position.x += c.cote * dt * (2.4 + u * 4); g.position.z = CLIENT_Z - 1.5 * borne((u - .55) * 3); g.position.y = CLIENT_Y + Math.abs(Math.sin(s * 11)) * .2; g.rotation.y = c.cote * 1.2; leve(.3, Math.sin(s * 11) * .9); } }
  if (Math.abs(g.position.x) > 8.5) { if (c.pizza) detruire(c.pizza); detruire(g); clients.delete(id); }
}
// --- Le pigeon ---
export function poserPigeon() { pigeon.etat = 'arrive'; pigeon.t = 0; pigeon.g.visible = true; }
export function chasserPigeon() { if (pigeon.etat === 'loin' || pigeon.etat === 'fuit') return; pigeon.etat = 'fuit'; pigeon.t = 0; pigeon.de = pigeon.g.position.clone(); jet(9, ...pigeon.g.position.toArray(), { c: ['#8d97ab', '#c9cfdb'], v: 2.6, haut: 2.4, g: 2, r: [.05, .09], vie: .9 }); }
const DE = [-4.2, 5, 1.4], SUR = [PIZZA[0] - .55, TABLE + .5, PIZZA[2] - .15];
function animerPigeon(dt, s) {
  const { g, corps, ailes } = pigeon; if (pigeon.etat === 'loin') return; pigeon.t += dt; const vole = (a) => ailes.forEach((x, i) => { x.rotation.x = (i ? -1 : 1) * a; });
  if (pigeon.etat === 'arrive') { const u = borne(pigeon.t / .55), k = lisse(u); g.position.set(...DE.map((d, i) => d + (SUR[i] - d) * k)); g.rotation.set(0, -.3, -.5 * (1 - u)); vole(.2 + Math.sin(s * 26) * .8); if (u >= 1) pigeon.etat = 'mange'; }
  else if (pigeon.etat === 'mange') { vole(-.5); corps.rotation.z = -.35 - Math.abs(Math.sin(s * 9)) * .55; g.position.y = SUR[1] + Math.abs(Math.sin(s * 9)) * .06; }
  else { corps.rotation.z = 0; const u = pigeon.t; g.position.set(pigeon.de.x + u * 6, pigeon.de.y + u * 7, pigeon.de.z - u * 5); g.rotation.z = .5; vole(.2 + Math.sin(s * 34) * .9); if (u > 1.1) { pigeon.etat = 'loin'; g.visible = false; } }
}
// Pendant un bonus, la table et les fours sont libres ; tout revient à sa place après.
export function cacherService(oui) { bacs.forEach((b) => { b.g.visible = b.vu && !oui; }); pizza.visible = !oui; fours.forEach((p) => { if (p) p.visible = !oui; }); }
export const pigeonLa = () => pigeon.etat === 'arrive' || pigeon.etat === 'mange';

// --- Accueil et fin : Mr.B tient le comptoir ---
let pose = 'service'; export function poserChef(p) { pose = p; chef.visible = p !== 'service'; }
export function vider() { for (const [, c] of clients) { if (c.pizza) detruire(c.pizza); detruire(c.g); } clients.clear(); fours.forEach((p, i) => { if (p) detruire(p); fours[i] = null; anneaux[i].visible = false; }); if (pizza) detruire(pizza); anims = []; for (const p of particules) { p.t = 0; p.m.visible = false; } pigeon.etat = 'loin'; pigeon.g.visible = false; neuve(false); bacs.forEach((b) => { b.vu = b.g.visible = false; b.g.scale.setScalar(1); }); }
// Montre les bacs voulus ; un nouveau tombe du ciel sur la table.
export function montrerBacs(ids, tombe) { let n = 0; bacs.forEach((b, i) => { if (!ids.includes(b.id) || b.vu) return; b.vu = b.g.visible = true; const y = posBac(i)[1]; b.g.position.y = y; if (!tombe) return; b.g.position.y = 9; animer(.42, (u) => { b.g.position.y = y + (1 - u * u) * 7; }, () => { b.g.position.y = y; jet(10, posBac(i)[0], y + .1, posBac(i)[2], { c: '#fff6e4', v: 2.6, haut: 2, g: 5, vie: .5, grossit: .5 }); tombe(b.id); animer(.2, (u) => { b.g.scale.set(1 + Math.sin(u * 3.14) * .16, 1 - Math.sin(u * 3.14) * .3, 1 + Math.sin(u * 3.14) * .16); }); }, n++ * .2); }); }

const ROUGE = new THREE.Color('#ff4a3d'), VERT = new THREE.Color('#c6f02a'), BLANC = new THREE.Color('#ffffff');
// etat : les fours des règles. prete : la pizza de la table est complète.
export function animerRapide(dt, s, etat, prete) {
  animerDecor(dt, s);
  for (const a of [...anims]) { a.t += dt; if (a.t < 0) continue; const u = Math.min(1, a.t / a.duree); a.f(u); if (u >= 1) { anims.splice(anims.indexOf(a), 1); a.fin?.(); } }
  for (const p of particules) if (p.t > 0) { p.t -= dt; const k = Math.max(0, p.t / p.vie); p.v[1] -= p.g * dt; p.m.position.x += p.v[0] * dt; p.m.position.y += p.v[1] * dt; p.m.position.z += p.v[2] * dt; p.m.scale.setScalar(Math.max(.001, p.r * (p.grossit ? 1 + (1 - k) * 2 * p.grossit : .4 + k * .6))); p.m.material.opacity = Math.min(1, k * 2); if (p.t <= 0) p.m.visible = false; }
  flammes.forEach((l, i) => { braise[i] = Math.max(0, braise[i] - dt * 1.6); l.forEach((m, k) => { m.scale.y = (fours[i] ? 1.05 : .7) + braise[i] * .7 + Math.sin(s * 11 + k * 2 + i) * .2; m.scale.x = 1 + Math.sin(s * 8 + k) * .1; }); });
  fours.forEach((p, i) => {
    const f = etat?.fours[i], r = anneaux[i]; r.visible = !!(p?.pose && f); if (!p || !f) return; const u = f.t / f.or, b = (f.t - f.or) / (f.brule - f.or); p.cuire(u < 1 ? u ** 1.5 * .9 : f.t < f.brule ? 1 : 1 + (f.t - f.brule) * .55);
    const n = u < 1 ? u : Math.max(.02, 1 - b); r.plein.geometry.setDrawRange(0, Math.floor(48 * Math.min(1, n)) * 6); r.scale.setScalar(u >= 1 && f.t - f.or <= PILE ? 1.17 : 1); // plus grand tant que « Pile ! » est possible
    r.plein.material.color.copy(u < 1 ? BLANC : b < .55 ? VERT : ROUGE);
    p.bosse = Math.max(0, (p.bosse ?? 0) - dt * 4); if (p.pose) { p.scale.setScalar(.7 * (1 + Math.sin(p.bosse * Math.PI) * .16)); p.position.y = SOLE + .05 + (u >= 1 ? Math.abs(Math.sin(s * 6)) * .07 : 0); }
    if (f.t >= f.brule - .5 && Math.random() < dt * 14) jet(1, X[i] + alea(-.4, .4), SOLE + .2, DEVANT, { c: f.t > f.brule ? '#3a3350' : '#8a84a0', v: .4, haut: 2, g: -.6, r: [.1, .18], vie: .9, grossit: 1 });
  });
  const p = pizza; p.bosse = Math.max(0, p.bosse - dt * 5.5); const k = Math.sin(p.bosse * Math.PI); p.position.x += (PIZZA[0] + p.decal[0] - p.position.x) * Math.min(1, dt * 22); p.position.z += (PIZZA[2] - p.decal[1] - p.position.z) * Math.min(1, dt * 22);
  if (!p.entree) { p.scale.set(ECH * (1 + k * .07), ECH * (1 - k * .3), ECH * (1 + k * .07)); p.position.y = PIZZA[1] + (prete ? Math.abs(Math.sin(s * 6)) * .16 : 0); }
  for (const [id, c] of [...clients]) animerClient(id, c, dt, s); animerPigeon(dt, s);
  if (chef.visible) { const bras = chef.userData.bras; chef.position.y = CLIENT_Y - .1 + Math.abs(Math.sin(s * (pose === 'fin' ? 2 : 3.4))) * .06; bras.forEach((b, i) => { pose === 'fin' ? b.rotation.set(0, 0, i ? .5 : -.5) : b.rotation.set(-.2, 0, i ? 2.4 + Math.sin(s * 6) * .3 : -.5); }); chef.rotation.x = pose === 'fin' ? .16 : 0; }
  secousse = Math.max(0, secousse - dt * 3.4); M.scene.position.set(Math.sin(s * 71) * .09 * secousse, Math.sin(s * 57) * .07 * secousse, 0);
}
