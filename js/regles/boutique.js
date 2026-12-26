import { VEHICULES, rang } from './vehicules.js';
// Du moins cher au plus cher. rang : véhicule minimum. avec : ce qu'il faut déjà avoir.
export const ARTICLES = {
  parasol: { nom: 'Parasol', prix: 120, effet: 'À l’ombre, les clients patientent 20 % de plus.' },
  combine: { nom: 'Téléphone sans fil', prix: 140, effet: 'Il sonne 15 secondes au lieu de 10 : tu rates moins d’appels.' },
  bocal: { nom: 'Bocal à pourboires', prix: 150, effet: 'Tous les 5 avis 5 étoiles, les clients y glissent 10 €.' },
  rouleau: { nom: 'Rouleau en marbre', prix: 160, effet: 'La pâte se déchire moins vite, et un pâton parfaitement abaissé donne 6 pâtes au lieu de 5.' },
  robot: { nom: 'Robot laveur', prix: 180, effet: 'Il fait le ménage à ta place, tous les soirs.' },
  pelle: { nom: 'Grande pelle', prix: 220, effet: 'Elle rattrape la première pizza cramée de la journée : elle ressort bien cuite.' },
  bacs: { nom: 'Bacs à ingrédients', prix: 240, effet: 'Tout est sous la main : le premier ingrédient oublié de la journée est pardonné.' },
  grandfour: { nom: 'Grand four', prix: 260, effet: 'Une place de plus au four, et de plus grandes pizzas : +2 € chacune.' },
  enseigne: { nom: 'Guirlande lumineuse', prix: 280, effet: '2 € de pourboire en plus par pizza parfaite.' },
  petrin: { nom: 'Presse à pâtons', prix: 320, effet: '3 pâtes prêtes de plus à l’ouverture. Abaisser prend 5 secondes au lieu de 8 et donne 4 pâtes au lieu de 3.' },
  isolation: { nom: 'Four isolé', prix: 600, effet: 'La zone verte dure plus longtemps, et chaque pizza bien cuite rapporte 1 € de plus.' },
  bruleur: { nom: 'Brûleur à gaz', prix: 700, rang: 2, effet: 'Le four est déjà brûlant le matin : plus besoin de l’allumer. En panne, il repart deux fois plus vite.' },
  frigo: { nom: 'Grand frigo', prix: 750, rang: 2, effet: 'Tu achètes en gros : 1,50 € d’ingrédients par pizza au lieu de 2,50 €.' },
  sacs: { nom: 'Grands sacs isothermes', prix: 850, rang: 2, avec: 'livreur', effet: 'Chaque livreur emporte 3 boîtes au lieu de 2, et une pizza livrée chaude rapporte 3 € de plus.' },
  oreillette: { nom: 'Oreillette', prix: 900, rang: 2, avec: 'associe', effet: 'Tu guides Mr.N à distance : moitié moins de gaffes, et il apprend deux fois plus vite.' },
  chauffe: { nom: 'Chauffe-boîtes', prix: 900, rang: 2, avec: 'livreur', effet: 'Les boîtes restent bien chaudes : les clients livrés patientent moitié plus longtemps.' },
  boissons: { nom: 'Frigo à boissons', prix: 1000, rang: 2, effet: 'Au comptoir, un client sur deux prend un soda : +2 €.' },
  radio: { nom: 'Vieille radio', prix: 1100, rang: 2, effet: 'La file se dandine en attendant : elle patiente 15 % de plus.' },
  fidelite: { nom: 'Carte de fidélité', prix: 1200, rang: 2, effet: 'Un tampon par pizza vendue. Toutes les 10 pizzas : +15 €. Les tampons se gardent d’un jour à l’autre.' },
  cafe: { nom: 'Machine à café', prix: 1300, rang: 2, effet: 'Quand l’attente s’allonge, un client du comptoir prend un café : +2 €, et il patiente 8 secondes de plus.' },
  vitrine: { nom: 'Vitrine à desserts', prix: 2400, rang: 4, effet: 'Au comptoir, un client content sur trois prend un tiramisu : +6 €.' },
  glaces: { nom: 'Machine à glaces', prix: 3200, rang: 4, effet: 'Au comptoir, chaque client content repart avec une glace : +3 €, et +6 € à la plage.' },
  tombola: { nom: 'Tombola du soir', prix: 4000, rang: 4, effet: 'Après chaque service, choisis une enveloppe. Il y a toujours un lot, parfois un très gros.' },
  borne: { nom: 'Borne de commande', prix: 4500, rang: 4, effet: 'Une commande de plus à la fois, et les clients du comptoir patientent 10 % de plus.' },
  gps: { nom: 'GPS des livreurs', prix: 5000, rang: 4, avec: 'livreur', effet: 'Plus de détours : les trajets sont 25 % plus rapides, et chaque pizza livrée rapporte 5 € de plus.' },
  rotatif: { nom: 'Four rotatif', prix: 6000, rang: 7, effet: 'La sole tourne : tout cuit 20 % plus vite, et chaque pizza rapporte 3 € de plus.' },
  etages: { nom: 'Four à deux étages', prix: 9000, rang: 7, effet: 'Une place de plus au four, et les pizzas cuites attendent 3 secondes de plus avant de brûler.' },
  cave: { nom: 'Cave à fromages', prix: 12000, rang: 7, effet: 'Des fromages affinés sur place : chaque pizza rapporte 8 € de plus.' },
  chefpetrin: { nom: 'Pétrin de chef', prix: 15000, rang: 7, effet: '10 pâtes de plus à l’ouverture, et une pâte si légère que chaque pizza rapporte 5 € de plus.' },
  cuivre: { nom: 'Four napolitain en cuivre', prix: 30000, rang: 7, effet: 'La pièce de prestige : chaque pizza notée 5 étoiles rapporte 12 € de plus.' },
};
// Ce qui manque pour pouvoir l'acheter, ou null.
export function manque(etat, id) {
  const a = ARTICLES[id];
  if (rang(etat) < (a.rang ?? 1)) return `Il te faut le ${Object.values(VEHICULES).find((v) => v.rang === a.rang).nom.toLowerCase()}.`;
  if (a.avec === 'livreur' && !etat.livreurs.length) return 'Embauche d’abord un livreur.';
  if (a.avec === 'associe' && !etat.associe) return 'Il te faut d’abord un associé.';
  return null;
}
export const ouvert = (etat, id) => Object.hasOwn(ARTICLES, id) && !manque(etat, id);
// Le matériel propre à un véhicule est-il au complet ?
export const auComplet = (etat, r) => Object.keys(ARTICLES).filter((id) => (ARTICLES[id].rang ?? 1) === r && !etat.ameliorations.includes(id)).length === 0;
// On ne montre que ce qui est accessible : la suite reste une surprise.
export const visible = (etat, id) => etat.ameliorations.includes(id) || ouvert(etat, id);
export function acheter(etat, id) {
  if (!ouvert(etat, id) || etat.ameliorations.includes(id) || etat.argent < ARTICLES[id].prix) return false;
  etat.argent -= ARTICLES[id].prix; etat.ameliorations.push(id);
  return true;
}
