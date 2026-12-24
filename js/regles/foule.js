// Les clients de la place : ils arrivent et repartent par l'allée, et personne ne traverse personne. Aucune dépendance à l'affichage.
export const RAYON = .4, ALLEE = 3.95, ENTREE = 7;
const TABLE = { x: -4, z: 2.1, dx: 1.65, dz: 1.25 }, FOUR = { x: 3.75, z: -1.2, dx: 1.5, dz: 1.35 };
// La file serpente : quand le premier s'en va, chacun avance d'une place sans croiser les autres.
export const place = (i) => { const r = Math.floor(i / 3), k = r % 2 ? 2 - i % 3 : i % 3; return [-1.5 + k * 1.25 + (r % 2 ? .62 : 0), .55 + r * 1.3]; };
export const arriver = (gens) => ({ x: Math.max(ENTREE, ...gens.filter((g) => g.x > ENTREE - 1).map((g) => g.x + .9)), z: ALLEE, voie: 'arrive', pose: false });
// Repartir : d'abord l'allée, puis la sortie.
export const partir = (g, content) => { g.voie = 'sort'; g.pose = false; g.sortie = content ? 9 : -9; };
function viser(g) {
  if (g.voie === 'arrive') { if (Math.abs(g.x - g.but[0]) > .2) return [g.but[0], Math.max(ALLEE, g.but[1])]; g.voie = 'file'; }
  if (g.voie === 'sort') { if (g.z < ALLEE - .15) return [g.x, ALLEE]; g.voie = 'dehors'; }
  return g.voie === 'dehors' ? [g.sortie, ALLEE] : g.but;
}
const ecarterDe = (g, o) => { // rectangle
  const px = Math.max(o.x - o.dx, Math.min(o.x + o.dx, g.x)), pz = Math.max(o.z - o.dz, Math.min(o.z + o.dz, g.z)), dx = g.x - px, dz = g.z - pz, d = Math.hypot(dx, dz);
  if (d >= RAYON) return; if (d < 1e-4) { g.z = o.z + o.dz + RAYON; return; } g.x = px + dx / d * RAYON; g.z = pz + dz / d * RAYON;
};
// Fait avancer tout le monde. `ronds` : ce qui est planté sur la place ({ x, z, r }).
export function avancer(gens, dt, ronds = []) {
  for (const g of gens) {
    if (g.fige) { g.marche = 0; continue; }
    const [bx, bz] = viser(g), dx = bx - g.x, dz = bz - g.z, d = Math.hypot(dx, dz), v = Math.min(d, dt * (g.voie === 'file' ? 3.4 : 4)); g.marche = d; if (g.voie === 'file' && d < .06) g.pose = true; else if (d > .7) g.pose = false;
    if (d > .01) { g.dx = dx / d; g.dz = dz / d; g.x += g.dx * v; g.z += g.dz * v; }
  }
  for (let n = 0; n < 10; n++) {
    for (let i = 0; i < gens.length; i++) for (let j = i + 1; j < gens.length; j++) {
      const a = gens[i], b = gens[j], dx = b.x - a.x, dz = b.z - a.z, d = Math.hypot(dx, dz) || .01, e = 2 * RAYON - d; if (e <= 0) continue;
      // Un léger pas de côté, toujours le même, pour que deux personnes face à face se croisent.
      const ux = (dx - dz * .5) / d, uz = (dz + dx * .5) / d, l = Math.hypot(ux, uz), k = a.fige ? 0 : b.fige ? 1 : .5; a.x -= ux / l * e * k; a.z -= uz / l * e * k; b.x += ux / l * e * (1 - k); b.z += uz / l * e * (1 - k);
    }
    for (const g of gens) { ecarterDe(g, TABLE); ecarterDe(g, FOUR); for (const o of ronds) { const dx = g.x - o.x, dz = g.z - o.z, d = Math.hypot(dx, dz) || .01, e = o.r + RAYON - d; if (e > 0) { g.x += (dx + dz * .4) / d * e; g.z += (dz - dx * .4) / d * e; } } }
  }
}
export const sorti = (g) => g.voie === 'dehors' && Math.abs(g.x - g.sortie) < .3;
