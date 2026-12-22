import { figer, reprendre } from './service.js';
import { progresser } from './associe.js';
const PHASES = ['four', 'pate', 'service', 'nettoyage', 'bilan', 'boutique'];
// Le robot laveur fait le ménage : on passe directement à la caisse.
export const phaseSuivante = (p, ameliorations = []) => p === 'service' && ameliorations.includes('robot') ? 'bilan' : PHASES[(PHASES.indexOf(p) + 1) % PHASES.length];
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

// --- Journée en cours, gardée en continu : fermer l'app ne fait rien perdre ---
const CLE_JOURNEE = 'o2bof.journee';
export function figerJournee(stockage, etat, { phase, matin, service = null, soir = null }) {
  try { stockage.setItem(CLE_JOURNEE, JSON.stringify({ v: 1, jour: etat.jour, phase, matin, service: service && figer(service), soir })); } catch { /* signalé par la sauvegarde principale */ }
}
export function lireJournee(stockage, etat) {
  try {
    const j = JSON.parse(stockage.getItem(CLE_JOURNEE));
    if (j?.v !== 1 || j.jour !== etat.jour || !['four', 'pate', 'service', 'nettoyage', 'bilan'].includes(j.phase)) return null;
    if (j.phase === 'bilan') return j.soir ? j : null;
    const service = j.service ? reprendre(etat, j.service) : null;
    if (!service && (j.phase === 'service' || j.phase === 'nettoyage')) return null;
    return { ...j, service };
  } catch { return null; }
}
export function oublierJournee(stockage) { try { stockage.removeItem(CLE_JOURNEE); } catch { /* rien à oublier */ } }
