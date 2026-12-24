// Les déplacements de Doudou : elle contourne tables, clients et parasols. Aucune dépendance à l'affichage.
import { TABLES, PARASOLS, RECUL } from './lancer.js';
export const OBSTACLES = [...TABLES.flatMap((t) => [{ x: t.x, z: t.z, r: .84 }, { x: t.x, z: t.z - RECUL, r: .45 }]), ...PARASOLS.map((o) => ({ ...o, r: .28 })), { x: -1.6, z: 9.7, r: .6 }, { x: -.9, z: -2.8, r: 1.6 }];
const PAS = .2, X0 = -4, Z0 = -.4, NX = 41, NZ = 41, MARGE = .52;
export const libre = (x, z, m = MARGE) => OBSTACLES.every((o) => Math.hypot(x - o.x, z - o.z) >= o.r + m);
const px = (i) => X0 + (i % NX) * PAS, pz = (i) => Z0 + Math.floor(i / NX) * PAS;
const grille = Array.from({ length: NX * NZ }, (_, i) => libre(px(i), pz(i)));
// On ne garde que les cases reliées entre elles : aucun recoin sans issue.
{ const vu = new Set(), depart = grille.findIndex((v, i) => v && Math.hypot(px(i), pz(i) - 6.8) < .3), pile = [depart]; while (pile.length) { const i = pile.pop(); if (vu.has(i) || !grille[i]) continue; vu.add(i); const c = i % NX; if (c) pile.push(i - 1); if (c < NX - 1) pile.push(i + 1); pile.push(i - NX, i + NX); } grille.forEach((_, i) => { grille[i] = vu.has(i); }); }
function proche(x, z) { let m = 0, d0 = Infinity; grille.forEach((v, i) => { if (v) { const d = Math.hypot(px(i) - x, pz(i) - z); if (d < d0) { d0 = d; m = i; } } }); return m; }
const droit = (a, b) => { const n = Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / .08); for (let k = 0; k <= n; k++) if (!libre(a[0] + (b[0] - a[0]) * k / n, a[1] + (b[1] - a[1]) * k / n, MARGE - .03)) return false; return true; };
// Étapes à suivre pour aller de (x, z) au point libre le plus proche de la cible.
export function chemin(x, z, cx, cz) {
  const de = proche(x, z), a = proche(cx, cz), d = new Float64Array(NX * NZ).fill(Infinity), av = new Int32Array(NX * NZ).fill(-1), faits = new Uint8Array(NX * NZ), file = new Set([de]); d[de] = 0;
  while (file.size) {
    let i = -1, m = Infinity; for (const k of file) { const f = d[k] + Math.hypot(px(k) - px(a), pz(k) - pz(a)); if (f < m) { m = f; i = k; } } file.delete(i); if (i === a) break; faits[i] = 1; const c = i % NX;
    for (const [dx, dz] of [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [1, -1], [-1, 1], [-1, -1]]) { const j = i + dx + dz * NX; if (c + dx < 0 || c + dx >= NX || !grille[j] || faits[j] || (dx && dz && !(grille[i + dx] && grille[i + dz * NX]))) continue; const n = d[i] + Math.hypot(dx, dz) * PAS; if (n < d[j]) { d[j] = n; av[j] = i; file.add(j); } }
  }
  const pts = []; for (let i = a; i >= 0; i = av[i]) pts.unshift([px(i), pz(i)]);
  const s = [pts[0]]; for (let k = 0; k < pts.length - 1;) { let q = pts.length - 1; while (q > k + 1 && !droit(pts[k], pts[q])) q--; s.push(pts[q]); k = q; }
  return droit([x, z], s[1] ?? s[0]) && s.length > 1 ? s.slice(1) : s;
}
// Corps de Doudou : poitrail et croupe. Vrai si rien ne la touche dans cette direction (0 = vers -z).
export const tientLa = (x, z, a, m = .2) => [.68, .34, 0, -.34, -.6].every((k) => libre(x - Math.sin(a) * k, z - Math.cos(a) * k, m));
// Écarte Doudou de ce que son corps touche, du museau à la croupe.
export function ecarter(x, z, a, m = .29) {
  for (let n = 0; n < 6; n++) { let bouge = false; for (const k of [.68, .34, 0, -.34, -.6]) for (const o of OBSTACLES) { const dx = x - Math.sin(a) * k - o.x, dz = z - Math.cos(a) * k - o.z, d = Math.hypot(dx, dz) || .01, e = o.r + m - d; if (e > .001) { x += dx / d * e; z += dz / d * e; bouge = true; } } if (!bouge) break; }
  return [x, z];
}
// Pour manger : la direction dégagée la plus proche de celle de la pizza.
export function faceA(x, z, cx, cz) { const a = Math.atan2(x - cx, z - cz); for (let k = 0; k < 32; k++) for (const q of [1, -1]) if (tientLa(x, z, a + q * k * .1)) return a + q * k * .1; return a; }
