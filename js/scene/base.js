// Moteur : rendu, lumière, caméra et briques de construction des modèles.
import * as THREE from '../../vendor/three.module.min.js';
import { RoundedBoxGeometry } from '../../vendor/RoundedBoxGeometry.js';
import { PALIERS, depart, retenir, creerSuivi } from '../regles/fluidite.js';
export { THREE };

export const scene = new THREE.Scene();
export const camera = new THREE.PerspectiveCamera(60, 1, .1, 300);
let rendu;
const calme = matchMedia('(prefers-reduced-motion: reduce)');

const mats = {};
export const mat = (c) => mats[c] ??= new THREE.MeshLambertMaterial({ color: c });
const geos = {};
const geo = (cle, f) => geos[cle] ??= f();
export function piece(g, c, x = 0, y = 0, z = 0, p = scene) {
  const m = new THREE.Mesh(g, typeof c === 'string' ? mat(c) : c);
  m.position.set(x, y, z); m.castShadow = m.receiveShadow = true; p.add(m); return m;
}
// Finesse selon la taille : un détail minuscule n'a pas besoin de centaines de facettes.
export const boite = (l, h, d, c, x, y, z, p, r = .12) => { r = Math.min(r, l / 2, h / 2, d / 2); return piece(geo(`b${l},${h},${d},${r}`, () => r <= .03 ? new THREE.BoxGeometry(l, h, d) : new RoundedBoxGeometry(l, h, d, r >= .15 ? 2 : 1, r)), c, x, y, z, p); };
export const boule = (r, c, x, y, z, p) => { const [a, b] = r < .07 ? [8, 6] : r < .2 ? [12, 8] : [20, 14], m = piece(geo(`s${a}`, () => new THREE.SphereGeometry(1, a, b)), c, x, y, z, p); m.scale.setScalar(r); return m; };
export const cylindre = (a, b, h, c, x, y, z, p, n = Math.max(a, b) < .08 ? 8 : Math.max(a, b) < .25 ? 14 : 24) => piece(geo(`c${a},${b},${h},${n}`, () => new THREE.CylinderGeometry(a, b, h, n)), c, x, y, z, p);
export const gelule = (r, l, c, x, y, z, p) => piece(geo(`g${r},${l}`, () => new THREE.CapsuleGeometry(r, l, r < .2 ? 3 : 5, r < .2 ? 10 : 16)), c, x, y, z, p);
export const tore = (r, t, c, x, y, z, p, arc = Math.PI * 2) => piece(geo(`t${r},${t},${arc}`, () => new THREE.TorusGeometry(r, t, t < .06 ? 6 : 10, r < .3 ? 18 : 36, arc)), c, x, y, z, p);
export const groupe = (x = 0, y = 0, z = 0, p = scene) => { const g = new THREE.Group(); g.position.set(x, y, z); p.add(g); return g; };

// Fond un groupe immobile en un seul maillage coloré : un seul appel de dessin.
const matFondu = new THREE.MeshLambertMaterial({ vertexColors: true });
export function fondre(g) {
  const P = [], N = [], C = [], I = [], v = new THREE.Vector3(), nm = new THREE.Matrix3(), garder = [];
  const parent = g.parent; if (parent) parent.remove(g);
  const pos = g.position.clone(), rot = g.rotation.clone(), ech = g.scale.clone();
  g.position.set(0, 0, 0); g.rotation.set(0, 0, 0); g.scale.set(1, 1, 1); g.updateMatrixWorld(true);
  const visite = (o) => {
    if (o.userData.libre) { garder.push(o); return; }
    if (o.isMesh) {
      const q = o.geometry, k = P.length / 3;
      if (q.index) for (const i of q.index.array) I.push(i + k); else for (let i = 0; i < q.attributes.position.count; i++) I.push(i + k);
      const a = q.attributes.position, b = q.attributes.normal, c = o.material.color; nm.getNormalMatrix(o.matrixWorld);
      for (let i = 0; i < a.count; i++) {
        v.fromBufferAttribute(a, i).applyMatrix4(o.matrixWorld); P.push(v.x, v.y, v.z);
        v.fromBufferAttribute(b, i).applyMatrix3(nm).normalize(); N.push(v.x, v.y, v.z); C.push(c.r, c.g, c.b);
      }
    }
    o.children.forEach(visite);
  };
  visite(g);
  for (const o of garder) { o.updateWorldMatrix(true, false); o.matrixWorld.decompose(o.position, o.quaternion, o.scale); }
  g.clear();
  const f = new THREE.BufferGeometry();
  f.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); f.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); f.setAttribute('color', new THREE.Float32BufferAttribute(C, 3)); f.setIndex(I);
  const m = new THREE.Mesh(f, matFondu); m.castShadow = m.receiveShadow = true; m.userData.fondu = true; g.add(m, ...garder);
  g.position.copy(pos); g.rotation.copy(rot); g.scale.copy(ech); if (parent) parent.add(g);
  return g;
}
// Ombre simple : un rond doux au sol, montré seulement quand les vraies ombres sont coupées pour soulager le téléphone.
const matRond = new THREE.MeshBasicMaterial({ transparent: true, depthWrite: false }), geoRond = new THREE.PlaneGeometry(2, 2).rotateX(-Math.PI / 2); matRond.visible = false;
{ const v = document.createElement('canvas'); v.width = v.height = 64; const c = v.getContext('2d'), d = c.createRadialGradient(32, 32, 0, 32, 32, 32); d.addColorStop(0, 'rgba(20,14,40,.5)'); d.addColorStop(.55, 'rgba(20,14,40,.38)'); d.addColorStop(1, 'rgba(20,14,40,0)'); c.fillStyle = d; c.fillRect(0, 0, 64, 64); matRond.map = new THREE.CanvasTexture(v); }
export function rond(p, l, z = l, x0 = 0, z0 = 0) { const m = new THREE.Mesh(geoRond, matRond); m.position.set(x0, .12, z0); m.scale.set(l, 1, z); p.add(m); return m; }
export function detruire(g) { g.traverse((o) => { if (o.userData.fondu) o.geometry.dispose(); }); g.removeFromParent(); }

export const hemi = new THREE.HemisphereLight(0xffffff, 0x9ab07a, 1.9), soleil = new THREE.DirectionalLight(0xfff3dc, 2.4);
// Caméra : une position et un regard par moment du jeu. bas : part de l'écran cachée par le panneau.
const V = (x, y, z) => new THREE.Vector3(x, y, z);
const VUES = {
  menu: [V(3.2, 4.2, 12), V(-.2, 2.1, -.5), .04],
  place: [V(.7, 6.2, 13), V(-.25, 1.5, 0), .2],
  portrait: [V(-3.1, 3.3, 5.8), V(-4.05, 2, .4), .5],
  associe: [V(2.9, 3.2, 5.6), V(2.05, 1.9, -.35), .5],
  vitrine: [V(1.2, 5, 13.2), V(-.7, 2.3, -.5), .5],
  parade: [V(2.2, 4.6, 11.4), V(-1.6, 2.5, -2.6), .08],
  descente: [V(0, 14, 13), V(0, .6, -6.5), 0],
  show: [V(0, 3.5, 11.2), V(0, 2.75, 1.5), .02],
  terrasse: [V(0, 8.7, 14.3), V(0, 1.1, 2.9), 0],
  four: [V(4.1, 3.1, 4.4), V(3.75, 1.35, -.6), .2],
  table: [V(-4, 5.7, 5.9), V(-4, 1.2, 1.9), .06],
  garniture: [V(-4, 4.9, 5.2), V(-4, 1.3, 1.95), .33],
};
let but = VUES.menu, decalage = .1;
const regard = but[1].clone(); camera.position.copy(but[0]);
// Pendant le show, la caméra recule pour garder le pizzaiolo et la pâte à l'écran. h : hauteur à montrer.
export function cadrer(h) { const bas = -1.7, e = Math.max(14.2, h + 2.6 - bas), y = bas + e / 2; VUES.show[0].set(0, y, 3.45 + e / 2 / Math.tan(Math.PI * 66 / 360)); VUES.show[1].set(0, y - .25, 3.45); }
const large = () => but === VUES.terrasse || but === VUES.show || but === VUES.descente;
export function vue(nom) { const avant = large(); but = VUES[nom]; if (avant !== large()) taille(); }

// Un cadrage libre, posé d'un coup : celui de la partie rapide. ouverture : l'angle minimum, pour ne rien couper sur un écran large.
export function cadre(p, r, ouverture = 0) { but = VUES.rapide = [V(...p), V(...r), 0, ouverture]; camera.position.copy(but[0]); regard.copy(but[1]); decalage = 0; camera.lookAt(regard); camera.updateMatrixWorld(); taille(); }

export const dimensions = { l: 1, h: 1, paysage: false };
export function taille() {
  const l = innerWidth, h = innerHeight; Object.assign(dimensions, { l, h, paysage: l > h && h < 600 });
  rendu.setSize(l, h); camera.aspect = l / h;
  camera.fov = Math.min(72, Math.max(38, 2 * Math.atan(Math.tan(20 * Math.PI / 180) / (l / h)) * 180 / Math.PI));
  if (large()) camera.fov = Math.max(camera.fov, 66);
  // Écran très allongé : on ouvre davantage, sinon les commandes des bords sortent de l'écran.
  if (but[3]) camera.fov = Math.max(but[3], Math.min(84, 2 * Math.atan(Math.tan(20 * Math.PI / 180) / (l / h)) * 180 / Math.PI));
  camera.updateProjectionMatrix();
}
// Palier de qualité en cours. Couper les ombres pour de bon oblige à recompiler les matériaux (un à-coup) :
// en pleine action on les vide seulement, et la coupure complète attend le prochain changement d'écran.
let coffre, palier, ombresVides = false; try { coffre = localStorage; } catch { /* navigation privée stricte */ }
function qualite(p) {
  palier = p; const { px, ombre } = PALIERS[p]; rendu.setPixelRatio(Math.min(devicePixelRatio || 1, px)); matRond.visible = !ombre;
  if (ombre) {
    soleil.castShadow = rendu.shadowMap.autoUpdate = true; ombresVides = false;
    if (soleil.shadow.mapSize.x !== ombre) { soleil.shadow.mapSize.setScalar(ombre); soleil.shadow.map?.dispose(); soleil.shadow.map = null; }
  } else if (soleil.castShadow && !ombresVides) {
    ombresVides = true; const l = []; scene.traverse((o) => { if (o.castShadow && o !== soleil) { l.push(o); o.castShadow = false; } });
    rendu.shadowMap.autoUpdate = true; rendu.render(scene, camera); rendu.shadowMap.autoUpdate = false; for (const o of l) o.castShadow = true;
  }
}
// À appeler quand l'écran change : le bon moment pour un travail un peu long.
export function changementDEcran() { if (!PALIERS[palier].ombre) soleil.castShadow = false; }
export function init(el) {
  palier = depart(coffre, { memoire: navigator.deviceMemory });
  rendu = new THREE.WebGLRenderer({ antialias: palier > 0, powerPreference: 'high-performance' });
  rendu.shadowMap.enabled = true; rendu.shadowMap.type = THREE.PCFSoftShadowMap;
  el.append(rendu.domElement);
  scene.fog = new THREE.Fog('#cfeefb', 38, 120);
  scene.add(hemi);
  const s = soleil; s.position.set(7, 15, 11); s.castShadow = PALIERS[palier].ombre > 0;
  Object.assign(s.shadow.camera, { left: -11, right: 11, top: 11, bottom: -9, near: 1, far: 45 }); s.shadow.normalBias = .05;
  scene.add(s);
  qualite(palier); addEventListener('resize', taille); taille();
  return rendu.domElement;
}
export function boucle(f) {
  let avant = performance.now(); const suivi = creerSuivi(palier, { changer: qualite, confirmer: (p) => retenir(coffre, p) });
  rendu.setAnimationLoop((t) => {
    suivi((t - avant) / 1000); const dt = Math.max(0, Math.min(.05, (t - avant) / 1000)); avant = t;
    f(dt, t / 1000);
    const k = calme.matches ? 1 : 1 - Math.exp(-(but === VUES.show ? 3.2 : 5) * dt), { l, h, paysage } = dimensions;
    camera.position.lerp(but[0], k); regard.lerp(but[1], k); camera.lookAt(regard); decalage += (but[2] - decalage) * k;
    if (paysage && !large() && !but[3]) camera.setViewOffset(l, h, 170, 0, l, h); else camera.setViewOffset(l, h, 0, h * decalage * .5, l, h);
    rendu.render(scene, camera);
  });
}
// Position à l'écran d'un point de la scène, ou null s'il est hors champ.
const proj = new THREE.Vector3();
export function ecran(x, y, z) { proj.set(x, y, z).project(camera); return Math.abs(proj.x) > .95 || Math.abs(proj.y) > .95 || proj.z > 1 ? null : [(proj.x + 1) / 2 * dimensions.l, (1 - proj.y) / 2 * dimensions.h]; }
export function ecranBrut(x, y, z) { proj.set(x, y, z).project(camera); return [(proj.x + 1) / 2 * dimensions.l, (1 - proj.y) / 2 * dimensions.h]; }
const rayon = new THREE.Raycaster(), plan = new THREE.Plane(), pt = new THREE.Vector2();
// Point touché sur un plan horizontal à la hauteur y.
export function viser(px, py, y, cible = new THREE.Vector3()) {
  pt.set(px / dimensions.l * 2 - 1, 1 - py / dimensions.h * 2); rayon.setFromCamera(pt, camera);
  return rayon.ray.intersectPlane(plan.set(new THREE.Vector3(0, 1, 0), -y), cible);
}

// Photo d'un objet, avec la même lumière que la scène. Vu de dessus, ou penché de « angle » (en radians) vers le joueur.
export function photographier(objet, demi, taille = 128, angle = 0) {
  const s = new THREE.Scene(), cam = new THREE.OrthographicCamera(-demi, demi, demi, -demi, .1, 10), h = new THREE.HemisphereLight(0xffffff, 0x9ab07a, 1.9), l = new THREE.DirectionalLight(0xfff3dc, 1.6);
  l.position.set(-2, 4, 1.5); cam.position.set(0, 4 * Math.cos(angle), 4 * Math.sin(angle)); cam.up.set(0, 0, -1); cam.lookAt(0, 0, 0); s.add(h, l, objet);
  const cible = new THREE.WebGLRenderTarget(taille, taille, { samples: 4 }), px = new Uint8Array(taille * taille * 4), avant = rendu.getRenderTarget(), fond = rendu.getClearColor(new THREE.Color()), alpha = rendu.getClearAlpha();
  rendu.setRenderTarget(cible); rendu.setClearColor(0, 0); rendu.clear(); rendu.render(s, cam); rendu.readRenderTargetPixels(cible, 0, 0, taille, taille, px); rendu.setRenderTarget(avant); rendu.setClearColor(fond, alpha); cible.dispose();
  const v = document.createElement('canvas'); v.width = v.height = taille; const c = v.getContext('2d'), img = c.createImageData(taille, taille);
  for (let y = 0; y < taille; y++) for (let x = 0; x < taille; x++) { const i = (y * taille + x) * 4, j = ((taille - 1 - y) * taille + x) * 4; for (let k = 0; k < 3; k++) img.data[i + k] = Math.round(255 * Math.min(1, px[j + k] / 255) ** (1 / 2.2)); img.data[i + 3] = px[j + 3]; }
  c.putImageData(img, 0, 0); return v.toDataURL();
}
