import { figer, reprendre } from './service.js';
import { progresser } from './associe.js';
import { LIEUX, rang } from './vehicules.js';
import { tirerImprevu, soiree } from './imprevus.js';
import { tirerSpeciale, verdict } from './speciales.js';
import { tirerSurprise, placeResa } from './rythme.js';
import { tirerLot } from './tombola.js';
import { tirerReservation, bilanReserve } from './reservation.js';
import { retenues } from './aides.js';
import { possede } from './deco.js';
import { tirerDefi, valeurDefi, texteDefi, decerner, donnerDeco } from './succes.js';
const PHASES = ['four', 'pate', 'service', 'nettoyage', 'bilan', 'boutique'];
// Le robot laveur fait le ménage : on passe directement à la caisse.
export const phaseSuivante = (p, ameliorations = []) => p === 'service' && ameliorations.includes('robot') ? 'bilan' : PHASES[(PHASES.indexOf(p) + 1) % PHASES.length];
// Avec le brûleur à gaz, le four est déjà chaud : la journée commence par la pâte.
export const premierePhase = (ameliorations) => ameliorations.includes('bruleur') ? 'pate' : 'four';
export const INGREDIENTS = 2.5, EN_GROS = 1.5, EMPLACEMENT = 15, PROPRE = .8;

// ratio : taille de la pâte par rapport au cercle visé.

// Chaque matin, un défi et parfois une surprise. Rend false si c'est déjà fait.
export function preparerMatin(etat, alea = Math.random) {
  if (etat.matin?.jour === etat.jour) return false;
  const sorte = tirerSurprise(etat, alea), special = sorte === 'special' ? tirerSpeciale(etat, alea) : null, imprevu = sorte === 'imprevu' ? tirerImprevu(etat, alea) : null, defi = tirerDefi(etat, alea);
  if (special) etat.speciale = { jour: etat.jour, id: special };
  if (imprevu) etat.derniers = [...etat.derniers, imprevu].slice(-3);
  etat.matin = { jour: etat.jour, imprevu, defi, ...(special && { special }) };
  if (sorte === 'show') { etat.matin.show = 'pret'; etat.show.jour = etat.jour; }
  if (sorte === 'terrasse' || sorte === 'descente') etat.matin.soir = sorte; // gardé secret jusqu'au soir
  const resa = placeResa(etat, sorte) ? tirerReservation(etat, alea) : null; if (resa) { etat.matin.resa = resa; etat.rythme.resa = etat.jour; }
  return true;
}

export function bilan(s, lieu = 'village', ameliorations = []) {
  const ingredients = s.enfournees * (ameliorations.includes('frigo') ? EN_GROS : INGREDIENTS), emplacement = LIEUX[lieu].loyer;
  return { recette: s.recette, ingredients, emplacement, extras: [], net: s.recette - ingredients - emplacement };
}
export function cloturer(etat, s, proprete) {
  const b = bilan(s, etat.lieu, etat.ameliorations), t = etat.totaux, d = etat.matin?.jour === etat.jour ? etat.matin.defi : null, st = s.stats, vrais = s.avis.length;
  if (s.imprevu) b.extras.push(...soiree(s, rang(etat), proprete < PROPRE));
  const v = verdict(s, rang(etat));
  if (v) { if (v.gagne) b.extras.push({ nom: v.titre, montant: v.montant }); const neuf = v.gagne && !possede(etat, 'tablier', v.tablier); if (neuf) donnerDeco(etat, `tablier.${v.tablier}`); b.special = { ...v, tablier: neuf ? v.tablier : null }; }
  if (d && st) { const v = valeurDefi(d, s); b.defi = { texte: texteDefi(d), valeur: v, but: d.but, reussi: v >= d.but }; if (b.defi.reussi) { b.extras.push({ nom: 'Défi réussi', montant: d.gain }); t.defis++; } }
  const resa = bilanReserve(s); if (resa) { b.resa = resa; if (resa.resultat !== 'mal') t.reservations++; }
  if (st) t.signatures += st.recettes.signature ?? 0;
  if (s.imprevu?.id === 'faux') b.signalements = 2;
  if (s.imprevu?.id === 'critique') b.critique = s.imprevu.note ?? null;
  if (etat.ameliorations.includes('tombola')) b.tombola = tirerLot(etat, s.alea);
  if (etat.ameliorations.includes('fidelite') && Number.isFinite(s.tampons)) etat.tampons = b.tampons = s.tampons;
  b.extras.push(...retenues(s));
  b.net += b.extras.reduce((x, y) => x + y.montant, 0);
  etat.argent = Math.max(0, etat.argent + b.net);
  etat.avis = [...etat.avis, ...s.avis].slice(-100);
  etat.sale = b.sale = proprete < PROPRE;
  progresser(etat, s);
  t.jours++; t.avis += vrais; t.pizzas += s.ventes; t.gains += Math.max(0, s.recette); t.meilleur = Math.max(t.meilleur, s.recette);
  if (st) { t.parfaites += st.parfaites; t.livrees += st.livrees; t.serie = Math.max(t.serie, st.serieMax); if (!s.partis && !st.rates && s.ventes >= 5) t.sansDepart++; }
  if (b.critique === 5) t.critiques++;
  etat.jour++;
  b.trophees = decerner(etat);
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
