// Doudou, la boxer bringée de Doudou Run, en visite sur la terrasse. Elle regarde vers -z.
import { THREE, groupe, scene, rond } from './base.js';
const col = (c) => c.isColor ? c : new THREE.Color(c), doux = (x) => { x = Math.max(0, Math.min(1, x)); return x * x * (3 - 2 * x); };
const A = col('#a9672f'), B = col('#fffaf2'), D = col('#2b1a14'), N = col('#241816');
const matiere = new THREE.MeshLambertMaterial({ vertexColors: true });
const bringe = (x, y, z) => { const w = z * 63 + Math.abs(x) * 10 + Math.sin(y * 13 + z * 6) * 1.7 + Math.sin(x * 17 - z * 11) * 1.1, k = .5 * Math.sin(y * 21 + z * 17 + x * 9) + .35 * Math.sin(x * 27 - y * 15); return doux((Math.sin(w) + .4 * Math.sin(w * .47 + y * 8) + k * .9 + .05) / .75); };
const rob = (x, y, z) => A.clone().lerp(D, bringe(x, y, z) * .62);
const sphere = (a = 20, b = 16) => new THREE.SphereGeometry(1, a, b);
function torse() {
  const g = sphere(40, 56); g.rotateX(Math.PI / 2); const a = g.attributes.position;
  for (let i = 0; i < a.count; i++) { const x = a.getX(i), y = a.getY(i), z = a.getZ(i), r = Math.hypot(x, y) || 1, e = Math.sqrt(Math.max(0, 1 - Math.abs(z) ** 3.2)), w = .285 + .095 * Math.exp(-((z + .5) ** 2) * 6) + .045 * Math.exp(-((z - .62) ** 2) * 9) - (y < 0 ? .05 * Math.exp(-((z - .3) ** 2) * 9) : 0); a.setXYZ(i, x / r * w * e, y / r * w * e * 1.04 + .03, z * .68 + .03); }
  g.computeVertexNormals(); return g;
}
// Rassemble des formes colorées en un seul maillage.
function morceau(parent, x, y, z, fn) {
  const g = groupe(x, y, z, parent), P = [], No = [], C = [], I = [], v = new THREE.Vector3(), m4 = new THREE.Matrix4(), nm = new THREE.Matrix3();
  const add = (q, c, { p = [0, 0, 0], r = [0, 0, 0], s = [1, 1, 1] } = {}) => {
    m4.compose(new THREE.Vector3(...p), new THREE.Quaternion().setFromEuler(new THREE.Euler(...r)), new THREE.Vector3(...s)); nm.getNormalMatrix(m4); const a = q.attributes.position, b = q.attributes.normal, k = P.length / 3, fixe = typeof c === 'function' ? null : col(c);
    for (let i = 0; i < a.count; i++) { v.fromBufferAttribute(a, i).applyMatrix4(m4); P.push(v.x, v.y, v.z); const t = fixe ?? c(v.x, v.y, v.z); C.push(t.r, t.g, t.b); v.fromBufferAttribute(b, i).applyMatrix3(nm).normalize(); No.push(v.x, v.y, v.z); }
    if (q.index) for (const i of q.index.array) I.push(i + k); else for (let i = 0; i < a.count; i++) I.push(i + k);
  };
  fn(add, (r, c, bx, by, bz, s = [1, 1, 1], ro) => add(sphere(), c, { p: [bx, by, bz], s: s.map((q) => q * r), r: ro }));
  const f = new THREE.BufferGeometry(); f.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); f.setAttribute('normal', new THREE.Float32BufferAttribute(No, 3)); f.setAttribute('color', new THREE.Float32BufferAttribute(C, 3)); f.setIndex(I);
  const m = new THREE.Mesh(f, matiere); m.castShadow = true; g.add(m); return g;
}
const membre = (r, l) => new THREE.CapsuleGeometry(r, l, 8, 18);
export function creerDoudou(p = scene) {
  const racine = groupe(0, 0, 0, p), corps = groupe(0, .74, 0, racine), sol = rond(racine, .55, .95);
  morceau(corps, 0, 0, 0, (add, b) => { add(torse(), (x, y, z) => rob(x, y, z).lerp(B, Math.max(doux((-z - .5 - Math.max(0, y) * .75 - Math.abs(x) * .3) / .05), doux((-y - .2) / .05) * doux((.02 - z) / .1)))); b(.17, B, 0, -.02, -.5, [1.25, 1.35, .8]); });
  const tete = morceau(corps, 0, .3, -.42, (add, b) => {
    add(membre(.215, .2), (x, y, z) => z < -.13 ? B : rob(x, y, z + y), { p: [0, .02, -.02], r: [.5, 0, 0] });
    add(sphere(48, 40), (x, y, z) => rob(x * .8, y, z * .75 + y * .35).lerp(N, doux((.37 - y + Math.max(0, .2 - Math.abs(x)) * .1) / .07) * doux((-z - .3) / .08)).lerp(B, doux((.045 + Math.max(0, y - .5) * .12 - Math.abs(x)) / .02) * doux((-z - .22) / .06)), { p: [0, .32, -.18], s: [.365, .345, .33] });
    add(sphere(32, 24), (x) => N.clone().lerp(B, doux((.05 - Math.abs(x)) / .02)), { p: [0, .235, -.5], s: [.215, .14, .15] });
    for (const q of [-1, 1]) add(sphere(40, 32), (x, y, z) => N.clone().lerp(B, doux((-z - .5) / .05) * doux((.22 - y - Math.max(0, Math.abs(x) - .09) * .9) / .034)), { p: [q * .115, .165, -.545], s: [.135, .142, .1215], r: [0, 0, q * .15] });
    b(.1, B, 0, .085, -.535, [1.25, .62, .95]); b(.09, '#0d0a0d', 0, .325, -.635, [1.3, .85, .8]); b(.02, '#ffffff', -.035, .36, -.695); b(.05, '#5c2330', 0, .125, -.625, [1.6, .5, .6]);
    for (const q of [-1, 1]) { b(.08, '#ffffff', q * .175, .405, -.44, [.9, 1, .6]); b(.06, '#7a4218', q * .172, .405, -.468, [.9, 1.05, .6]); b(.037, '#120d10', q * .17, .405, -.494, [1, 1.1, .5]); b(.018, '#ffffff', q * .17 + .022, .435, -.508); b(.085, D, q * .175, .492, -.425, [1.15, .38, .55], [0, 0, q * -.16]); }
  });
  const langue = morceau(tete, .03, .12, -.6, (add, b) => b(.1, '#ff7f96', 0, 0, -.06, [.6, .2, 1.2]));
  const oreilles = [-1, 1].map((q) => morceau(tete, q * .27, .58, -.1, (add, b) => { b(.17, N, q * .05, -.09, -.04, [.34, .95, .85], [.25, 0, q * .3]); b(.09, N, q * .085, -.21, -.09, [.34, .95, .75], [.35, 0, q * .2]); }));
  morceau(corps, 0, .2, -.42, (add) => { add(new THREE.TorusGeometry(.235, .05, 10, 28), '#e8343f', { r: [Math.PI / 2 - .45, 0, 0] }); add(new THREE.CylinderGeometry(.085, .085, .03, 16), '#ffd23f', { p: [0, -.16, -.24], r: [Math.PI / 2 + .3, 0, 0] }); });
  const pattes = [[-.19, -.36], [.19, -.36], [-.19, .42, 1], [.19, .42, 1]].map(([x, z, ar]) => {
    const f = (a, b, c) => rob(a, b, b * .8 + c * .4 + z), haut = morceau(corps, x, ar ? -.08 : -.1, z, (add) => { if (ar) add(sphere(), f, { p: [0, -.02, .02], s: [.13, .235, .19] }); add(membre(ar ? .092 : .102, .2), f, { p: [0, -.14, 0] }); });
    const bas = morceau(haut, 0, -.3, 0, (add, b) => { add(membre(.077, .18), (a, h, c) => f(a, h, c).lerp(B, doux((-h - (ar ? .13 : .07)) / .03)), { p: [0, -.1, 0] }); b(.105, B, 0, -.26, -.035, [1, .68, 1.3]); }); return { haut, bas };
  });
  const queue = []; let par = corps; for (let i = 0; i < 5; i++) { const g = morceau(par, 0, i ? .145 : .16, i ? 0 : .62, (add) => add(membre([.066, .06, .053, .045, .036][i], .13), (a, b, c) => i === 4 && b > .09 ? B : rob(a, b * .5, b * .9 + i * .13), { p: [0, .06, 0] })); g.rotation.x = i ? -.28 : .75; queue.push(g); par = g; }
  const gueule = groupe(0, .12, -.78, tete);
  // allure : 0 assise à regarder, 1 au galop. mange : nez au sol. saut : hauteur.
  return { racine, gueule, bouger(s, { allure = 0, mange = false, saut = 0 }) {
    const w = s * 15; racine.position.y = saut; sol.position.y = .12 - saut / racine.scale.y; corps.position.y = .74 + Math.abs(Math.sin(w)) * .09 * allure; corps.rotation.x = saut > .05 ? .45 : mange ? -.12 : Math.sin(w) * .07 * allure;
    pattes.forEach(({ haut, bas }, i) => { const f = Math.sin(w + (i > 1 ? 2.4 : 0) + (i % 2) * .5) * .8 * allure, v = saut > .05 ? (i > 1 ? .9 : -.9) : f; haut.rotation.x += (v - haut.rotation.x) * .4; bas.rotation.x = Math.max(0, -v) * .8; });
    tete.rotation.x = mange ? -.95 + Math.sin(s * 18) * .12 : saut > .05 ? .3 : .06 + Math.sin(s * 3) * .05; langue.visible = !mange; oreilles.forEach((o, i) => { o.rotation.z = (i ? 1 : -1) * (.1 + Math.abs(Math.sin(w)) * .5 * allure); });
    queue.forEach((q, i) => { q.rotation.z = Math.sin(s * 12 - i * .5) * .22; });
  } };
}
