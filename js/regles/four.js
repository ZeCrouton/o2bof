// Le chef au four : avec un associé expert, on échange les places. Lui garnit, toi tu cuis.
import { RECETTES } from './recettes.js';
import { PARFAITE, CRAMEE, etatCuisson } from './cuisson.js';
import { niveau, postes } from './associe.js';
import { enAttente, reservee } from './reservation.js';

export const FEU = { depart: 65, baisse: 4, buche: 25, bas: 45, haut: 75 };
const PREPA = 3, ATTENTE_MAX = 3, OUBLI = .05, FACE = 1.5, FOND = .5;

// Échanger les places n'a de sens que s'il tient le four.
export const peutRelayer = (etat) => postes(etat).includes('four') && niveau(etat.associe.xp.four) === 3;
export const ardeur = (feu) => feu > FEU.haut ? 1.4 : feu >= FEU.bas ? 1 : feu >= 15 ? .6 : .25;

// Il garnit les commandes dans l'ordre, et les pose en attente.
export function garnirPourToi(s, dt) {
  s.pretes = s.pretes.filter((p) => s.commandes.some((c) => c.id === p.id) || reservee(s, p.id));
  // La réservation passe devant quand tu le demandes, quand l'heure approche, ou quand la file est servie.
  const libre = (x) => !x.auFour && !s.pretes.some((p) => p.id === x.id), file = s.commandes.find(libre), resa = enAttente(s).find(libre), c = resa && (!file || s.reserve.vite || s.reserve.fin - s.t < 45) ? resa : file;
  if (!c || s.pretes.length >= Math.min(ATTENTE_MAX, s.pates)) { s.prepa = 0; return; }
  if ((s.prepa += dt) < PREPA) return;
  s.prepa = 0;
  const ingredients = [...RECETTES[c.recette].ingredients];
  if (s.alea() < OUBLI * (s.etat.ameliorations.includes('oreillette') ? .5 : 1)) ingredients.pop();
  s.pretes.push({ id: c.id, recette: c.recette, ingredients });
}

export function cuireAuFeu(s, dt) {
  s.feu = Math.max(0, s.feu - FEU.baisse * dt);
  if (s.panne) return;
  const v = dt * s.chaleur * ardeur(s.feu);
  for (const p of s.four) { if (!p) continue; p.faces[p.devant] += FACE * v; p.faces[1 - p.devant] += FOND * v; p.temps = (p.faces[0] + p.faces[1]) / 2; }
}

export function tourner(s, place) { const p = s.four[place]; if (!p?.faces) return false; p.devant = 1 - p.devant; return true; }
export function ajouterBuche(s) { if (!s.relais || s.fini) return false; s.feu = Math.min(100, s.feu + FEU.buche); return true; }

// La pizza vaut sa plus mauvaise moitié.
export function figure(p, cramee = CRAMEE) {
  const faces = p.faces ?? [p.temps, p.temps];
  return Math.max(...faces) > cramee + 1e-9 ? 'cramee' : Math.min(...faces) < PARFAITE ? 'crue' : etatCuisson(Math.min(...faces), cramee);
}
export const regulier = (p) => !!p.faces && Math.abs(p.faces[0] - p.faces[1]) <= 1;

export function etatPizza(p, cramee) {
  const devant = p.faces[p.devant], fond = p.faces[1 - p.devant];
  if (Math.max(devant, fond) > cramee) return 'cramee';
  if (Math.min(devant, fond) >= PARFAITE) return 'parfaite';
  return fond < PARFAITE && (devant - fond >= 3 || devant >= PARFAITE) ? 'tourne' : 'crue';
}
// Le prochain geste à faire au four, et le bouton à toucher.
export function conseil(s) {
  const etats = s.four.map((p) => p && etatPizza(p, s.cramee)), dit = (texte, cible = null) => ({ texte, cible });
  let i = etats.indexOf('cramee'); if (i >= 0) return dit(`Ça brûle : sors la pizza ${i + 1} !`, ['sortir', i]);
  i = etats.indexOf('parfaite'); if (i >= 0) return dit(`Pizza ${i + 1} cuite : sors-la !`, ['sortir', i]);
  i = etats.indexOf('tourne'); if (i >= 0) return dit(`Touche la pizza ${i + 1} pour la retourner`, ['tourner', i]);
  if (s.feu < FEU.bas) return dit('Le feu faiblit : ajoute une bûche', ['buche']);
  if (s.pretes.length && s.four.includes(null)) return dit('Une pizza est garnie : enfourne-la', ['enfourner', s.pretes[0].id]);
  if (!s.pates && !s.pretes.length) return dit('Plus de pâte : touche Abaisser', ['abaisser']);
  return dit(etats.some(Boolean) ? 'Ça cuit, surveille tes pizzas…' : 'Il garnit ta prochaine pizza…');
}
