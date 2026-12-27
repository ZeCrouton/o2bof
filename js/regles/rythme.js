// Le rythme des surprises : une seule par jour, jamais deux jours de suite. Un jour ordinaire doit rester la règle.
import { rang } from './vehicules.js';
const ECART = 2;
// poids : fréquence relative. des : premier jour. repos : jours au moins avant de revoir la même.
// oubli : au-delà de ces jours d'absence, elle passe devant les autres à la prochaine surprise.
const SORTES = {
  special: { poids: 22, des: 6, repos: 6, oubli: 40 },
  imprevu: { poids: 34, des: 4, repos: 0 },
  show: { poids: 22, des: 3, repos: 5, oubli: 14 },
  terrasse: { poids: 16, des: 2, repos: 5, oubli: 30 },
  descente: { poids: 12, des: 8, repos: 10, oubli: 50 },
};
// Avec le gros camion, les réservations s'ajoutent : les surprises s'espacent d'autant.
const chance = (etat) => rang(etat) >= 4 ? .36 : .62;
export const rythmeNeuf = () => ({ jour: 0, resa: 0, vus: {} });
const n0 = (x) => Number.isFinite(x) && x > 0 ? Math.floor(x) : 0;
export const lireRythme = (r) => ({ jour: n0(r?.jour), resa: n0(r?.resa), vus: Object.fromEntries(Object.keys(SORTES).filter((k) => n0(r?.vus?.[k])).map((k) => [k, n0(r.vus[k])])) });

// La surprise du jour, ou null. La toute première terrasse et le tout premier show arrivent à coup sûr.
export function tirerSurprise(etat, alea = Math.random) {
  const { jour, rythme: r } = etat; if (r.jour && jour - r.jour < ECART) return null;
  const libre = (k) => jour >= SORTES[k].des && !(r.vus[k] && jour - r.vus[k] < SORTES[k].repos);
  let sorte = ['terrasse', 'show'].find((k) => libre(k) && !r.vus[k] && !etat[k].jour);
  if (!sorte) {
    const l = Object.keys(SORTES).filter(libre); if (!l.length || alea() >= chance(etat)) return null;
    // La plus en retard d'abord ; sinon, au hasard.
    const retard = (k) => SORTES[k].oubli ? (jour - (r.vus[k] ?? etat[k]?.jour ?? 0)) / SORTES[k].oubli : 0;
    sorte = l.filter((k) => retard(k) >= 1).sort((a, b) => retard(b) - retard(a))[0];
    if (!sorte) { let x = alea() * l.reduce((t, k) => t + SORTES[k].poids, 0); sorte = l.find((k) => (x -= SORTES[k].poids) < 0) ?? l.at(-1); }
  }
  r.jour = jour; r.vus[sorte] = jour; return sorte;
}
// Une réservation n'arrive que les jours sans surprise, et pas deux jours de suite.
export const placeResa = (etat, sorte) => !sorte && !(etat.rythme.resa && etat.jour - etat.rythme.resa < ECART);
