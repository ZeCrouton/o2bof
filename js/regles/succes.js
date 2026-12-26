// Défis du jour, trophées et cadeaux.
import { rang } from './vehicules.js';
import { RECETTES, DE_BASE } from './recettes.js';
import { auComplet } from './boutique.js';
import { RUBRIQUES, OBJETS } from './deco.js';
export const totauxNeufs = () => ({ jours: 0, avis: 0, pizzas: 0, parfaites: 0, livrees: 0, gains: 0, defis: 0, faux: 0, critiques: 0, sansDepart: 0, meilleur: 0, serie: 0, reservations: 0, signatures: 0 });

// --- Défi du jour ---
const accord = (n, mot) => `${n} ${mot}${n > 1 ? 's' : ''}`;
export const DEFIS = {
  parfaites: { but: (e) => 6 + rang(e) * 2, texte: (n) => `Obtiens ${accord(n, 'avis')} 5 étoiles`.replace('aviss', 'avis'), valeur: (s) => s.stats.parfaites },
  ventes: { but: (e) => 14 + rang(e) * 2, texte: (n) => `Vends ${accord(n, 'pizza')}`, valeur: (s) => s.ventes },
  rapides: { but: (e) => 4 + rang(e), texte: (n) => `Sers ${accord(n, 'client')} en moins de 20 secondes`, valeur: (s) => s.stats.rapides },
  serie: { but: (e) => 4 + rang(e), texte: (n) => `Enchaîne ${n} avis 5 étoiles d’affilée`, valeur: (s) => s.stats.serieMax },
  fidele: { but: () => 1, texte: () => 'Ne laisse partir aucun client', valeur: (s) => s.partis || s.stats.rates ? 0 : 1 },
  cuisson: { but: () => 1, texte: () => 'Ne brûle aucune pizza (10 vendues au moins)', valeur: (s) => !s.stats.cramees && s.ventes >= 10 ? 1 : 0 },
  recette: { but: (e) => 4 + Math.floor(rang(e) / 2), texte: (n, r) => r === 'signature' ? `Vends ${n} fois ta pizza signature` : `Vends ${n} fois la ${RECETTES[r].nom}`, valeur: (s, r) => s.stats.recettes[r] ?? 0 },
  livrees: { but: (e) => 4 + Math.floor(rang(e) / 2), texte: (n) => `Livre ${accord(n, 'pizza')}`, valeur: (s) => s.stats.livrees, si: (e) => e.livreurs.length > 0 },
};
export const statsNeuves = () => ({ parfaites: 0, rapides: 0, serie: 0, serieMax: 0, cramees: 0, livrees: 0, rates: 0, recettes: {} });
export function noterVente(s, c, { avis, cuisson, recette, livreur }) {
  const t = s.stats; if (avis.note === 5) { t.parfaites++; t.serie++; t.serieMax = Math.max(t.serieMax, t.serie); } else t.serie = 0;
  if (c.attente < 20) t.rapides++; if (cuisson === 'cramee') t.cramees++; if (livreur) t.livrees++; t.recettes[recette] = (t.recettes[recette] ?? 0) + 1;
}
export function tirerDefi(etat, alea = Math.random) {
  const l = Object.keys(DEFIS).filter((d) => d !== etat.matin?.defi?.id && (DEFIS[d].si?.(etat) ?? true)), id = l[Math.min(l.length - 1, Math.floor(alea() * l.length))];
  const r = id === 'recette' ? etat.carte[Math.min(etat.carte.length - 1, Math.floor(alea() * etat.carte.length))] : null;
  return { id, but: DEFIS[id].but(etat), r, gain: 40 * rang(etat) };
}
export const texteDefi = (d) => DEFIS[d.id].texte(d.but, d.r);
export const valeurDefi = (d, s) => Math.min(d.but, DEFIS[d.id].valeur(s, d.r));

// --- Trophées ---
const t = (nom, texte, but, valeur, gain) => ({ nom, texte, but, valeur, gain });
export const TROPHEES = {
  premiere: t('Première fournée', 'Vends ta première pizza', 1, (e) => e.totaux.pizzas, 30),
  cent: t('Bras de fer', 'Vends 100 pizzas', 100, (e) => e.totaux.pizzas, 150),
  cinqcents: t('Machine à pizzas', 'Vends 500 pizzas', 500, (e) => e.totaux.pizzas, 'tete.viking'),
  deuxmille: t('Légende du four', 'Vends 2 000 pizzas', 2000, (e) => e.totaux.pizzas, 'objets.coupe'),
  etoile: t('Bien noté', 'Reçois 50 avis 5 étoiles', 50, (e) => e.totaux.parfaites, 150),
  galaxie: t('Pluie d’étoiles', 'Reçois 300 avis 5 étoiles', 300, (e) => e.totaux.parfaites, 'tablier.etoiles'),
  constellation: t('Voie lactée', 'Reçois 1 000 avis 5 étoiles', 1000, (e) => e.totaux.parfaites, 'store.galaxie'),
  serie: t('Sans faute', 'Enchaîne 15 avis 5 étoiles dans une journée', 15, (e) => e.totaux.serie, 'tete.laurier'),
  semaine: t('Une semaine au four', 'Termine 7 journées', 7, (e) => e.totaux.jours, 100),
  mois: t('Habitué du fournil', 'Termine 30 journées', 30, (e) => e.totaux.jours, 500),
  centjours: t('Cent jours', 'Termine 100 journées', 100, (e) => e.totaux.jours, 'peinture.rosegold'),
  personne: t('Tout le monde est servi', 'Termine 10 journées sans perdre un client', 10, (e) => e.totaux.sansDepart, 300),
  mille: t('Belle journée', 'Encaisse 1 000 € en une journée', 1000, (e) => e.totaux.meilleur, 200),
  jackpot: t('Jackpot', 'Encaisse 2 500 € en une journée', 2500, (e) => e.totaux.meilleur, 1000),
  fortune: t('Roi du pétrole… d’olive', 'Gagne 50 000 € en tout', 50000, (e) => e.totaux.gains, 'enseigne.arcade'),
  livreur: t('À domicile', 'Livre 50 pizzas', 50, (e) => e.totaux.livrees, 200),
  facteur: t('Tout le quartier', 'Livre 300 pizzas', 300, (e) => e.totaux.livrees, 'objets.fusee'),
  carte: t('Curieux', 'Apprends 4 recettes', 4, (e) => e.recettes.length, 200),
  chef: t('Grand livre des pizzas', 'Apprends toutes les recettes', Object.keys(RECETTES).length - DE_BASE.length, (e) => e.recettes.length, 'objets.livre'),
  critique: t('Dans le guide', 'Obtiens 5 étoiles d’un critique', 1, (e) => e.totaux.critiques, 250),
  detective: t('Détective', 'Démasque 6 faux avis', 6, (e) => e.totaux.faux, 'tete.detective'),
  defis: t('Joueur', 'Réussis 10 défis', 10, (e) => e.totaux.defis, 300),
  champion: t('Champion', 'Réussis 50 défis', 50, (e) => e.totaux.defis, 'tablier.champion'),
  bronze: t('Pilote de bronze', 'Marque 900 points dans la descente', 900, (e) => e.descente.record, 'tete.pilote'),
  argent: t('Pilote d’argent', 'Marque 1 600 points dans la descente', 1600, (e) => e.descente.record, 'motif.brasier'),
  or: t('Pilote d’or', 'Marque 2 300 points dans la descente', 2300, (e) => e.descente.record, 'objets.foin'),
  outille: t('Roulotte tout équipée', 'Achète tout le matériel de la roulotte', 1, (e) => +auComplet(e, 1), 'objets.moulin'),
  equipe: t('Petit camion tout équipé', 'Achète tout le matériel du petit camion', 1, (e) => +auComplet(e, 2), 'objets.pise'),
  complet: t('Gros camion tout équipé', 'Achète tout le matériel du gros camion', 1, (e) => +auComplet(e, 4), 'objets.dindon'),
  palace: t('Camion de luxe tout équipé', 'Achète tout le matériel du camion de luxe', 1, (e) => +auComplet(e, 7), 'objets.volcan'),
  traiteur: t('Traiteur du quartier', 'Honore 10 réservations', 10, (e) => e.totaux.reservations, 1000),
  createur: t('Ma pizza à moi', 'Vends 100 pizzas signature', 100, (e) => e.totaux.signatures, 2000),
  luxe: t('Le grand luxe', 'Achète le camion de luxe', 7, (e) => rang(e), 'objets.licorne'),
};
// Un trophée qui dévoilerait une évolution du jeu reste secret jusqu'à ce que le joueur l'ait découverte.
const pente = (e) => e.descente.record > 0;
const SECRETS = { traiteur: (e) => rang(e) >= 4, createur: (e) => rang(e) >= 7, complet: (e) => rang(e) >= 4, palace: (e) => rang(e) >= 7, equipe: (e) => rang(e) >= 2, bronze: pente, argent: pente, or: pente, livreur: (e) => e.livreurs.length, facteur: (e) => e.livreurs.length, luxe: (e) => rang(e) >= 4, critique: (e) => e.jour >= 4, detective: (e) => e.jour >= 4 };
export const secret = (etat, id) => !etat.trophees.includes(id) && !!SECRETS[id] && !SECRETS[id](etat);
// Les lots de la descente : on sait qu'il y en a un, jamais lequel.
export const RESERVES = new Set(['tete.pilote', 'motif.brasier', 'objets.foin']);
export const progres = (etat, id) => Math.min(TROPHEES[id].but, Math.floor(TROPHEES[id].valeur(etat)));
export const donnerDeco = (etat, cle) => { if (!etat.deco.achats.includes(cle)) etat.deco = { ...etat.deco, achats: [...etat.deco.achats, cle] }; };
export const nomDeco = (cle) => { const [r, id] = cle.split('.'); const x = (r === 'objets' ? OBJETS : RUBRIQUES[r].modeles)[id].nom; return ['objets', 'tete'].includes(r) ? x : `${RUBRIQUES[r].nom} ${x.toLowerCase()}`; };
// Donne les trophées mérités et leurs récompenses. Rend les nouveaux.
export function decerner(etat) {
  const n = Object.keys(TROPHEES).filter((id) => !etat.trophees.includes(id) && progres(etat, id) >= TROPHEES[id].but);
  for (const id of n) { etat.trophees.push(id); const g = TROPHEES[id].gain; if (typeof g === 'number') etat.argent += g; else donnerDeco(etat, g); }
  return n;
}
export const tropheeDe = (cle) => Object.keys(TROPHEES).find((id) => TROPHEES[id].gain === cle) ?? null;

// --- Cadeau du jour, à la vraie date. Un jour manqué ne remet rien à zéro. ---
const PALIERS = [40, 60, 80, 100, 130, 170, 0], SURPRISES = ['tete.antenne', 'objets.soucoupe', 'tablier.arlequin'];
export const cadeauPret = (etat, date) => !!date && etat.cadeau.date !== date;
export function prochainCadeau(etat) {
  const palier = etat.cadeau.n % 7, deco = SURPRISES.find((c) => !etat.deco.achats.includes(c));
  return { palier: palier + 1, deco: palier === 6 && deco ? deco : null, euros: palier === 6 ? (deco ? 0 : 400 * rang(etat)) : PALIERS[palier] * rang(etat) };
}
export function ouvrirCadeau(etat, date) {
  if (!cadeauPret(etat, date)) return null;
  const c = prochainCadeau(etat); etat.cadeau = { date, n: etat.cadeau.n + 1 }; etat.argent += c.euros; if (c.deco) donnerDeco(etat, c.deco);
  return c;
}
