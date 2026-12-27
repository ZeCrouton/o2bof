// Le lancer en terrasse : trajectoires, rebonds et points. Aucune dépendance à l'affichage.
import { rang } from './vehicules.js';
export const DUREE = 45, DEPART = [0, 1.45, 8.9], G = 12, Y_TABLE = 1.2, Y_TOIT = 4.25, FACADE = -1.55;
// Trois rangées : plus c'est loin, plus ça paie. Le client est derrière sa table.
export const TABLES = [
  { x: -1.35, z: 5.3, gain: 5 }, { x: 1.5, z: 4.5, gain: 5 }, { x: -3, z: 2.1, gain: 10 }, { x: .45, z: 1.9, gain: 10 }, { x: 2.75, z: .9, gain: 15 }, { x: -1.05, z: .8, gain: 15 },
];
// Où se tient le client du toit, à côté de l'enseigne de chaque véhicule. y : hauteur du toit.
export const TOITS = { roulotte: { x: 1, z: -2.8, y: 4 }, camion: { x: 1.4, z: -2.4, y: 3.89 }, gros: { x: 1.75, z: -2.3, y: 4.1 }, luxe: { x: 1.4, z: -2.15, y: 4.12 } };
export const GAIN_TOIT = 40, PARASOLS = [{ x: -3.2, z: 4.8 }, { x: 2.8, z: 4.2 }];
// Le client se tient derrière sa table, sans la toucher.
export const RECUL = 1.2, R_TABLE = .82, R_PARASOL = .8, H_PARASOL = 2.75;
export const hauteur = (z) => z < -1.7 ? Y_TOIT : Y_TABLE;
// Force du geste (0 à 1) → profondeur visée.
export const profondeur = (u) => 6.2 - Math.max(0, Math.min(1, u)) * 9.4;
export const forceDoigt = (v) => Math.max(0, Math.min(1, Math.log(Math.max(v, .01) / .7) / Math.log(4.6 / .7)));
// Petit coup de pouce : un lancer presque bon glisse vers la table qui attend.
export function aider(x, z, cibles, part = .6) {
  let m = null, d0 = 1.25; for (const c of cibles) { const d = Math.hypot(c.x - x, (c.z - z) * .75); if (d < d0) { d0 = d; m = c; } }
  return m ? [x + (m.x - x) * part, z + (m.z - z) * part] : [x, z];
}
export function lancer(x, z, de = DEPART) {
  const d = Math.hypot(x - de[0], z - de[2]), t = .62 + d * .05, y = hauteur(z);
  return { x: de[0], y: de[1], z: de[2], vx: (x - de[0]) / t, vz: (z - de[2]) / t, vy: (y - de[1] + .5 * G * t * t) / t, t: 0, rebonds: 0 };
}
export const multiplicateur = (serie) => serie >= 8 ? 4 : serie >= 5 ? 3 : serie >= 2 ? 2 : 1;
// Avance d'un petit pas et dit ce qui est touché : { quoi, table, r } ou null.
export function avancer(p, dt, { clients = [], toit = null } = {}) {
  p.t += dt; p.vy -= G * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.z += p.vz * dt;
  if (p.vy < 0) for (const o of PARASOLS) {
    const r = Math.hypot(p.x - o.x, p.z - o.z), h = H_PARASOL + (1 - r / R_PARASOL) * .4;
    if (r < R_PARASOL + .15 && p.y < h && p.y > h - .45) { p.y = h; p.vy = 4.6; p.vx = p.vx * .55 + (p.x - o.x) * 1.4; p.vz = p.vz * .55; p.rebonds++; return { quoi: 'parasol' }; }
  }
  if (toit && Math.hypot(p.x - toit.x, p.z - toit.z) < 1 && p.y < Y_TOIT + .5 && p.y > Y_TOIT - .4) return { quoi: 'toit' };
  for (const i of clients) { const c = TABLES[i], r = Math.hypot(p.x - c.x, p.z - c.z + RECUL); if (r < .5 && p.y < 2.45 && p.y > .8) return { quoi: p.vy < 0 && p.y > 2.1 ? 'chapeau' : 'figure', table: i }; }
  if (p.vy < 0 && p.y <= Y_TABLE && p.y > Y_TABLE - .35) for (let i = 0; i < TABLES.length; i++) { const r = Math.hypot(p.x - TABLES[i].x, p.z - TABLES[i].z); if (r < R_TABLE) return { quoi: 'table', table: i, r }; }
  // Le bord de la table : la pizza tape la tranche, bascule et tombe à côté.
  if (p.vy < 0 && !p.bord && p.y <= Y_TABLE && p.y > Y_TABLE - .3) for (const t of TABLES) { const dx = p.x - t.x, dz = p.z - t.z, r = Math.hypot(dx, dz); if (r < R_TABLE + .3) { p.bord = true; p.vy = 1.9; p.vx = p.vx * .2 + dx / r * 1.5; p.vz = p.vz * .2 + dz / r * 1.5; return { quoi: 'bord' }; } }
  if (p.z < FACADE && p.y < 4 && p.x > -3.6 && p.x < 1.8) return { quoi: 'facade' };
  if (p.y <= .12) return { quoi: 'sol' };
  return null;
}
export function gain({ quoi, table, r = 1 }, serie, rebonds) {
  const b = quoi === 'toit' ? GAIN_TOIT : TABLES[table].gain; return b * (r < .25 ? 2 : 1) * (rebonds ? 2 : 1) * multiplicateur(serie);
}

// --- Dans la journée : une fois par soir, à partir du deuxième jour ---
export const GESTES = ['doigt', 'fronde'];
export const terrasseNeuve = () => ({ jour: 0, record: 0, geste: 'doigt' });
export function lireTerrasse(t) {
  const n = (x) => Number.isFinite(x) && x > 0 ? Math.floor(x) : 0; return { jour: n(t?.jour), record: n(t?.record), geste: GESTES.includes(t?.geste) ? t.geste : 'doigt' };
}
export const terrasseOuverte = (etat, jour) => etat.matin?.jour === jour && etat.matin.soir === 'terrasse' && etat.terrasse.jour < jour;
// Les points deviennent des pourboires, à la mesure du véhicule.
export const pourboires = (points, mult) => Math.min(200, Math.round(points / 10)) * mult;
// b : le bilan du soir, où les pourboires s'ajoutent.
export function encaisserTerrasse(etat, b, jour, points) {
  if (!terrasseOuverte(etat, jour)) return null;
  const montant = pourboires(points, rang(etat)), record = points > etat.terrasse.record;
  etat.terrasse.jour = jour; if (record) etat.terrasse.record = points;
  if (montant) { b.extras.push({ nom: 'Pourboires de la terrasse', montant }); b.net += montant; etat.argent += montant; etat.totaux.gains += montant; }
  return { montant, record };
}
