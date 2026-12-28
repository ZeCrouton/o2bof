// Ce qu'on voit des surprises de la partie rapide : Doudou et le touriste au comptoir, le coup de vent, et les trois bonus.
import * as M from './base.js';
import { jet, animer, X, SOLE, DEVANT, TABLE } from './rapide.js';
import { pizzaVive, pizzaVolante } from './ateliers.js';
import { client } from './persos.js';
import { creerDoudou } from './doudou.js';
import { CARTE } from '../regles/rapide.js';
import { RECETTES } from '../regles/recettes.js';
import { cadence, coupe, juger } from '../regles/surprises.js';
const { THREE, groupe, cylindre, boite, boule, tore, piece, fondre, detruire } = M;
const alea = (a, b) => a + Math.random() * (b - a), un = (l) => l[Math.floor(Math.random() * l.length)], borne = (x, m) => Math.max(-m, Math.min(m, x));
const plat = (geo, c, y, p, o = 1) => { const m = piece(geo, new THREE.MeshBasicMaterial({ color: c, transparent: o < 1, opacity: o, depthWrite: o >= 1 }), 0, y, 0, p); m.rotation.x = -Math.PI / 2; m.castShadow = m.receiveShadow = false; return m; };

// --- Doudou, dressée derrière le comptoir ---
let dd, touriste, hauteDD = 0, hauteT = 0, butDD = 0, butT = 0, eclair = 0;
const XD = -1.31, XT = 1.31;
function monterDoudou() {
  const g = groupe(XD, -9, -1.62), dresse = groupe(0, 0, 0, g); g.rotation.y = Math.PI; dresse.rotation.x = .95; const d = creerDoudou(dresse); d.racine.scale.setScalar(1.08);
  for (const q of [-1, 1]) boule(.13, '#fffaf2', q * .3, .98, -.62, g).scale.set(.13, .09, .17); dd = { g, d };
}
function monterTouriste() {
  const g = client('Dylan'); g.position.set(XT, -9, -1.95); g.scale.setScalar(1.05); cylindre(.52, .54, .05, '#f3dfa8', 0, 2.2, -.03, g); cylindre(.29, .35, .26, '#f3dfa8', 0, 2.33, -.04, g); cylindre(.355, .36, .07, '#e8343f', 0, 2.25, -.04, g);
  const a = groupe(0, 1.86, .56, g); boite(.52, .34, .2, '#241a4d', 0, 0, 0, a, .05); boite(.18, .09, .14, '#4a4460', 0, .2, 0, a, .03); const o = cylindre(.13, .15, .16, '#8a93a8', 0, 0, .16, a, 18), v = cylindre(.09, .09, .02, '#8fdcf5', 0, 0, .245, a, 18); o.rotation.x = v.rotation.x = Math.PI / 2;
  const f = piece(new THREE.SphereGeometry(1, 14, 10), new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: .9 }), 0, .22, .15, a); f.castShadow = f.receiveShadow = false; f.scale.setScalar(.001); touriste = { g, f };
}
export function montrerDoudou(oui) { if (oui && !dd) monterDoudou(); butDD = oui ? 1 : 0; }
export function montrerTouriste(oui) { if (oui && !touriste) monterTouriste(); butT = oui ? 1 : 0; }
export const doudouLa = () => butDD === 1 && hauteDD > .4;
export const ecranDoudou = () => M.ecranBrut(XD, 2.55, -1.1), ecranTouriste = () => M.ecranBrut(XT, 3.3, -1.9);
export function nourrir() {
  const j = groupe(0, TABLE + .3, 5.6, volants); boite(.34, .06, .3, '#f29a9a', 0, 0, 0, j, .02); const a = j.position.clone();
  animer(.32, (u) => { j.position.set(a.x + (XD - a.x) * u, a.y + (2.35 - a.y) * u + Math.sin(u * Math.PI) * 1.6, a.z + (-.8 - a.z) * u); j.rotation.set(u * 9, u * 5, 0); }, () => { detruire(j); jet(12, XD, 2.8, -.8, { c: ['#ff7f96', '#ffc93a', '#ffffff'], v: 2, haut: 4, r: [.05, .1], vie: .8 }); });
  animer(.01, () => {}, () => { butDD = 0; }, 1.1);
}
// Ce qui vole hors d'un bonus : effacé d'un coup si la partie s'arrête en route.
const volants = groupe();
export const flash = () => { eclair = 1; };

// --- Le coup de vent : farine et serviettes traversent la cuisine ---
export function vent() {
  for (let i = 0; i < 10; i++) {
    const m = piece(new THREE.PlaneGeometry(.62, .62), new THREE.MeshLambertMaterial({ color: i % 3 ? '#fffaf2' : '#ff8a8a', side: THREE.DoubleSide }), 0, -9, 0, volants), y = alea(.9, 3.6), z = alea(1.6, 5.4), f = alea(4, 8), k = alea(.3, .8); m.receiveShadow = false;
    animer(alea(1.3, 2), (u) => { m.position.set(-5.5 + u * 11, y + Math.sin(u * f) * k, z); m.rotation.set(u * f * 1.4, u * 5, u * f); }, () => { m.geometry.dispose(); m.material.dispose(); m.removeFromParent(); }, i * .13);
  }
  for (let i = 0; i < 6; i++) animer(.01, () => {}, () => jet(5, -3.4 + i * .9, TABLE + .2, alea(2.6, 4.6), { c: '#fff6e4', v: 3.2, haut: 1.6, g: 1, r: [.06, .13], vie: 1, grossit: .9 }), i * .16);
}

// --- Les bonus ---
let G = null, etat = null, modeles = [], moities = [];
const LIGNE = 4.3;
// Jusqu'où aller à gauche et à droite sans sortir de l'écran, à la hauteur de la table.
const large = (z = LIGNE) => { const u = M.ecranBrut(1, TABLE, z)[0] - M.ecranBrut(0, TABLE, z)[0]; return Math.min(3.2, M.dimensions.l / 2 / u); };
const STYLES = [['#fff3d0', '#3f9a34'], ['#fff3d0', '#8f1d17'], ['#fff3d0', '#e8d6bd'], ['#ffd23f', '#f29a9a']];
// Une moitié de pizza, coupée le long de x ; la pizza entière est faite de deux.
function moitie([c1, c2]) {
  const g = groupe(0, -9, 0); piece(new THREE.CylinderGeometry(1, 1.02, .1, 24, 1, false, -Math.PI / 2, Math.PI), '#e0a04a', 0, .05, 0, g); piece(new THREE.CylinderGeometry(.84, .84, .05, 24, 1, false, -Math.PI / 2, Math.PI), '#d23a28', 0, .11, 0, g);
  piece(new THREE.TorusGeometry(.93, .085, 10, 20, Math.PI).rotateX(Math.PI / 2), '#e0a04a', 0, .11, 0, g); boite(1.98, .12, .012, '#f7dca4', 0, .06, .004, g, .004);
  [[-.55, .25], [-.2, .24], [.2, .26], [.56, .22], [-.36, .55], [.02, .6], [.4, .52]].forEach(([x, z], i) => { i % 2 ? cylindre(.1, .1, .05, c2, x, .155, z, g, 12) : cylindre(.16, .16, .04, c1, x, .15, z, g, 12); });
  fondre(g); g.removeFromParent(); return g;
}
export function preparerBonus(sorte) {
  finirBonus(); G = groupe(); etat = { sorte, attente: .2, l: [], sens: 1 };
  if (sorte === 'mozza') { const p = pizzaVive(['tomate'], G); p.position.set(0, TABLE + .02, LIGNE); Object.assign(etat, { p, x: 0, but: 0, dernier: 0, n: 0, bosse: 0 }); }
  if (sorte === 'fournee') {
    if (!modeles.length) modeles = CARTE.map((r) => { const g = pizzaVolante(RECETTES[r].ingredients, new THREE.Group()); g.removeFromParent(); return g; });
    etat.fours = X.map((x, i) => { const r = plat(new THREE.RingGeometry(.76, .9, 40), '#c6f02a', SOLE + .04, G); r.position.x = x; r.position.z = DEVANT; r.visible = false; return { p: null, r, attente: .15 + i * .22, t: 0, pile: 0 }; });
  }
  if (sorte === 'decoupe') { if (!moities.length) moities = STYLES.map(moitie); etat.lames = Array.from({ length: 18 }, () => { const m = piece(new THREE.BoxGeometry(1, .02, 1), new THREE.MeshBasicMaterial({ color: '#ffffff' }), 0, TABLE + .4, 0, G); m.castShadow = m.receiveShadow = false; m.visible = false; return { m, t: 0 }; }); etat.il = 0; }
}
export function finirBonus() { if (!G) return; G.traverse((o) => { if (o.material?.transparent || o.material?.isMeshBasicMaterial) o.material.dispose(); }); G.removeFromParent(); G = etat = null; }

// quand(sorte, valeur, [x, y]) : un geste réussi, une pizza qui arrive, une ratée.
export function avancerBonus(b, dt, s, joue, quand) {
  if (!etat) return; const k = cadence(b);
  if (etat.sorte === 'mozza') pluie(b, dt, k, joue, quand); else if (etat.sorte === 'fournee') fournee(dt, s, k, joue, quand); else decoupe(dt, s, k, joue, quand);
}
function pluie(b, dt, k, joue, quand) {
  const e = etat, lim = large() - .75; e.but = borne(e.but, lim); e.x += (e.but - e.x) * (1 - Math.exp(-20 * dt)); e.bosse = Math.max(0, e.bosse - dt * 6); const h = Math.sin(e.bosse * Math.PI); e.p.position.x = e.x; e.p.scale.set(1 + h * .08, 1 - h * .3, 1 + h * .08);
  if (joue && b.t < b.duree - 1.2 && (e.attente -= dt * k) <= 0) { // jamais plus loin que ce qu'un doigt peut rattraper
    e.attente = .5; e.n++; const x = e.dernier = borne(e.dernier + un([-1, 1]) * alea(.5, 2), lim), or = e.n % 7 === 0, m = boule(or ? .27 : .22, or ? '#ffc93a' : '#fffaf0', x, 8, LIGNE, G), o = plat(new THREE.CircleGeometry(1, 20), '#241a4d', TABLE + .015, G, .3); o.position.x = x; o.position.z = LIGNE; e.l.push({ m, o, x, or, t: 0 });
  }
  for (const q of [...e.l]) {
    q.t += dt * k / 1.7; const u = Math.min(1, q.t); q.m.position.y = TABLE + .25 + 7 * (1 - u ** 1.5); q.o.scale.setScalar(.12 + u * .26); q.o.material.opacity = .12 + u * .3; if (u < 1) continue;
    e.l.splice(e.l.indexOf(q), 1); q.o.geometry.dispose(); q.o.material.dispose(); q.o.removeFromParent(); const d = q.x - e.x, pos = M.ecranBrut(q.x, TABLE + .8, LIGNE);
    if (Math.abs(d) < 1.12) { e.bosse = 1; q.m.removeFromParent(); const a = alea(0, 6.3), r = alea(.05, .62), f = cylindre(.17, .17, .05, q.or ? '#ffc93a' : '#fff3d0', Math.cos(a) * r, .15 + e.n * .001, Math.sin(a) * r, e.p, 12); f.castShadow = false; jet(q.or ? 12 : 6, q.x, TABLE + .3, LIGNE, { c: q.or ? ['#ffc93a', '#ffffff'] : '#fffaf0', v: 2, haut: 3, r: [.04, .08], vie: .5 }); quand('ok', q.or ? 3 : 1, pos); }
    else { quand('rate', 0, pos); const x = q.x, v = Math.sign(d) * alea(1, 2); animer(.45, (u) => { q.m.position.set(x + v * u, TABLE + .2 + Math.sin(u * Math.PI) * .7, LIGNE + u * .6); q.m.scale.setScalar(.22 * (1 - u * .8)); }, () => q.m.removeFromParent()); }
  }
}
function fournee(dt, s, k, joue) {
  etat.fours.forEach((f, i) => {
    if (!f.p) { if (joue && (f.attente -= dt * k) <= 0) { f.p = un(modeles).clone(); G.add(f.p); f.t = 0; f.p.scale.setScalar(.7); jet(4, X[i], SOLE + .3, 1, { c: ['#ffc93a', '#ff7a1f'], v: 1.4, haut: 2.6, r: [.03, .06], vie: .4 }); } else { f.r.visible = false; return; } }
    f.t += dt; const u = Math.min(1, f.t / .14); f.p.position.set(X[i], SOLE + .05 + (u >= 1 ? Math.abs(Math.sin(s * 9 + i)) * .1 : 0), .55 + (DEVANT - .55) * u); f.r.visible = u >= 1; f.r.scale.setScalar(1 + Math.sin(s * 9 + i) * .05);
  });
}
function prendre(px, py, quand) {
  const l = etat.fours.map((f, i) => { const [a, b] = M.ecranBrut(X[i], SOLE, DEVANT); return { f, i, d: f.p && f.t > .06 ? Math.hypot(a - px, (b - py) * .9) : Infinity }; }).sort((a, b) => a.d - b.d)[0], unite = M.ecranBrut(1, SOLE, DEVANT)[0] - M.ecranBrut(0, SOLE, DEVANT)[0]; if (l.d > unite * 1.15) return;
  const { f, i } = l, p = f.p, a = p.position.clone(), n = f.pile++, y = TABLE + .05 + n * .13, dx = (i - 1) * Math.min(1.7, large(5.5) - .98) + alea(-.05, .05); f.p = null; f.attente = alea(.12, .42); jet(6, X[i], SOLE + .3, DEVANT, { c: ['#d9f23c', '#ffc93a'], v: 2, haut: 3, r: [.03, .07], vie: .5 }); quand('ok', 1, M.ecranBrut(X[i], SOLE + .5, DEVANT));
  // Elles s'empilent sur la table, chacune devant son four.
  animer(.26, (u) => { p.position.set(a.x + (dx - a.x) * u, a.y + (y - a.y) * u + Math.sin(u * Math.PI) * 1.2, a.z + (5.5 - a.z) * u); p.scale.setScalar(.7 - .08 * u); p.rotation.y = u * 6.28 + n; });
}
function decoupe(dt, s, k, joue, quand) {
  const e = etat, bord = large() + 1.15;
  if (joue && (e.attente -= dt * k) <= 0) { e.attente = 1.15; e.sens = Math.random() < .7 ? e.sens : -e.sens; const g = groupe(-e.sens * bord, TABLE + .04, LIGNE + alea(-.75, .75), G), m = un(moities), a = m.clone(), c = m.clone(); a.position.set(0, 0, 0); c.position.set(0, 0, 0); c.rotation.y = Math.PI; g.add(a, c); g.rotation.y = alea(0, 3); e.l.push({ g, a, c, v: e.sens * alea(2.7, 3.3), t: 0, coupee: 0 }); quand('entre', 0); }
  for (const q of [...e.l]) {
    q.t += dt; if (!q.coupee) { q.g.position.x += q.v * k * dt; q.g.position.y = TABLE + .04 + Math.abs(Math.sin(q.t * 7)) * .07; if (Math.abs(q.g.position.x) > bord + .1 && q.g.position.x * q.v > 0) { q.g.removeFromParent(); e.l.splice(e.l.indexOf(q), 1); quand('rate', 0); } continue; }
    q.coupee += dt; const u = Math.min(1, q.coupee / .6), o = 1 - (1 - u) ** 3; q.a.position.z = o * .75; q.c.position.z = -o * .75; q.a.rotation.x = o * .5; q.c.rotation.x = o * .5; q.g.position.y = TABLE + .04 + Math.sin(u * Math.PI) * .9; q.g.position.x += q.v * .35 * dt; q.g.scale.setScalar(u < .7 ? 1 : Math.max(.01, 1 - (u - .7) / .3)); if (u >= 1) { q.g.removeFromParent(); e.l.splice(e.l.indexOf(q), 1); }
  }
  for (const l of e.lames) if (l.t > 0) { l.t -= dt; l.m.scale.z = Math.max(.001, .13 * l.t / .2); if (l.t <= 0) l.m.visible = false; }
}
function trancher(q, fin, quand) {
  const c = coupe(q.entree, fin), note = juger(c.dist, c.corde); q.entree = null; if (!note) return; q.coupee = .001; q.g.rotation.y = -c.angle; const { x, z } = q.g.position;
  jet(note === 'pile' ? 14 : 7, x, TABLE + .3, z, { c: note === 'pile' ? ['#ffc93a', '#d9f23c', '#ffffff'] : ['#fff3d0', '#d23a28'], v: 2.6, haut: 3.4, r: [.04, .09], vie: .6 }); quand(note === 'pile' ? 'pile' : 'ok', note === 'pile' ? 2 : 1, M.ecranBrut(x, TABLE + 1, z));
}
let avant = null;
// type : 'bas', 'bouge' ou 'haut'. Les coordonnées sont celles de l'écran.
export function doigtBonus(type, px, py, joue, quand) {
  if (!etat) return; if (etat.sorte === 'fournee') { if (type === 'bas' && joue) prendre(px, py, quand); return; }
  const p = M.viser(px, py, TABLE + .1), ici = p && [p.x, p.z]; if (etat.sorte === 'mozza') { if (ici && type !== 'haut') etat.but = (px / M.dimensions.l - .5) * 2 * large(); return; }
  if (type === 'bas') { avant = ici; for (const q of etat.l) q.entree = null; return; }
  if (!avant || !ici) return; const dx = ici[0] - avant[0], dz = ici[1] - avant[1], l = Math.hypot(dx, dz);
  if (l > .02) { const m = etat.lames[etat.il = (etat.il + 1) % etat.lames.length]; m.t = .2; m.m.visible = true; m.m.position.set(avant[0] + dx / 2, TABLE + .4, avant[1] + dz / 2); m.m.scale.x = l + .04; m.m.rotation.y = -Math.atan2(dz, dx); }
  if (joue) for (const q of etat.l) if (!q.coupee) { const ox = q.g.position.x, oz = q.g.position.z; let c = null; for (let i = 0, n = Math.max(1, Math.ceil(l / .1)); i <= n && !q.coupee; i++) { c = [avant[0] + dx * i / n - ox, avant[1] + dz * i / n - oz]; const dedans = Math.hypot(...c) < 1.04; if (dedans) q.entree ??= c; else if (q.entree) trancher(q, c, quand); } if (type === 'haut' && q.entree && !q.coupee) trancher(q, c, quand); }
  avant = type === 'haut' ? null : ici;
}

export function animerSurprises(dt, s) {
  if (dd) { hauteDD += (butDD - hauteDD) * Math.min(1, dt * (butDD ? 9 : 6)); const { g, d } = dd; g.visible = hauteDD > .02; g.position.y = .72 - (1 - hauteDD) * 2.4 + Math.abs(Math.sin(s * 5)) * .05; if (g.visible) { d.bouger(s, {}); d.gueule.parent.rotation.x -= .85; d.gueule.parent.rotation.z = Math.sin(s * 2.4) * .16; } }
  if (touriste) { hauteT += (butT - hauteT) * Math.min(1, dt * 8); const { g, f } = touriste; g.visible = hauteT > .02; g.position.y = .95 - (1 - hauteT) * 3.2; g.rotation.z = Math.sin(s * 1.7) * .05; g.userData.bras.forEach((b, i) => b.rotation.set(-2.1, 0, i ? -.35 : .35)); eclair = Math.max(0, eclair - dt * 3); f.scale.setScalar(.001 + Math.sin(eclair * Math.PI) * 1.1); }
}
export function viderSurprises() { butDD = butT = hauteDD = hauteT = 0; volants.children.slice().forEach(detruire); finirBonus(); }
export const coulissesSurprises = { etat: () => etat };
