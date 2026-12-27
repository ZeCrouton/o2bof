// Les coups de main : ils facilitent le service contre une part de la recette du soir. Se jettent et se rachètent à volonté.
// taux : part de la recette retenue chaque soir. garniture : ne sert que si c'est toi qui garnis.
export const AIDES = {
  antiseche: { nom: 'Antisèche', prix: 60, taux: .05, garniture: true, effet: 'Les ingrédients à mettre sur la pizza sont entourés.' },
  olives: { nom: 'Olives offertes', prix: 60, taux: .06, effet: 'Au comptoir, les clients patientent 25 % de plus.' },
  repondeur: { nom: 'Répondeur', prix: 80, taux: .04, effet: 'Il prend les commandes par téléphone à ta place.' },
  minuteur: { nom: 'Minuteur', prix: 80, taux: .06, effet: 'Il sonne quand une pizza est cuite, et elle met 3 secondes de plus à brûler.' },
  base: { nom: 'Sauce et mozza déjà posées', prix: 100, taux: .08, garniture: true, effet: 'La tomate et la mozza sont déjà sur la pâte quand la recette en demande.' },
  patons: { nom: 'Pâtons du grossiste', prix: 100, taux: .08, effet: 'Tu ne manques jamais de pâte pendant le service.' },
};
export const PATONS = 8, REPONSE = 1.5, OLIVES = 1.25, SURSIS = 3;
const BASE = ['tomate', 'mozza'];
export const lireAides = (l) => Array.isArray(l) ? [...new Set(l)].filter((id) => typeof id === 'string' && Object.hasOwn(AIDES, id)) : [];
export function prendreAide(etat, id) {
  if (!Object.hasOwn(AIDES, id) || etat.aides.includes(id) || etat.argent < AIDES[id].prix) return false;
  etat.argent -= AIDES[id].prix; etat.aides.push(id); return true;
}
export function jeterAide(etat, id) {
  if (!etat.aides.includes(id)) return false;
  etat.aides = etat.aides.filter((x) => x !== id); return true;
}
// Celles qui servent aujourd'hui : quand Mr.N garnit, l'antisèche et la base ne servent à rien, donc ne coûtent rien.
export const aidesDuJour = (etat, relais) => (etat.aides ?? []).filter((id) => !(relais && AIDES[id].garniture));
export const retenues = (s) => (s.aides ?? []).map((id) => ({ nom: AIDES[id].nom, montant: -Math.round(s.recette * AIDES[id].taux) })).filter((x) => x.montant < 0);
export const tauxTotal = (aides) => Math.round(aides.reduce((x, id) => x + AIDES[id].taux, 0) * 100);
// Ce qui est déjà sur la pâte quand on prend une commande.
export const dejaPose = (s, ingredients) => s.aides?.includes('base') ? ingredients.filter((i) => BASE.includes(i)) : [];
