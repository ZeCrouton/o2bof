// La pizza signature, avec le camion de luxe : le joueur la compose, la nomme, et la met à sa carte.
import { RECETTES, CARTE_MAX } from './recettes.js';
import { rang } from './vehicules.js';
export const SIGNATURE = 'signature', MIN = 3, MAX = 6, LONG = 18, PRIX_MAX = 30;
const VALEUR = { tomate: 1, mozza: 1, basilic: 1, jambon: 1, champignon: 1, olive: 1, creme: 1, oignon: 1, patate: 1, poivron: 2, ananas: 2, oeuf: 2, thon: 2, anchois: 2, chorizo: 2, roquette: 2, emmental: 2, miel: 2, chevre: 3, bleu: 3, saumon: 4, truffe: 6 };
export const TOUS = Object.keys(VALEUR);
// Les beaux accords se découvrent en essayant : +2 € chacun, trois au plus.
export const ACCORDS = [['tomate', 'basilic'], ['jambon', 'champignon'], ['jambon', 'ananas'], ['chevre', 'miel'], ['bleu', 'miel'], ['creme', 'saumon'], ['champignon', 'truffe'], ['roquette', 'truffe'], ['chorizo', 'poivron'], ['emmental', 'patate'], ['thon', 'oignon'], ['anchois', 'olive'], ['creme', 'oeuf']];
export const accords = (l) => ACCORDS.filter((p) => p.every((i) => l.includes(i)));
export const prixSignature = (l) => Math.min(PRIX_MAX, 10 + l.reduce((x, i) => x + (VALEUR[i] ?? 0), 0) + 2 * Math.min(3, accords(l).length));
export const IDEES = ['La Mamma Mia', 'La Vésuve', 'La Belle Roulotte', 'La Bouche en feu', 'La Sieste', 'La Tonio pleure', 'La Dolce Pizza', 'La Croûte en or'];
// Lettres, chiffres et ponctuation simple : le nom s'affiche partout.
export const nettoyerNom = (t) => String(t ?? '').replace(/'/g, '’').replace(/[^\p{L}\p{N} ’!.-]/gu, '').replace(/\s+/g, ' ').trim().slice(0, LONG).trim();
export const signatureOuverte = (etat) => rang(etat) >= 7;
export function lireSignature(x) {
  if (!x || !Array.isArray(x.ingredients)) return null; const nom = nettoyerNom(x.nom), l = [...new Set(x.ingredients)].filter((i) => TOUS.includes(i));
  return nom && l.length >= MIN && l.length <= MAX ? { nom, ingredients: l } : null;
}
// Rend la recette connue de tout le jeu, ou la retire.
export function installerSignature(etat) { if (etat.signature) RECETTES[SIGNATURE] = { nom: etat.signature.nom, prix: prixSignature(etat.signature.ingredients), achat: 0, ingredients: [...etat.signature.ingredients] }; else delete RECETTES[SIGNATURE]; }
export function creerSignature(etat, x) {
  const n = signatureOuverte(etat) && lireSignature(x); if (!n) return false; const neuve = !etat.signature;
  etat.signature = n; installerSignature(etat); if (neuve && etat.carte.length < CARTE_MAX) etat.carte.push(SIGNATURE); return true;
}
