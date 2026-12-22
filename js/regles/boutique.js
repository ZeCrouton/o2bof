import { moyenne } from './avis.js';
export const ARTICLES = {
  parasol: { nom: 'Parasol', prix: 120, effet: 'À l’ombre, les clients patientent 20 % de plus.' },
  fromages: { nom: 'Recette 4 fromages', prix: 160, effet: 'Une nouvelle pizza à 11 €.' },
  robot: { nom: 'Robot laveur', prix: 180, effet: 'Il fait le ménage à ta place, tous les soirs.' },
  grandfour: { nom: 'Grand four', prix: 260, effet: 'Une place de plus au four, et de plus grandes pizzas : +2 € chacune.' },
  enseigne: { nom: 'Guirlande lumineuse', prix: 280, effet: '2 € de pourboire en plus par pizza parfaite.' },
};
export const CAMION = { prix: 1800, note: 4.3, avis: 10 };

export function acheter(etat, id) {
  const a = Object.hasOwn(ARTICLES, id) && ARTICLES[id];
  if (!a || etat.ameliorations.includes(id) || etat.argent < a.prix) return false;
  etat.argent -= a.prix; etat.ameliorations.push(id);
  return true;
}
export function conditionsCamion(etat) {
  const m = moyenne(etat.avis);
  return [
    { texte: '4,3 de moyenne aux Avis Glouglou', ok: m !== null && m >= CAMION.note },
    { texte: '10 avis reçus', ok: etat.avis.length >= CAMION.avis },
    { texte: '1 800 € en caisse', ok: etat.argent >= CAMION.prix },
  ];
}
export function acheterCamion(etat) {
  if (etat.vehicule === 'camion' || !conditionsCamion(etat).every((c) => c.ok)) return false;
  etat.argent -= CAMION.prix; etat.vehicule = 'camion';
  return true;
}
