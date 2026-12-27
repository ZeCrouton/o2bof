// Les trois camions. Chacun a sa silhouette : la camionnette rétro, le poids lourd au feu de bois, le palace à étage.
// Chaque modèle rend ce qui bouge : { sol, haut, arrivee(t), anime(s, nuit) }. t : secondes depuis l'arrêt du camion.
import { THREE, mat, piece, boite, boule as bouleFine, cylindre as cylindreFin, groupe, fondre } from './base.js';

// Un camion est toujours vu de loin : des formes plus simples que celles des personnages.
const geos = {}, geo = (cle, f) => geos[cle] ??= f();
const boule = (r, c, x, y, z, p) => { if (r > .4) return bouleFine(r, c, x, y, z, p); const m = piece(geo('s', () => new THREE.SphereGeometry(1, 9, 6)), c, x, y, z, p); m.scale.setScalar(r); return m; };
const cylindre = (a, b, h, c, x, y, z, p, n = 99) => { const g = Math.max(a, b); return cylindreFin(a, b, h, c, x, y, z, p, Math.min(n, g < .06 ? 5 : g < .16 ? 9 : g < .3 ? 12 : 20)); };
const tore = (r, t, c, x, y, z, p, arc = Math.PI * 2) => piece(geo(`t${r},${t},${arc}`, () => new THREE.TorusGeometry(r, t, t < .06 ? 4 : 6, Math.ceil((r < .4 ? 14 : 22) * arc / 6.28), arc)), c, x, y, z, p);
const borne = (x) => Math.max(0, Math.min(1, x));
const basic = (c, o) => new THREE.MeshBasicMaterial({ color: c, ...o });
const CHROME = '#dfe4ee', OR = '#f0b93a', CREME = '#fff3dc', VERRE = '#a9def2', NOIR = '#2b2640';
const lumineux = (geo, c, x, y, z, p, o) => { const m = piece(geo, basic(c, o), x, y, z, p); m.userData.libre = true; m.castShadow = m.receiveShadow = false; return m; };
// Un flanc découpé puis épaissi : f trace la silhouette, trou perce la fenêtre de service.
function carrosserie(g, f, prof, c, { trou, b = .14, z = 0 } = {}) {
  const s = new THREE.Shape(); f(s);
  // Le trou doit tourner à l'inverse de la silhouette, sinon ses parois sont à l'envers.
  if (trou) { const [x0, x1, y0, y1] = trou, h = [[x0, y0], [x0, y1], [x1, y1], [x1, y0]].map((p) => new THREE.Vector2(...p)); if (THREE.ShapeUtils.isClockWise(s.getPoints())) h.reverse(); s.holes.push(new THREE.Path(h)); }
  const q = new THREE.ExtrudeGeometry(s, { depth: prof - 2 * b, bevelThickness: b, bevelSize: b, bevelOffset: -b, bevelSegments: 2, curveSegments: 9 }); q.translate(0, 0, b - prof / 2);
  return piece(q, c, 0, 0, z, g);
}
const plaque = (g, f, e, c, z) => { const s = new THREE.Shape(); f(s); const q = new THREE.ExtrudeGeometry(s, { depth: e, bevelEnabled: false, curveSegments: 6 }); return piece(q, c, 0, 0, z, g); };
const ampoules = (g, l, r = .075) => { const m = new THREE.InstancedMesh(new THREE.SphereGeometry(r, 6, 4), basic('#ffffff'), l.length), o = new THREE.Object3D(); l.forEach(([x, y, z, c = '#ffe9a0'], i) => { o.position.set(x, y, z); o.updateMatrix(); m.setMatrixAt(i, o.matrix); m.setColorAt(i, new THREE.Color(c)); }); m.userData.libre = true; m.frustumCulled = false; g.add(m); return m; };
function roue(g, x, z, r, moyeu, flanc = CREME) {
  for (const q of [-1, 1]) { const d = (R, e, c, dz) => { cylindre(R, R, e, c, x, r + .06, q * (z + dz), g, 28).rotation.x = Math.PI / 2; }; d(r, .38, NOIR, 0); d(r * .74, .4, flanc, .01); d(r * .52, .42, NOIR, .02); d(r * .46, .46, moyeu, .03); boule(r * .2, moyeu, x, r + .06, q * (z + .26), g); }
}
const aile = (g, x, z, r, c) => { for (const q of [-1, 1]) tore(r, .15, c, x, .68, q * z, g, Math.PI); };
function phare(g, x, y, z, r, cerc) { for (const q of [-1, 1]) { const c = cylindre(r * 1.2, r * .9, .26, cerc, x + .05, y, q * z, g, 20); c.rotation.z = Math.PI / 2; lumineux(new THREE.SphereGeometry(r, 12, 8), '#fff4c0', x - .08, y, q * z, g).scale.x = .5; } }
const calandre = (g, x, y, l, h, n, c) => { for (let i = 0; i < n; i++) boite(.09, h, l / n * .5, c, x, y, (i - (n - 1) / 2) * l / n, g, .03); };
// L'intérieur : mur éclairé, étagère, lampes suspendues.
function cuisine(g, [x0, x1, y0, y1], mur, lampe, bocaux, plan = '#c9cdd8') {
  const m = (x0 + x1) / 2, l = x1 - x0; lumineux(new THREE.PlaneGeometry(l + .1, y1 - y0 + .1), mur, m, (y0 + y1) / 2, -.75, g); boite(l + .5, y1 - y0 + .4, .08, NOIR, m, (y0 + y1) / 2, -1.24, g, .02); for (const x of [x0, x1]) boite(.08, y1 - y0 + .1, .6, NOIR, x, (y0 + y1) / 2, -1, g, .02);
  boite(l, .07, .34, '#9a6234', m, y0 + .62, -.55, g, .02); const n = Math.floor(l / .42);
  for (let i = 0; i < n; i++) { const x = x0 + .25 + i * (l - .5) / (n - 1); if (i % 4 === 3) boule(.17, bocaux[i % bocaux.length], x, y0 + .8, -.52, g); else cylindre(.12, .12, .3, bocaux[i % bocaux.length], x, y0 + .8, -.52, g, 14); }
  boite(l, .3, .5, plan, m, y0 + .05, -.42, g, .04); boite(l, .05, .56, CREME, m, y0 + .22, -.4, g, .02);
  for (let i = 0; i < 3; i++) pizza(g, x0 + l * (i + .8) / 3.4, y0 + .27, -.3, .24);
  for (let i = 0; i < 4; i++) { const x = x0 + l * (i + .6) / 4.2; cylindre(.01, .01, .2, NOIR, x, y1 - .1, -.2, g, 6); if (i % 2) { cylindre(.13, .11, .13, '#d98a55', x, y1 - .27, -.2, g, 16); } else for (let k = 0; k < 4; k++) boule(.06, i ? '#fff6ea' : '#d9301f', x + (k % 2 - .5) * .07, y1 - .22 - k * .08, -.2, g).scale.y = .08; }
  const b = []; for (let i = 0; i < 3; i++) { const x = x0 + l * (i + .5) / 3; cylindre(.012, .012, .3, NOIR, x, y1 - .15, .35, g, 6); cylindre(.05, .2, .17, lampe, x, y1 - .36, .35, g, 16); b.push([x, y1 - .46, .35]); } ampoules(g, b, .085);
}
function pizza(g, x, y, z, r) { cylindre(r, r, .05, '#e0a04a', x, y, z, g, 20); cylindre(r * .84, r * .84, .03, '#e8452c', x, y + .025, z, g, 20); for (let i = 0; i < 5; i++) { const a = i * 1.257; cylindre(r * .2, r * .2, .02, i % 2 ? '#fff6ea' : '#5fae2e', x + Math.cos(a) * r * .5, y + .042, z + Math.sin(a) * r * .5, g, 10); } }
// Nappe à carreaux qui tombe du comptoir.
function nappe(g, x0, x1, y, z, c) { const n = Math.round((x1 - x0) / .2), t = (x1 - x0) / n; boite(x1 - x0, .42, .03, '#fff6ea', (x0 + x1) / 2, y, z, g, .01); for (let i = 0; i < n; i++) for (let k = 0; k < 2; k++) if ((i + k) % 2) boite(t, .2, .012, c, x0 + (i + .5) * t, y + .1 - k * .2, z + .017, g, .002); }
// La fumée monte en grossissant, puis s'efface. force : 0 à 1, pour l'allumer en douceur.
function fumee(g, x, y, z) {
  const n = 5, m = new THREE.InstancedMesh(geo('f', () => new THREE.SphereGeometry(1, 10, 7)), mat('#ffffff'), n), o = new THREE.Object3D(); m.userData.libre = true; m.frustumCulled = false; g.add(m); let force = 1;
  const bouger = (s) => { for (let i = 0; i < n; i++) { const u = (i / n + s * .11) % 1; o.position.set(x + Math.sin(u * 5 + i) * .12 + u * .3, y + u * 1.7, z); o.scale.setScalar(Math.max(.001, (.13 + u * .3) * Math.min(1, (1 - u) * 4) * force)); o.updateMatrix(); m.setMatrixAt(i, o.matrix); } m.instanceMatrix.needsUpdate = true; };
  bouger(0); return { bouger, regler: (f) => { force = f; } };
}
// Ce qui est posé par terre reste à part : il attend que le camion soit garé.
function auSol(g, remplir) { const p = groupe(0, 0, 0, g); remplir(p); fondre(p); p.userData.libre = true; return p; }
function tabouret(g, x, z, c, h = .95) { cylindre(.2, .2, .1, c, x, h, z, g, 18); cylindre(.04, .04, h - .1, CHROME, x, h / 2 + .05, z, g, 8); cylindre(.17, .2, .06, CHROME, x, .13, z, g, 16); cylindre(.13, .13, .03, CHROME, x, .42, z, g, 9); }
const BOCAUX = ['#d23a28', '#3f8f2f', '#ffc93a', '#8a5a3b', '#f0a020'];

export function petitCamion(g, { V, T, nu, place, store, enseigne }) {
  const trou = [-1.45, 2.4, 1.95, 3.42];
  // Caisse bicolore, cabine bombée et museau court.
  carrosserie(g, (s) => { s.moveTo(-2.55, .7); s.lineTo(2.62, .7); s.quadraticCurveTo(2.8, .7, 2.8, .9); s.lineTo(2.8, 3.45); s.quadraticCurveTo(2.8, 3.86, 2.4, 3.86); s.lineTo(-1.95, 3.86); s.quadraticCurveTo(-2.4, 3.86, -2.62, 3.45); s.lineTo(-3.18, 2.12); s.lineTo(-3.18, .7); }, 2.5, CREME, { trou });
  carrosserie(g, (s) => { s.moveTo(-3, .62); s.lineTo(2.66, .62); s.quadraticCurveTo(2.84, .62, 2.84, .8); s.lineTo(2.84, 1.88); s.lineTo(-3.1, 1.88); s.lineTo(-3.1, .62); }, 2.56, V, { b: .1 });
  carrosserie(g, (s) => { s.moveTo(-2.9, .62); s.lineTo(-4.05, .62); s.quadraticCurveTo(-4.3, .8, -4.22, 1.3); s.quadraticCurveTo(-4.15, 1.98, -3.6, 2.04); s.lineTo(-2.9, 2.14); }, 1.9, V, { b: .22 });
  boite(5.7, .07, 2.62, CHROME, -.1, 1.9, 0, g, .03);
  for (const q of [-1, 1]) plaque(g, (s) => { s.moveTo(-2.95, 2.12); s.lineTo(-2.48, 3.3); s.lineTo(-1.82, 3.3); s.lineTo(-1.82, 2.12); }, .05, VERRE, q > 0 ? 1.24 : -1.29);
  const pb = boite(.08, 1.2, 2, VERRE, -2.95, 2.76, 0, g, .03); pb.rotation.z = -.4; boite(.1, 1.24, .07, CREME, -2.97, 2.76, 0, g, .02).rotation.z = -.4;
  boite(.03, 1.15, .02, '#1e4a3e', -1.75, 1.3, 1.29, g, .005); boite(.24, .06, .07, CHROME, -2, 1.62, 1.3, g, .02);
  calandre(g, -4.25, 1.2, .95, .62, 7, CHROME); phare(g, -4.12, 1.5, .78, .24, CHROME); boite(.2, .22, 2.5, CHROME, -4.4, .62, 0, g, .08);
  aile(g, -3.25, 1.12, .74, V); aile(g, 1.75, 1.14, .74, V); roue(g, -3.25, 1.05, .56, CHROME); roue(g, 1.75, 1.08, .56, CHROME);
  boite(.05, .3, .22, CHROME, -3, 2.55, 1.5, g, .02);
  cuisine(g, trou, '#ffd79a', V, BOCAUX, '#c98d4e');
  // Tôle ondulée sur le bas de caisse, vague crème sur la porte.
  if (nu) for (let i = 0; i < 4; i++) boite(3.05, .05, .05, '#fff3dc', .32 - i * .04, .86 + i * .13, 1.29, g, .02);
  nappe(g, -1.72, 2.52, 1.78, 1.815, T[0]);
  // Galerie de toit chargée pour la route.
  boite(.7, .42, .5, '#c98d4e', -1.45, 4.3, -.95, g, .04); for (let k = 0; k < 5; k++) boule(.12, '#d9301f', -1.7 + k * .125, 4.55, -.95 + (k % 2) * .16, g); for (const x of [-.6, -.1]) { const q = boule(.3, '#f1e3c4', x, 4.3, -.95, g); q.scale.set(.3, .3, .24); boule(.09, '#d9c49a', x, 4.62, -.95, g); }
  { const w = tore(.33, .09, NOIR, 1.15, 4.3, -.95, g); w.rotation.x = .2; boule(.13, CHROME, 1.15, 4.3, -.95, g); } const vapeur = fumee(g, 2.1, 5.05, -.75);
  const lampes = ampoules(g, Array.from({ length: 12 }, (_, i) => [-1.7 + i * .38, 3.74, 1.3]), .07);
  const sol = auSol(g, (p) => { for (const x of [-1.1, .1, 1.3]) if (place(x, 2.35)) tabouret(p, x, 2.35, V); });
  store(9, 3.5, 1.75); boite(4.3, .15, .6, '#c98d4e', .4, 1.92, 1.5, g, .06);
  // La cheminée et son chapeau.
  cylindre(.17, .2, .9, '#c97b4a', 2.1, 4.3, -.75, g, 16); cylindre(.02, .32, .2, '#c97b4a', 2.1, 4.92, -.75, g, 16);
  boite(2.9, .06, .06, CHROME, -.3, 4.1, -1, g, .02); for (const x of [-1.7, -.3, 1.1]) cylindre(.03, .03, .25, CHROME, x, 3.98, -1, g, 8);
  enseigne(.2, 4.45, .5, 3.2);
  return { sol, arrivee: (t) => { lampes.count = Math.round(12 * borne(t / .9)); vapeur.regler(borne((t - .5) / .8)); }, anime: vapeur.bouger };
}

const cagettes = (g) => { for (let i = 0; i < 4; i++) { const x = 3.28 - (i % 2) * .05, z = 1.62 + (i % 2) * .54, y = (i >> 1) * .44; boite(.55, .4, .5, '#c98d4e', x, .3 + y, z, g, .03); for (let k = 0; k < 4; k++) boule(.11, BOCAUX[[0, 1, 2, 4][i]], x - .12 + (k % 2) * .24, .54 + y, z - .1 + (k >> 1) * .22, g); } };

export function grosCamion(g, { V, T, nu, place, store, enseigne }) {
  const trou = [-2.2, 1.45, 2, 3.5], bois = '#8a4f2a';
  carrosserie(g, (s) => { s.moveTo(-3, .78); s.lineTo(3.05, .78); s.lineTo(3.05, 3.6); s.quadraticCurveTo(3.05, 4.06, 2.6, 4.06); s.lineTo(-2.6, 4.06); s.quadraticCurveTo(-3, 4.06, -3, 3.6); }, 2.6, V, { trou });
  boite(6.2, .1, 2.68, OR, .02, 3.66, 0, g, .03); boite(6.2, .1, 2.68, OR, .02, 1.12, 0, g, .03); boite(6.12, .3, 2.5, NOIR, 0, .72, 0, g, .08);
  // Cabine avancée, long capot, grosse calandre.
  carrosserie(g, (s) => { s.moveTo(-3.02, .8); s.lineTo(-4.15, .8); s.lineTo(-4.15, 2.05); s.lineTo(-3.88, 3.05); s.quadraticCurveTo(-3.8, 3.3, -3.5, 3.3); s.lineTo(-3.02, 3.3); }, 2.3, V, { b: .12 });
  carrosserie(g, (s) => { s.moveTo(-4, .8); s.lineTo(-5, .8); s.lineTo(-5.02, 1.75); s.quadraticCurveTo(-5, 1.98, -4.7, 2.02); s.lineTo(-4, 2.12); }, 1.55, V, { b: .16 });
  for (const z of [1.12, -1.17]) plaque(g, (s) => { s.moveTo(-4.02, 2.1); s.lineTo(-3.8, 3.02); s.lineTo(-3.2, 3.02); s.lineTo(-3.2, 2.1); }, .05, VERRE, z);
  boite(.07, .95, 1.95, VERRE, -4.04, 2.56, 0, g, .03).rotation.z = -.25; boite(.55, .08, 2.2, V, -4, 3.24, 0, g, .03); boite(.04, .06, 1.98, OR, -4.28, 3.24, 0, g, .01);
  boite(.12, 1.15, 1.2, CHROME, -5.02, 1.38, 0, g, .05); calandre(g, -5.08, 1.38, 1.1, 1, 6, NOIR); phare(g, -4.86, 1.4, 1.02, .24, CHROME); boite(.24, .34, 2.6, CHROME, -5.12, .66, 0, g, .1);
  boite(.75, .06, .04, OR, -4.5, 1.72, .8, g, .01); boite(.24, .06, .07, CHROME, -3.3, 1.85, 1.17, g, .02); boite(.95, .12, .4, CHROME, -3.45, .62, 1.12, g, .04);
  for (const q of [-1, 1]) { cylindre(.12, .12, 3.6, CHROME, -3.14, 2.95, q * 1.2, g, 14); cylindre(.17, .17, 1.1, CHROME, -3.14, 2.5, q * 1.22, g, 14); cylindre(.13, .13, .25, CHROME, -3.2, 4.82, q * 1.2, g, 14).rotation.z = .5; }
  aile(g, -4.35, 1.08, .8, V); aile(g, 1.2, 1.18, .78, NOIR); aile(g, 2.42, 1.18, .78, NOIR); roue(g, -4.35, 1, .62, CHROME, '#4a4560'); roue(g, 1.2, 1.12, .6, CHROME, '#4a4560'); roue(g, 2.42, 1.12, .6, CHROME, '#4a4560');
  cuisine(g, trou, '#ffcf8a', '#c97b4a', BOCAUX, '#c97b4a');
  // Le four à bois en briques, pris dans la caisse, avec sa bouche allumée et sa cheminée de cuivre.
  const F = groupe(2.24, 2.02, 1.27, g), feu = []; boite(1.42, 1.56, .12, '#a8482c', 0, .76, 0, F, .03);
  for (let r = 0; r < 7; r++) for (let i = 0; i < 4; i++) { const x = -.52 + i * .35 + (r % 2 ? .1 : -.06), y = .12 + r * .215; if (Math.abs(x) < .6) boite(.3, .17, .05, ['#c9643c', '#b8552f', '#d47a4c'][(r * 3 + i) % 3], x, y, .07, F, .015); }
  const bouche = (R, h) => { const f = new THREE.Shape(); f.moveTo(-R, 0); f.lineTo(R, 0); f.lineTo(R, h); f.absarc(0, h, R, 0, Math.PI); return new THREE.ShapeGeometry(f, 8); }, flamme = (l, h) => { const f = new THREE.Shape(); f.moveTo(-l, 0); f.bezierCurveTo(-l * 1.2, h * .5, -l * .2, h * .5, 0, h); f.bezierCurveTo(l * .3, h * .6, l * 1.2, h * .4, l, 0); return new THREE.ShapeGeometry(f, 5); };
  lumineux(bouche(.45, .35), '#3a1510', 0, .15, .11, F); const braise = lumineux(bouche(.45, .35), '#ff7a1a', 0, .15, .114, F, { transparent: true });
  for (const [x, l, h, c, z] of [[-.2, .16, .5, '#ffb02e', .118], [.2, .15, .44, '#ffb02e', .119], [0, .19, .62, '#ffd84a', .122]]) feu.push(lumineux(flamme(l, h), c, x, .17, z, F));
  for (let i = 0; i < 9; i++) { const a = Math.PI * i / 8; const k = boite(.17, .2, .14, i % 2 ? '#e0a077' : '#f0b98f', Math.cos(a) * .53, .5 + Math.sin(a) * .53, .12, F, .03); k.rotation.z = a - Math.PI / 2; } boite(1.2, .1, .22, '#e8d8c0', 0, .12, .16, F, .03);
  for (const x of [-.2, .05, .24]) cylindre(.05, .05, .3, '#5a2f18', x, .22, .16, F, 8).rotation.z = 1.4;
  // Le dôme du four crève le toit : rangées de briques, cerclages de cuivre, cheminée qui fume.
  const D = groupe(2.36, 4.02, -.6, g); D.scale.setScalar(.82); boule(.86, '#a8482c', 0, 0, 0, D); for (let r = 0; r < 4; r++) { const a = .16 + r * .3, R = .87 * Math.cos(a), n = 14 - r * 3; for (let k = 0; k < n; k++) { const t = (k + (r % 2) * .5) / n * Math.PI * 2, b = boite(R * 5.3 / n, .21, .1, ['#c9643c', '#b8552f', '#d98452'][(k + r) % 3], Math.sin(t) * R, .87 * Math.sin(a), Math.cos(t) * R, D, .025); b.rotation.order = 'YXZ'; b.rotation.set(-a, t, 0); } }
  { const t = tore(.9, .06, '#e8a070', 0, .04, 0, D); t.rotation.x = Math.PI / 2; } cylindre(.2, .26, .8, '#c97b4a', 0, 1.15, 0, D, 18); cylindre(.27, .27, .08, '#e8a070', 0, 1.2, 0, D, 18); cylindre(.03, .36, .22, '#c97b4a', 0, 1.66, 0, D, 18); const vapeur = fumee(g, 2.36, 5.5, -.6);
  // Flammes peintes, du capot jusqu'à la caisse.
  if (nu) for (const z of [1.17, 1.315]) { const X = z < 1.2 ? [-4.1, -3.24] : [-2.92, .3]; for (const [c, k, d] of [['#ff8a1f', 1, 0], ['#ffd23f', .62, .012]]) plaque(g, (f) => { const [a, b] = X, l = b - a, y = 1.2, h = (z < 1.2 ? .62 : .72) * k; f.moveTo(a, y); f.lineTo(a, y + h); const n = z < 1.2 ? 2 : 4; for (let i = 0; i < n; i++) { const u = a + l * i / n * k, w = l / n * k, e = h * (1 - i / n * .75); f.bezierCurveTo(u + w * .5, y + e, u + w * .9, y + e * .75, u + w * 1.5, y + e * 1.02); f.bezierCurveTo(u + w * 1.1, y + e * .55, u + w * .8, y + e * .35, u + w, y + e * .42 * (1 - i / n)); } f.lineTo(a, y); }, .02, c, z + d); }
  if (nu) for (const [c, k, d] of [['#ff8a1f', 1, 0], ['#ffd23f', .6, .012]]) plaque(g, (f) => { f.moveTo(-4.98, 1.45); f.lineTo(-4.98, 1.45 + .42 * k); f.bezierCurveTo(-4.6, 1.45 + .45 * k, -4.4, 1.45 + .2 * k, -4.02, 1.45 + .42 * k); f.bezierCurveTo(-4.3, 1.5, -4.5, 1.6, -4.3, 1.45); }, .02, c, .775 + d);
  // Trompes chromées sur la cabine, terrasse en bois et tabourets devant le comptoir.
  for (const q of [-.35, .35]) { const t = cylindre(.13, .035, .75, CHROME, -3.75, 3.46, q, g, 16); t.rotation.z = Math.PI / 2; boule(.07, CHROME, -3.35, 3.46, q, g); }
  const sol = auSol(g, (p) => { for (let i = 0; i < 5; i++) boite(4.6, .07, .2, i % 2 ? '#c08a4e' : '#cf9a5c', .2, .15, 1.95 + i * .22, p, .02); for (const x of [-1.5, -.4, .7, 1.8]) if (place(x, 2.4)) tabouret(p, x, 2.4, V, 1.05); cagettes(p); });
  nappe(g, -2.2, 1.45, 1.78, 1.875, T[0]);
  store(8, 3.62, 1.85, -.5); boite(5.3, .16, .62, '#c98d4e', .35, 1.96, 1.55, g, .06);
  // Réserve de bûches sous la caisse, et cagettes du marché.
  boite(2.7, .5, .3, '#5a3420', -1.2, .74, 1.2, g, .04); for (let r = 0; r < 2; r++) for (let i = 0; i < 11 - r; i++) cylindre(.115, .115, .3, i % 3 ? '#d9a566' : '#c08a4e', -2.38 + i * .235 + r * .12, .62 + r * .22, 1.27, g, 12).rotation.x = Math.PI / 2;
  const l = [-.7, -.35, 0, .35, .7].map((z) => [-4.1, 3.36, z, '#ffb02e']); for (let i = 0; i < 15; i++) l.push([-2.8 + i * .4, 3.86, 1.33]); const lampes = ampoules(g, l);
  enseigne(.1, 4.75, .6, 3.8);
  // Le four s'embrase d'un coup, puis ses flammes dansent.
  let prise = 1;
  return { sol,
    arrivee: (t) => { lampes.count = Math.round(l.length * borne((t - 1) / 1)); const u = borne((t - .3) / .55); prise = u * (1 + Math.sin(u * Math.PI) * .75); braise.material.opacity = u; vapeur.regler(borne((t - .6) / .8)); },
    anime: (s) => { vapeur.bouger(s); feu.forEach((f, i) => { f.scale.set(1, Math.max(.001, prise * (.9 + Math.sin(s * 9 + i * 2.1) * .13)), 1); f.rotation.z = Math.sin(s * 6 + i * 1.7) * .09; }); } };
}

export function camionLuxe(g, { V, neon, nu, place, store, enseigne }) {
  const trou = [-1.95, 2.65, 2.04, 3.5];
  // Une seule ligne, du pare-chocs au toit, comme un paquebot.
  const nez = (s, k = 0) => { s.bezierCurveTo(-5.05 - k, 1.5, -4.95 - k, 2.75 + k, -3.9 - k * .6, 3.55 + k); s.quadraticCurveTo(-3.2, 4.06 + k, -2.4, 4.06 + k); };
  carrosserie(g, (s) => { s.moveTo(-4.7, .55); nez(s); s.lineTo(2.5, 4.06); s.quadraticCurveTo(3.12, 4.06, 3.2, 3.3); s.lineTo(3.2, .55); }, 2.6, CREME, { trou, b: .2 });
  carrosserie(g, (s) => { s.moveTo(-4.78, .45); s.bezierCurveTo(-5.02, 1.1, -5.02, 1.6, -4.88, 2.0); s.bezierCurveTo(-3.6, 2.0, -3.1, 1.9, -2.2, 1.9); s.lineTo(3.28, 1.9); s.lineTo(3.28, .45); }, 2.68, V, { b: .12 });
  carrosserie(g, (s) => { s.moveTo(-3.75, 3.7); s.quadraticCurveTo(-3.1, 4.12, -2.4, 4.12); s.lineTo(2.55, 4.12); s.quadraticCurveTo(3.1, 4.12, 3.24, 3.6); }, 2.66, V, { b: .1 });
  // La vague dorée part du nez et file le long du flanc.
  for (const z of [1.33, -1.39]) for (const [d, e] of [[0, .1], [-.2, .06], [-.34, .04]]) plaque(g, (s) => { s.moveTo(-4.86, 2.02 + d); s.bezierCurveTo(-3.6, 2.02 + d, -3.1, 1.92 + d, -2.2, 1.92 + d); s.lineTo(3.26, 1.92 + d); s.lineTo(3.26, 1.92 + d - e); s.lineTo(-2.2, 1.92 + d - e); s.bezierCurveTo(-3.1, 1.92 + d - e, -3.6, 2.02 + d - e, -4.86, 2.02 + d - e); }, .06, OR, z);
  for (const [x, l] of [[-4.72, .5], [-1.35, 3.2], [3.24, .1]]) boite(l, .1, 2.76, OR, x, .5, 0, g, .03);
  // Pare-brise panoramique et vitres latérales.
  for (const z of [1.29, -1.34]) { plaque(g, (s) => { s.moveTo(-4.62, 2.2); s.bezierCurveTo(-4.5, 2.75, -4.2, 3.12, -3.72, 3.44); s.lineTo(-3.42, 3.44); s.lineTo(-3.42, 2.2); }, .05, '#8fd0f0', z); plaque(g, (s) => { s.moveTo(-3.28, 2.2); s.lineTo(-3.28, 3.44); s.lineTo(-2.4, 3.44); s.lineTo(-2.4, 2.2); }, .05, '#8fd0f0', z); }
  { const c = new THREE.CubicBezierCurve(new THREE.Vector2(-4.7, .55), new THREE.Vector2(-5.05, 1.5), new THREE.Vector2(-4.95, 2.75), new THREE.Vector2(-3.9, 3.55)); for (let i = 0; i < 8; i++) { const a = c.getPoint(.62 + i * .042), b = c.getPoint(.62 + (i + 1) * .042), m = boite(.06, a.distanceTo(b) + .03, 2, '#8fd0f0', (a.x + b.x) / 2 - .02, (a.y + b.y) / 2 + .02, 0, g, .01); m.rotation.z = Math.atan2(b.y - a.y, b.x - a.x) - Math.PI / 2; }
    for (let i = 0; i < 7; i++) { const p = c.getPoint(.08 + i * .055); boite(.12, .06, 1.7 - i * .16, OR, p.x - .07, p.y, 0, g, .02); } }
  phare(g, -4.98, 1.3, .95, .24, OR); boite(.26, .24, 2.75, OR, -4.95, .52, 0, g, .1);
  for (const x of [-3.72, 1.02, 2.5]) for (const q of [-1, 1]) cylindre(.72, .72, .1, NOIR, x, .62, q * 1.31, g, 28).rotation.x = Math.PI / 2;
  for (const [x, a] of [[-3.72, 1], [1.02, 1], [2.5, 1]]) { for (const q of [-1, 1]) tore(.72, .05, OR, x, .62, q * 1.37, g, Math.PI * a); roue(g, x, 1.17, .5, OR); }
  cuisine(g, trou, '#ffe0a0', OR, ['#e8b04a', '#d23a28', '#3f8f2f', '#fff6ea', '#c97b4a'], OR);
  store(10, 3.62, 1.85, .35); boite(5.3, .16, .62, '#f7f3ea', .35, 1.96, 1.55, g, .06); boite(5.36, .06, .68, OR, .35, 1.86, 1.55, g, .02);
  lumineux(new THREE.PlaneGeometry(3.2, .1), neon, -1.35, .38, 1.36, g);
  // L'étage : un salon vitré aux arches dorées, coiffé de l'enseigne et de son éventail.
  const l = [], haut = groupe(0, 0, 0, g), E = groupe(.1, 4.1, -.62, haut), vitres = []; boite(5.5, .12, 1.3, OR, 0, .04, 0, E, .03); boite(5.3, 1.36, 1.05, V, 0, .74, 0, E, .1); boite(5.8, .13, 1.45, OR, 0, 1.45, 0, E, .05); boite(5.4, .16, 1.2, CREME, 0, 1.57, 0, E, .06);
  for (let i = 0; i < 7; i++) { const x = -2.25 + i * .75; { const f = new THREE.Shape(); f.moveTo(x - .25, .32); f.lineTo(x + .25, .32); f.lineTo(x + .25, 1.04); f.absarc(x, 1.04, .25, 0, Math.PI); vitres.push(new THREE.ShapeGeometry(f, 7).toNonIndexed()); } tore(.27, .035, OR, x, 1.04, .55, E, Math.PI); for (const q of [-.27, .27]) cylindre(.035, .035, .76, OR, x + q, .68, .55, E, 8); boite(.02, .95, .02, OR, x, .8, .55, E, .005); }
  // Les sept fenêtres en un seul maillage : on les allume en dévoilant ses triangles.
  const fen = new THREE.BufferGeometry(); fen.setAttribute('position', new THREE.Float32BufferAttribute(vitres.flatMap((q) => [...q.attributes.position.array]), 3)); lumineux(fen, '#ffd27a', 0, 0, .535, E); const parVitre = vitres[0].attributes.position.count;
  const eventail = [], n = 15, H = 2.45; for (let i = 0; i < n; i++) { const a0 = Math.PI * i / n, a1 = Math.PI * (i + 1) / n, R = i % 2 ? 1.5 : 1.85, am = (a0 + a1) / 2; plaque(E, (f) => { f.moveTo(0, H); f.lineTo(Math.cos(a0) * R, H + Math.sin(a0) * R * .85); f.lineTo(Math.cos(a1) * R, H + Math.sin(a1) * R * .85); }, .12, i % 2 ? CREME : OR, 0); eventail.push([.1 + Math.cos(am) * (R - .12), 4.1 + H + Math.sin(am) * (R - .12) * .85, -.44]); }
  { const y = H + .28, c = cylindre(.56, .56, .1, V, 0, y, .14, E, 32); c.rotation.x = Math.PI / 2; tore(.56, .055, OR, 0, y, .17, E); plaque(E, (f) => { f.moveTo(0, y + .02); f.lineTo(-.22, y + .36); f.quadraticCurveTo(0, y + .5, .22, y + .36); }, .08, '#ffd23f', .2); for (const [a, b] of [[-.08, .33], [.09, .31], [0, .17]]) { const k = cylindre(.045, .045, .03, '#e8343f', a, y + b, .29, E, 12); k.rotation.x = Math.PI / 2; } }
  // Colonnes, éventails du flanc, lustre dans la cuisine.
  for (const x of [-2.08, 3.02]) { cylindre(.08, .08, 1.4, OR, x, 2.75, 1.36, g, 14); for (const y of [2.1, 3.42]) cylindre(.13, .13, .09, OR, x, y, 1.36, g, 16); }
  if (nu) for (const [x, w] of [[-1.35, .78], [-2.42, .42], [-.28, .42]]) for (let i = 0; i < 9; i++) { const a = Math.PI * (i + .5) / 9, k = boite(.05, w * .62, .03, i % 2 ? CREME : OR, x + Math.cos(a) * w * .62, .62 + Math.sin(a) * w * .62, 1.36, g, .01); k.rotation.z = a - Math.PI / 2; }
  for (const [y, R, k] of [[3.15, .34, 8], [2.98, .2, 5]]) { const t = tore(R, .025, OR, .35, y, .45, g); t.rotation.x = Math.PI / 2; for (let i = 0; i < k; i++) { const a = i / k * 6.283; l.push([.35 + Math.cos(a) * R, y + .07, .45 + Math.sin(a) * R]); } } cylindre(.015, .015, .5, OR, .35, 3.3, .45, g, 6);
  // Le toit : balustrade, palmiers, projecteurs.
  for (let i = 0; i < 4; i++) cylindre(.03, .03, .45, OR, -3.5 + i * .3, 4.2, .75, g, 8); boite(1, .05, .05, OR, -3.05, 4.44, .75, g, .02);
  for (const [x, vu] of [[-3.15, place('canard')], [3.05, true]]) if (vu) { cylindre(.27, .2, .4, OR, x, 4.25, -.15, haut, 18); cylindre(.05, .07, 1, '#94662f', x, 4.9, -.15, haut, 8); for (let i = 0; i < 7; i++) { const f = groupe(x, 5.36, -.15, haut); f.rotation.y = i * .9; const b = boule(.3, i % 2 ? '#3f9a3a' : '#57b548', .34, .02, 0, f); b.scale.set(.42, .07, .14); b.rotation.z = -.4; } }
  const faisceaux = [[-2.35, .38], [2.55, -.38]].map(([x, a]) => { const c = groupe(x, 5.75, -1, haut); c.rotation.z = a; cylindre(.2, .13, .35, OR, 0, .1, 0, c, 12); const f = lumineux(new THREE.CylinderGeometry(.95, .15, 7, 14, 1, true), '#fff0b0', 0, 3.7, 0, c, { transparent: true, opacity: .07, depthWrite: false, side: THREE.DoubleSide, fog: false }); f.renderOrder = 5; c.userData.libre = true; return { c, a, f }; });
  for (let i = 0; i < 19; i++) l.push([-3.1 + i * .35, 3.84, 1.36]); const lampes = ampoules(g, l, .08), couronne = ampoules(haut, eventail, .08);
  // Tapis rouge devant le comptoir. Il se déroule depuis la gauche.
  const tapis = auSol(g, (p) => { boite(4.7, .05, 1.1, '#c9202f', 2.35, .13, 2.2, p, .02); for (const z of [1.66, 2.74]) boite(4.7, .06, .07, OR, 2.35, .135, z, p, .01); }); tapis.position.x = -2.1;
  const sol = auSol(g, (p) => { for (const x of [-1.2, .2, 1.6]) if (place(x, 2.3)) tabouret(p, x, 2.3, OR, 1.05);
    for (const x of [-2.5, 2.85]) if (place(x, 1.75, .2) && place(x, 2.65, .2)) { for (const z of [1.75, 2.65]) { cylindre(.15, .18, .08, OR, x, .16, z, p, 12); cylindre(.04, .04, .85, OR, x, .55, z, p, 8); boule(.09, OR, x, 1, z, p); } const c = tore(.45, .045, '#c9202f', x, .92, 2.2, p, Math.PI); c.scale.y = .5; c.rotation.set(Math.PI, Math.PI / 2, 0); } });
  enseigne(.1, 6.27, -.12, 3.3, haut); fondre(haut); haut.userData.libre = true;
  // Le tapis se déroule, les fenêtres s'allument une à une, la couronne suit, puis les projecteurs partent.
  let force = 1;
  return { sol, haut, tapis,
    arrivee: (t) => { tapis.scale.x = Math.max(.001, 1 - (1 - borne((t - .1) / .9)) ** 3); sol.scale.y = Math.max(.001, borne((t - .9) / .3)); fen.setDrawRange(0, parVitre * Math.floor(7 * borne((t - .9) / 1.1) + .001)); lampes.count = Math.round(l.length * borne((t - .3) / 1.2)); couronne.count = Math.round(n * borne((t - 1.7) / .7)); force = borne((t - 2.2) / .5); },
    anime: (s, nuit) => faisceaux.forEach(({ c, a, f }, i) => { c.rotation.z = a + Math.sin(s * .5 + i * 1.4) * .22; f.material.opacity = (nuit ? .2 : .07) * force; }) };
}
