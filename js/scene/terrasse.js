// La terrasse du soir : on lance les pizzas aux clients, avec Doudou dans les pattes.
import * as M from './base.js';
import { pizzaVolante } from './ateliers.js';
import { client } from './persos.js';
import { creerDoudou } from './doudou.js';
import { son } from '../ui/son.js';
import * as L from '../regles/lancer.js';
import { chemin, faceA, ecarter } from '../regles/ronde.js';
const { THREE, groupe, cylindre, boule, piece, fondre, rond } = M, $ = (q) => document.querySelector(q), alea = (a, b) => a + Math.random() * (b - a), un = (l) => l[Math.floor(Math.random() * l.length)];
const G = groupe(); G.visible = false; let monte = false, chef = null, second = null, toile = null, TOIT = L.TOITS.roulotte, surPoints = () => {}, surFin = () => {}, recettes = [], modeles = [], el = null, ecoute = null;

// --- Décor de la terrasse ---
const anneauM = () => new THREE.MeshBasicMaterial({ color: '#d9f23c', transparent: true });
const NOMS = ['Mamie Paulette', 'Kevin', 'Sandrine', 'Gérard le râleur', 'Fatou', 'Le prof de gym'];
let tables = [], toit, repere, dd;
function monter() {
  monte = true;
  tables = L.TABLES.map((t, i) => {
  const g = groupe(t.x, 0, t.z, G), R = L.R_TABLE; cylindre(.07, .07, 1.1, '#5a3a24', 0, .55, 0, g); cylindre(.36, .4, .08, '#5a3a24', 0, .1, 0, g);
  cylindre(R, R, .1, '#fff6ea', 0, 1.1, 0, g, 36); cylindre(R + .02, R - .04, .26, ['#e8343f', '#2f86e0', '#2f8f3f'][i % 3], 0, .98, 0, g, 36); cylindre(.5, .44, .04, '#ffffff', 0, 1.17, 0, g, 32); fondre(g); rond(g, 1.2);
  const a = piece(new THREE.RingGeometry(.52, .68, 40), anneauM(), 0, 1.2, 0, g); a.rotation.x = -Math.PI / 2; a.castShadow = a.receiveShadow = false;
  const c = client(NOMS[i], G); c.position.set(t.x, 0, t.z - L.RECUL); return { ...t, i, g, a, c, faim: true, dans: 0, joie: 0, colle: null };
});
  toit = client('Dylan', G); toit.visible = false; repere = piece(new THREE.TorusGeometry(.75, .07, 8, 36), new THREE.MeshBasicMaterial({ color: '#ffc93a' }), 0, 0, 0, G); repere.castShadow = false; repere.visible = false;
  for (const o of L.PARASOLS) { const p = groupe(o.x, 0, o.z, G); cylindre(.05, .05, 3.1, '#fff6ea', 0, 1.55, 0, p, 10); cylindre(.24, .28, .14, '#c9c4bb', 0, .15, 0, p); for (let i = 0; i < 8; i++) piece(new THREE.ConeGeometry(L.R_PARASOL, .42, 2, 1, true, i * Math.PI / 4, Math.PI / 4), i % 2 ? '#fff6ea' : '#ffb02e', 0, 2.96, 0, p); fondre(p); rond(p, .5); o.g = p; o.b = 0; }
  dd = creerDoudou(G);
}
const D = { x: 3, z: 6.4, but: [-3, 3.4], etat: 'rode', t: 0, prise: null };
const RONDE = [[-3.4, 3.6], [.1, 3.6], [.1, 6.4], [3.2, 6.3], [-3, 6.8], [-1.3, 2], [1.6, 6.8], [-.2, 4.8], [-3.2, 0], [3.6, 2.6]];

// --- Pizzas : quelques modèles, réutilisés ---
const TAILLE = .44;
function nouvelle() { const g = groupe(0, 0, 0, G), corps = groupe(0, 0, 0, g), m = un(modeles).clone(); corps.add(m); corps.scale.setScalar(TAILLE); m.castShadow = true; g.userData.corps = corps; return g; }
let main = null, volantes = [], posees = [], attenteMain = 0;
const armer = () => { main = nouvelle(); main.position.set(...L.DEPART); main.userData.corps.rotation.x = .35; main.userData.nait = 0; };
// Pointillés du mode lance-pierre
const points = Array.from({ length: 11 }, (_, i) => { const m = boule(.13 - i * .006, new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: .95 - i * .07 }), 0, 0, 0, G); m.castShadow = false; m.visible = false; return m; });
// Miettes et éclats
const eclats = Array.from({ length: 60 }, () => { const m = boule(.08, '#ffc93a', 0, -5, 0, G); m.visible = m.castShadow = false; return { m, v: [0, 0, 0], t: 0 }; }); let ie = 0;
function gerbe(x, y, z, couleurs, n, f = 3) { for (let k = 0; k < n; k++) { const e = eclats[ie = (ie + 1) % eclats.length], a = alea(0, 6.28); e.m.position.set(x, y, z); e.m.visible = true; e.m.material = M.mat(un(couleurs)); e.v = [Math.cos(a) * alea(.4, 1) * f, alea(.7, 1.5) * f, Math.sin(a) * alea(.4, 1) * f]; e.t = .9; } }

// --- Partie ---
let phase = 'ferme', reste = 0, points$ = 0, serie = 0, S, geste = null, ralenti = 0, toitDans = 0, toitReste = 0, secousse = 0, mode = 'doigt', bras = 0;
const SUPER = ['Pile dans l’assiette !', 'Chirurgical !', 'Quel service !'], NEZ = ['En pleine figure !', 'Il a de la mozza dans l’œil !', 'Livraison express !'], SOL = ['Aïe, par terre…', 'Une de perdue !', 'Doudou dit merci !'];
function bulle(texte, x, y, z, genre = '') { const p = M.ecran(x, y, z) ?? [M.dimensions.l / 2, M.dimensions.h * .4], b = document.createElement('div'); b.className = 'envol ' + genre; b.textContent = texte; b.style.left = Math.max(85, Math.min(M.dimensions.l - 85, p[0])) + 'px'; b.style.top = Math.max(130, p[1]) + 'px'; el.querySelector('.envols').append(b); setTimeout(() => b.remove(), 1250); }
function afficher() { surPoints(points$); const m = L.multiplicateur(serie); const e = el.querySelector('.serie'); e.textContent = `×${m}`; e.hidden = m < 2; e.dataset.m = m; }
// o : { toile, chef, second, vehicule, geste, recettes, surPoints, surFin }
export function ouvrirTerrasse(o) {
  if (!monte) monter(); ({ toile, chef, second, surPoints, surFin, recettes } = o); mode = o.geste; TOIT = L.TOITS[o.vehicule];
  modeles.forEach((m) => m.geometry.dispose()); modeles = recettes.map((r) => pizzaVolante(r, new THREE.Group()).children[0]);
  el = document.createElement('div'); el.id = 'terrasse'; el.innerHTML = '<div class="envols" aria-live="polite"></div><b class="serie" hidden></b><div class="conseil"></div>'; $('#jeu').after(el);
  G.visible = true; toit.position.set(TOIT.x, TOIT.y, TOIT.z); toit.visible = false; repere.position.set(TOIT.x, TOIT.y + 2.9, TOIT.z + .2); repere.visible = false;
  tables.forEach((t) => { t.faim = true; t.dans = t.joie = 0; }); Object.assign(D, { x: 3, z: 6.4, but: un(RONDE), etat: 'rode', prise: null, t: 0, cle: '' }); eclats.forEach((e) => { e.t = 0; e.m.visible = false; });
  chef.position.set(-1.6, 0, 9.7); chef.rotation.set(0, Math.PI - .25, 0); if (second) { second.visible = true; second.position.set(1.75, 0, 9.9); second.rotation.set(0, Math.PI + .3, 0); Object.values(second.userData.outils ?? {}).forEach((x) => { x.visible = false; }); }
  ecoute = new AbortController(); const q = { signal: ecoute.signal }; toile.addEventListener('pointerdown', saisir, q); toile.addEventListener('pointermove', bouger, q); for (const n of ['pointerup', 'pointercancel']) addEventListener(n, lacher, q); addEventListener('blur', annuler, q);
  phase = 'attente'; points$ = serie = 0; ralenti = secousse = bras = 0; afficher();
}
export function lancerTerrasse(g = mode) {
  mode = g; reste = L.DUREE; S = { lances: 0, servis: 0, pile: 0, loin: 0, serie: 0, nez: 0, doudou: 0, ricochets: 0 }; toitDans = alea(9, 13); toitReste = 0; armer(); phase = 'jeu';
  el.querySelector('.conseil').textContent = mode === 'doigt' ? 'Glisse la pizza d’un coup sec' : 'Tire la pizza vers le bas, vise, lâche'; afficher(); son.client();
}
export function fermerTerrasse() {
  if (phase === 'ferme') return; phase = 'ferme'; ecoute.abort(); annuler(); tables.forEach((t) => { t.colle?.g.removeFromParent(); t.colle = null; }); D.prise?.g.removeFromParent(); D.prise = null; [...volantes, ...posees].forEach((v) => v.g.removeFromParent()); volantes = []; posees = []; main?.removeFromParent(); main = null;
  G.visible = false; el.remove(); el = null; $('#jeu').style.transform = ''; $('#horloge').classList.remove('court'); for (const o of [chef, second]) if (o) { o.position.y = 0; o.rotation.set(0, 0, 0); o.userData.bras.forEach((b, i) => b.rotation.set(0, 0, i ? .35 : -.35)); }
}
function finir() { phase = 'fin'; annuler(); el.querySelector('.serie').hidden = true; el.querySelector('.conseil').textContent = ''; surFin(points$, S); }

// --- Gestes ---
const cibles = () => [...tables.filter((t) => t.faim), ...(toitReste > 0 ? [TOIT] : [])];
// Le lancer part là où pointe le doigt : même direction à l'écran, profondeur selon la force.
function viser(dx, dy, u) {
  const z = L.profondeur(u), y = L.hauteur(z), a = M.ecranBrut(0, y, z), b = M.ecranBrut(1, y, z), o = M.ecranBrut(...L.DEPART), pente = dx / Math.max(1, -dy);
  const x = (o[0] + pente * Math.max(0, o[1] - a[1]) - a[0]) / (b[0] - a[0]); return [Math.max(-5, Math.min(5, x)), z];
}
function envoyer(dx, dy, u) {
  const [x, z] = viser(dx, dy, u), [ax, az] = L.aider(x, z, cibles(), mode === 'doigt' ? .65 : .35), p = L.lancer(ax, az); volantes.push({ g: main, p, roule: alea(-.3, .3), trace: 0 }); main = null; attenteMain = .32; S.lances++; bras = .35; son.lance(); el.querySelector('.conseil').textContent = '';
}
const annuler = () => { geste = null; points.forEach((p) => { p.visible = false; }); };
const saisir = (e) => { if (phase !== 'jeu' || !main || geste) return; geste = { id: e.pointerId, x: e.clientX, y: e.clientY, suite: [[e.clientX, e.clientY, e.timeStamp]] }; try { toile.setPointerCapture(e.pointerId); } catch { /* pointeur déjà levé */ } };
const bouger = (e) => { if (!geste || e.pointerId !== geste.id) return; for (const q of e.getCoalescedEvents?.() ?? [e]) geste.suite.push([q.clientX, q.clientY, q.timeStamp]); if (geste.suite.length > 60) geste.suite.splice(0, 20); };
const lacher = (e) => {
  if (!geste || e.pointerId !== geste.id) return; const g = geste, h = M.dimensions.h; geste = null; points.forEach((p) => { p.visible = false; }); if (!main || phase !== 'jeu' || e.type === 'pointercancel') return;
  g.suite.push([e.clientX, e.clientY, e.timeStamp]);
  if (mode === 'fronde') { const dx = g.x - e.clientX, dy = g.y - e.clientY, l = Math.hypot(dx, dy) / h; if (dy < 0 && l > .03) envoyer(dx, dy, Math.min(1, (l - .03) / .22)); return; }
  // Vitesse sur les 100 dernières millisecondes de mouvement.
  const f = g.suite.at(-1), d = g.suite.find((q) => f[2] - q[2] <= 110) ?? g.suite[0], dt = Math.max(16, f[2] - d[2]) / 1000, dx = f[0] - d[0], dy = f[1] - d[1], v = Math.hypot(dx, dy) / h / dt; if (dy < -8 && v > .45) envoyer(dx, dy, L.forceDoigt(v));
};
function apercu() { // premier tronçon de la trajectoire
  const f = geste.suite.at(-1), dx = geste.x - f[0], dy = geste.y - f[1], l = Math.hypot(dx, dy) / M.dimensions.h, vu = dy < 0 && l > .03; if (!vu) { points.forEach((p) => { p.visible = false; }); return; }
  const [x, z] = viser(dx, dy, Math.min(1, (l - .03) / .22)), p = L.lancer(x, z); points.forEach((m, i) => { const t = (i + 1) * .062; m.visible = true; m.position.set(p.x + p.vx * t, p.y + p.vy * t - L.G * t * t / 2, p.z + p.vz * t); });
}

// --- Ce qui arrive à la pizza ---
function toucher(v, e) {
  const { p, g } = v; g.userData.corps.rotation.set(0, g.userData.corps.rotation.y, 0);
  if (e.quoi === 'parasol') { const o = L.PARASOLS.reduce((a, b) => Math.hypot(b.x - p.x, b.z - p.z) < Math.hypot(a.x - p.x, a.z - p.z) ? b : a); o.b = 1; son.boing(); bulle('Boing !', p.x, p.y + .4, p.z); return false; }
  if (e.quoi === 'bord') { son.pose(); gerbe(p.x, 1.25, p.z, ['#fff3d0', '#d23a28'], 5, 1.6); return false; }
  const t = tables[e.table], dist = Math.hypot(p.x - L.DEPART[0], p.z - L.DEPART[2]);
  if (e.quoi === 'toit' || (e.quoi === 'table' && t.faim)) {
    const eu = L.gain(e, serie, p.rebonds), pile = e.quoi === 'table' && e.r < .25; points$ += eu; serie++; S.servis++; S.serie = Math.max(S.serie, serie); S.loin = Math.max(S.loin, dist); if (pile) S.pile++; if (p.rebonds) S.ricochets++;
    son.monte(serie); son.caisse(); navigator.vibrate?.(pile ? 35 : 15);
    if (e.quoi === 'toit') { ralenti = .7; secousse = .3; toitReste = Math.min(toitReste, 1.4); toit.userData.joie = 1.4; g.position.set(TOIT.x, TOIT.y + .9, TOIT.z + .75); posees.push({ g, t: 1.4 }); bulle(`Livraison sur le toit ! +${eu}`, TOIT.x, TOIT.y + 1.6, TOIT.z, 'or'); gerbe(TOIT.x, TOIT.y + 1.4, TOIT.z, ['#ffc93a', '#e8343f', '#5fae2e', '#2f86e0'], 26, 4); son.super(); }
    else { t.faim = false; t.dans = alea(3.4, 5); t.joie = 1.2; g.position.set(t.x + (p.x - t.x) * .5, 1.21, t.z + (p.z - t.z) * .5); posees.push({ g, t: 2.6, mange: true }); if (p.rebonds) { ralenti = .45; bulle(`Ricochet ! +${eu}`, t.x, 2.6, t.z, 'or'); } else bulle(`${pile ? un(SUPER) + ' ' : ''}+${eu}`, t.x, 2.6, t.z, pile ? 'or' : ''); gerbe(t.x, 1.4, t.z, pile || p.rebonds ? ['#ffc93a', '#d9f23c', '#ffffff'] : ['#ffffff', '#ffd9a0'], pile ? 18 : 7, 2.6); }
  } else if (e.quoi === 'table') { g.position.set(p.x, 1.21, p.z); posees.push({ g, t: 1.4 }); bulle('Déjà servi !', t.x, 2.6, t.z); son.pose(); }
  else if (e.quoi === 'figure' || e.quoi === 'chapeau') {
    S.nez++; serie = 0; secousse = .22; son.plaf(); navigator.vibrate?.([30, 30, 30]); t.c.attach(g); const c = g.userData.corps;
    if (e.quoi === 'chapeau') { g.position.set(0, 2.32, 0); c.rotation.set(.12, 0, .1); bulle('Joli chapeau !', t.x, 3.7, t.z, 'rouge'); } else { g.position.set(0, 1.85, .42); c.rotation.set(Math.PI / 2, 0, 0); bulle(un(NEZ), t.x, 3.5, t.z, 'rouge'); }
    t.colle = { g, t: 1.9, chapeau: e.quoi === 'chapeau' }; gerbe(t.x, 1.9, t.z - .6, ['#d23a28', '#fff3d0'], 14, 2.4);
  } else {
    serie = 0; son.plaf(); if (e.quoi === 'facade') { g.position.set(p.x, Math.max(1, p.y), -1.5); g.userData.corps.rotation.x = Math.PI / 2; bulle('Dans le décor !', p.x, 3.2, -1.5, 'rouge'); posees.push({ g, t: 2.2, glisse: true }); }
    else { g.position.set(p.x, .12, p.z); posees.push({ g, t: 7, sol: true }); bulle(un(SOL), p.x, .9, p.z, 'rouge'); } gerbe(p.x, Math.max(.3, g.position.y), g.position.z, ['#d23a28', '#fff3d0', '#e0a04a'], 12, 2.2);
  }
  afficher(); return true;
}
function doudou(dt, s) {
  D.t -= dt; let allure = 0, mange = false, saut = 0; const tourner = (a, k) => { const r = dd.racine.rotation, e = Math.atan2(Math.sin(a - r.y), Math.cos(a - r.y)), n = r.y + e * Math.min(1, dt * k); r.y = n; [D.x, D.z] = ecarter(D.x, D.z, n); return Math.cos(e); };
  // Suit un chemin qui contourne les obstacles, en ralentissant dans les virages serrés.
  const aller = (x, z, v) => { const cle = `${x.toFixed(1)},${z.toFixed(1)}`; if (D.cle !== cle) { D.cle = cle; D.route = chemin(D.x, D.z, x, z); D.bloque = 0; } while (D.route.length && Math.hypot(D.route[0][0] - D.x, D.route[0][1] - D.z) < (D.route.length > 1 ? .12 : .3)) { D.route.shift(); D.bloque = 0; } D.bloque = Math.hypot(D.x - D.ax, D.z - D.az) < dt * .4 ? D.bloque + dt : 0; D.ax = D.x; D.az = D.z; if (D.bloque > .35) { D.route.shift(); D.bloque = 0; } if (!D.route.length) { D.cle = ''; return true; }
    const [cx, cz] = D.route[0], dx = cx - D.x, dz = cz - D.z, d = Math.hypot(dx, dz), c = tourner(Math.atan2(-dx, -dz), 11), k = Math.min(d, v * dt * Math.max(0, c) ** 2) / d; D.x += dx * k; D.z += dz * k; allure = Math.min(1, v / 3.4) * Math.max(.4, c); return false; };
  const manger = (g) => { const y = dd.racine.rotation.y; g.position.lerp(new THREE.Vector3(D.x - Math.sin(y) * .92, .12, D.z - Math.cos(y) * .92), Math.min(1, dt * 7)); };
  const terre = posees.find((q) => q.sol);
  if (D.etat === 'rode') {
    if (terre) { if (aller(terre.g.position.x, terre.g.position.z, 4.6)) { D.etat = 'mange'; D.t = 1.7; D.prise = terre; D.face = faceA(D.x, D.z, terre.g.position.x, terre.g.position.z); S && S.doudou++; } }
    else if (D.t <= 0 && aller(...D.but, 1.9)) { D.but = un(RONDE); D.t = alea(.3, 1.3); }
    // Une pizza passe à portée de gueule : elle saute.
    const v = terre ? null : volantes.find(({ p }) => p.t > .2 && p.y < 2.75 && p.y > .7 && Math.hypot(p.x - D.x, p.z - D.z) < .72);
    if (v) { volantes = volantes.filter((q) => q !== v); dd.gueule.attach(v.g); v.g.position.set(0, -.02, -.12); v.g.userData.corps.rotation.set(.2, 0, 0); D.etat = 'saute'; D.t = .55; D.prise = { g: v.g }; serie = 0; S.doudou++; ralenti = .35; son.boing(); bulle('Attrapée par Doudou !', D.x, 2.8, D.z, 'rouge'); afficher(); }
  } else if (D.etat === 'saute') { saut = Math.sin(Math.max(0, D.t) / .55 * Math.PI) * 1.05; if (D.t <= 0) { D.etat = 'file'; D.but = [D.x > 0 ? 3.2 : -3.2, 6.4]; D.t = 3; } }
  else if (D.etat === 'file') { if (aller(...D.but, 5) ) { D.etat = 'mange'; D.t = 2.4; D.face = faceA(D.x, D.z, D.x, D.z + 1); G.attach(D.prise.g); D.prise.g.position.y = .12; D.prise.g.rotation.set(0, 0, 0); } }
  else { mange = tourner(D.face, 8) > .9; manger(D.prise.g); const c = D.prise.g.userData.corps; c.scale.multiplyScalar(1 - dt * .9); if (D.t <= 0) { D.prise.g.removeFromParent(); posees = posees.filter((q) => q !== D.prise); D.prise = null; D.etat = 'rode'; D.but = un(RONDE); D.t = .5; } }
  dd.racine.position.x = D.x; dd.racine.position.z = D.z; dd.bouger(s, { allure, mange, saut });
}
export function avancerTerrasse(dtReel, s) {
  ralenti = Math.max(0, ralenti - dtReel); const dt = dtReel * (ralenti ? .4 : 1);
  if (phase === 'jeu') {
    reste -= dtReel; $('#horloge i').style.width = `${Math.max(0, reste / L.DUREE * 100)}%`; $('#horloge').classList.toggle('court', reste < 10);
    if (!main && (attenteMain -= dt) <= 0 && reste > 0) armer();
    if (toitReste > 0) { toitReste -= dt; if (toitReste <= 0) { toit.visible = repere.visible = false; toitDans = alea(8, 12); } } else if ((toitDans -= dt) <= 0) { toitReste = 8; toit.visible = repere.visible = true; bulle('Un client sur le toit !', TOIT.x, TOIT.y + 1.6, TOIT.z, 'or'); son.sonnerie(); }
    if (reste <= 0 && !volantes.length) { main?.removeFromParent(); main = null; finir(); }
  }
  if (main) {
    main.userData.nait = Math.min(1, main.userData.nait + dt * 6); main.userData.corps.scale.setScalar(TAILLE * main.userData.nait); main.userData.corps.rotation.y += dt * (geste ? 9 : 1.2); let [x, y, z] = L.DEPART; y += Math.sin(s * 3) * .04;
    if (geste) { const f = geste.suite.at(-1), h = M.dimensions.h; x += Math.max(-.9, Math.min(.9, (f[0] - geste.x) / h * 5)); y += Math.max(-.55, Math.min(.8, (geste.y - f[1]) / h * 4)); if (mode === 'fronde') apercu(); }
    main.position.lerp(new THREE.Vector3(x, y, z), Math.min(1, dt * 25));
  }
  for (const v of [...volantes]) {
    const n = Math.max(1, Math.ceil(dt / .008)); let fini = false; for (let i = 0; i < n && !fini; i++) { const e = L.avancer(v.p, dt / n, { clients: tables.filter((t) => !t.colle).map((t) => t.i), toit: toitReste > 0 ? TOIT : null }); if (e) fini = toucher(v, e); }
    if (fini) { volantes = volantes.filter((q) => q !== v); continue; }
    v.g.position.set(v.p.x, v.p.y, v.p.z); const c = v.g.userData.corps; c.rotation.y += dt * 17; v.g.rotation.set(.28 - v.p.t * .25, 0, v.roule);
  }
  for (const q of [...posees]) { q.t -= dt; if (q === D.prise) continue; if (q.mange) q.g.userData.corps.scale.setScalar(TAILLE * Math.max(.02, Math.min(1, q.t / 1.6))); if (q.glisse) q.g.position.y = Math.max(.9, q.g.position.y - dt * .7); q.g.rotation.set(0, 0, 0); if (q.t <= 0) { q.g.removeFromParent(); posees = posees.filter((x) => x !== q); } }
  for (const t of tables) {
    if (!t.faim && (t.dans -= dt) <= 0) { t.faim = true; if (phase === 'jeu') son.client(); } t.joie = Math.max(0, t.joie - dt);
    if (t.colle && (t.colle.t -= dt) <= 0) { const { g } = t.colle; t.colle = null; g.removeFromParent(); }
    t.a.visible = t.faim && phase === 'jeu'; t.a.scale.setScalar(1.06 + Math.sin(s * 6 + t.i) * .1); t.a.material.opacity = .85;
    const { bras: [a, b] } = t.c.userData, joie = t.joie > 0, signe = t.faim && !t.colle; t.c.position.y = joie ? Math.abs(Math.sin(s * 11)) * .32 : 0; t.c.rotation.z = t.colle ? Math.sin(s * 24) * .07 : 0;
    b.rotation.z = joie ? 2.7 : t.colle ? 1.9 : signe ? 2.5 + Math.sin(s * 9 + t.i) * .35 : .35; a.rotation.z = joie ? -2.7 : t.colle ? -1.9 : -.35;
  }
  if (toit.visible) { const [a, b] = toit.userData.bras; toit.position.y = TOIT.y + Math.abs(Math.sin(s * 6)) * .25; b.rotation.z = 2.6 + Math.sin(s * 12) * .3; a.rotation.z = -b.rotation.z; repere.rotation.y = s * 2.5; repere.position.y = TOIT.y + 2.9 + Math.sin(s * 5) * .1; }
  for (const o of L.PARASOLS) { o.b = Math.max(0, o.b - dt * 2.2); o.g.rotation.z = Math.sin(o.b * 22) * o.b * .13; }
  bras = Math.max(0, bras - dt); { const [, d] = chef.userData.bras; d.rotation.x = bras ? -2.4 * Math.sin(bras / .35 * Math.PI) : -.9; } chef.position.y = bras ? Math.sin(bras / .35 * Math.PI) * .1 : 0;
  if (second) { const fete = serie >= 2; second.position.y = Math.abs(Math.sin(s * 8)) * (fete ? .16 : .04); second.userData.bras.forEach((b, i) => { b.rotation.set(0, 0, (i ? 1 : -1) * (fete ? 2.5 + Math.sin(s * 12) * .25 : .35)); }); }
  for (const e of eclats) if (e.t > 0) { e.t -= dt; e.v[1] -= 9 * dt; e.m.position.x += e.v[0] * dt; e.m.position.y += e.v[1] * dt; e.m.position.z += e.v[2] * dt; e.m.scale.setScalar(Math.max(.001, .09 * Math.min(1, e.t * 2))); if (e.t <= 0) e.m.visible = false; }
  doudou(dt, s); secousse = Math.max(0, secousse - dtReel); $('#jeu').style.transform = secousse ? `translate(${Math.sin(s * 90) * secousse * 16}px,${Math.cos(s * 77) * secousse * 12}px)` : '';
}
// Prises pour les essais automatiques.
export const coulisses = { D, tables: () => tables, pret: () => !!main, envoyer, etat: () => ({ phase, reste, points$, serie, S }), toitMaintenant: () => { toitDans = 0; } };
