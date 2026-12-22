import { progresser } from './associe.js';
const PHASES = ['four', 'pate', 'service', 'nettoyage', 'bilan', 'boutique'];
export const phaseSuivante = (p) => PHASES[(PHASES.indexOf(p) + 1) % PHASES.length];
export const INGREDIENTS = 2.5, EMPLACEMENT = 15, PROPRE = .8;

// ratio : taille de la pâte par rapport au cercle visé.
export const resultatPate = (ratio) => ratio > 1.12 ? { nom: 'trouée', nb: 2 } : ratio >= .9 ? { nom: 'parfaite', nb: 5 } : { nom: 'petite', nb: 3 };

export function bilan(s) {
  const ingredients = s.enfournees * INGREDIENTS;
  return { recette: s.recette, ingredients, emplacement: EMPLACEMENT, net: s.recette - ingredients - EMPLACEMENT };
}
export function cloturer(etat, s, proprete) {
  const b = bilan(s);
  etat.argent = Math.max(0, etat.argent + b.net);
  etat.avis = [...etat.avis, ...s.avis].slice(-60);
  etat.sale = proprete < PROPRE;
  progresser(etat, s);
  etat.jour++;
  return b;
}
