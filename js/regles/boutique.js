export const ARTICLES = {
  parasol: { nom: 'Parasol', prix: 120, effet: 'À l’ombre, les clients patientent 20 % de plus.' },
  robot: { nom: 'Robot laveur', prix: 180, effet: 'Il fait le ménage à ta place, tous les soirs.' },
  grandfour: { nom: 'Grand four', prix: 260, effet: 'Une place de plus au four, et de plus grandes pizzas : +2 € chacune.' },
  enseigne: { nom: 'Guirlande lumineuse', prix: 280, effet: '2 € de pourboire en plus par pizza parfaite.' },
};
export function acheter(etat, id) {
  const a = Object.hasOwn(ARTICLES, id) && ARTICLES[id];
  if (!a || etat.ameliorations.includes(id) || etat.argent < a.prix) return false;
  etat.argent -= a.prix; etat.ameliorations.push(id);
  return true;
}
