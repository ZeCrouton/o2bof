import { moyenne } from './avis.js';
// rang : sert aussi à proportionner les récompenses.
export const VEHICULES = {
  roulotte: { nom: 'Roulotte', rang: 1, places: 2, max: 4, prix: 1 },
  camion: { nom: 'Petit camion', rang: 2, places: 3, max: 5, prix: 1.2, achat: 1800, note: 4, avis: 10, souple: [180, 20, 3.4], effet: '3 pizzas au four, une commande de plus à la fois, prix +20 %.' },
  gros: { nom: 'Gros camion', rang: 4, places: 4, max: 6, prix: 1.4, achat: 7000, note: 4.5, avis: 150, souple: [900, 50, 4], effet: '4 pizzas au four, prix +40 %, un nouvel endroit où t’installer… et une nouvelle façon de travailler.' },
  luxe: { nom: 'Camion de luxe', rang: 7, places: 4, max: 6, prix: 1.7, achat: 24000, note: 4.7, avis: 500, souple: [2000, 75, 4.3], effet: 'Prix +70 %, Mr.N tient deux postes à la fois, un nouvel endroit t’attend… et le chef pourra enfin s’exprimer.' },
};
export const LIEUX = {
  village: { nom: 'La place du village', court: 'Village', rang: 1, loyer: 15, foule: 1, patience: 1, prix: 1, appels: 1, effet: 'Tranquille et pas cher.' },
  plage: { nom: 'La plage', court: 'Plage', rang: 4, loyer: 70, foule: .82, patience: 1.05, prix: 1.08, appels: .75, effet: 'Plus de monde et plus de livraisons, prix +8 %.' },
  ville: { nom: 'La grande ville', court: 'Ville', rang: 7, loyer: 160, foule: .85, patience: .85, prix: 1.25, appels: .85, effet: 'Prix +25 %, mais les clients sont pressés.' },
};
const ORDRE = Object.keys(VEHICULES);
export const rang = (etat) => VEHICULES[etat.vehicule].rang;
export const suivant = (etat) => ORDRE[ORDRE.indexOf(etat.vehicule) + 1] ?? null;
const euros = (x) => `${x.toLocaleString('fr-FR').replace(/\s/g, ' ')} €`;
// Le vendeur s'adoucit avec le temps : passé un certain nombre d'avis, il demande une note un peu moins haute, jusqu'à un plancher.
export function noteDemandee(etat, v = VEHICULES[suivant(etat)]) { const [des, pas, plancher] = v.souple; return Math.max(plancher, Math.round((v.note - Math.max(0, Math.ceil((etat.totaux.avis - des) / pas)) * .1) * 10) / 10); }
export function conditions(etat) {
  const v = VEHICULES[suivant(etat)]; if (!v) return []; const note = noteDemandee(etat, v);
  const m = moyenne(etat.avis);
  return [
    { texte: `${String(note).replace('.', ',')} de moyenne aux Avis Glouglou${note < v.note ? ' (le vendeur a baissé ses exigences)' : ''}`, ok: m !== null && m >= note },
    { texte: `${v.avis} avis reçus (tu en as ${Math.min(v.avis, etat.totaux.avis)})`, ok: etat.totaux.avis >= v.avis },
    { texte: `${euros(v.achat)} en caisse`, ok: etat.argent >= v.achat },
  ];
}
// Où en est le joueur vers son prochain véhicule : ce qui manque, en clair, et l'avancement de 0 à 1 (celui de la condition la plus en retard).
export function avancee(etat) {
  const id = suivant(etat), v = VEHICULES[id]; if (!v) return null; const note = noteDemandee(etat, v), m = moyenne(etat.avis) ?? 0, borne = (x) => Math.max(0, Math.min(1, x)), manque = [];
  if (etat.argent < v.achat) manque.push(euros(Math.ceil(v.achat - etat.argent)));
  if (m < note) manque.push(m ? `${(Math.ceil((note - m) * 10 - 1e-9) / 10).toFixed(1).replace('.', ',')} étoile de moyenne` : 'de bons avis');
  if (etat.totaux.avis < v.avis) manque.push(`${v.avis - etat.totaux.avis} avis`);
  return { id, nom: v.nom, manque, u: manque.length ? Math.min(.99, borne(etat.argent / v.achat), borne((m - 2) / (note - 2)), borne(etat.totaux.avis / v.avis)) : 1 };
}
export function changerVehicule(etat) {
  const id = suivant(etat); if (!id || !conditions(etat).every((c) => c.ok)) return false;
  etat.argent -= VEHICULES[id].achat; etat.vehicule = id;
  if (id === 'luxe' && etat.associe && !etat.associe.second) etat.associe.second = etat.associe.poste === 'pate' ? 'telephone' : 'pate';
  for (const l of Object.keys(LIEUX)) if (LIEUX[l].rang === VEHICULES[id].rang) etat.lieu = l;
  return true;
}
export const lieuOuvert = (etat, l) => Object.hasOwn(LIEUX, l) && LIEUX[l].rang <= rang(etat);
export function sInstaller(etat, l) { if (!lieuOuvert(etat, l) || etat.lieu === l) return false; etat.lieu = l; return true; }
