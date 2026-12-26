// Toutes les pizzas du jeu. achat : prix de la recette en boutique (0 = connue dès le début).
export const RECETTES = {
  margherita: { nom: 'Margherita', prix: 8, achat: 0, ingredients: ['tomate', 'mozza', 'basilic'] },
  reine: { nom: 'Reine', prix: 10, achat: 0, ingredients: ['tomate', 'mozza', 'jambon', 'champignon'] },
  jardin: { nom: 'Forestière', prix: 9, achat: 0, ingredients: ['tomate', 'mozza', 'champignon', 'olive'] },
  napolitaine: { nom: 'Napolitaine', prix: 11, achat: 150, ingredients: ['tomate', 'mozza', 'anchois', 'olive'] },
  fromages: { nom: '4 fromages', prix: 12, achat: 220, ingredients: ['mozza', 'chevre', 'bleu', 'emmental'] },
  diavola: { nom: 'Diavola', prix: 12, achat: 260, ingredients: ['tomate', 'mozza', 'chorizo', 'poivron'] },
  hawaienne: { nom: 'Hawaïenne', prix: 12, achat: 300, ingredients: ['tomate', 'mozza', 'jambon', 'ananas'] },
  oceane: { nom: 'Océane', prix: 13, achat: 380, ingredients: ['tomate', 'mozza', 'thon', 'oignon'] },
  chevremiel: { nom: 'Chèvre-miel', prix: 14, achat: 450, ingredients: ['mozza', 'chevre', 'miel', 'roquette'] },
  carbonara: { nom: 'Carbonara', prix: 14, achat: 520, ingredients: ['creme', 'mozza', 'jambon', 'oeuf'] },
  nordique: { nom: 'Nordique', prix: 16, achat: 750, ingredients: ['creme', 'mozza', 'saumon', 'oignon'] },
  montagnarde: { nom: 'Montagnarde', prix: 16, achat: 900, ingredients: ['creme', 'emmental', 'patate', 'jambon'] },
  basquaise: { nom: 'Basquaise', prix: 17, achat: 1100, ingredients: ['tomate', 'emmental', 'chorizo', 'poivron', 'oignon'] },
  truffe: { nom: 'Truffe', prix: 21, achat: 1800, ingredients: ['creme', 'mozza', 'champignon', 'truffe', 'roquette'] },
  maison: { nom: 'La Maison', prix: 25, achat: 3000, ingredients: ['tomate', 'mozza', 'chorizo', 'oignon', 'oeuf', 'olive'] },
};
export const CARTE_MIN = 3, CARTE_MAX = 5;
export const DE_BASE = Object.keys(RECETTES).filter((r) => !RECETTES[r].achat);
export const connue = (etat, id) => DE_BASE.includes(id) || etat.recettes.includes(id) || (id === 'signature' && !!etat.signature);
export const carte = (etat) => etat.carte;

export function apprendre(etat, id) {
  const r = Object.hasOwn(RECETTES, id) && RECETTES[id];
  if (!r || connue(etat, id) || etat.argent < r.achat) return false;
  etat.argent -= r.achat; etat.recettes.push(id);
  if (etat.carte.length < CARTE_MAX) etat.carte.push(id);
  return true;
}
// Met ou retire une pizza de la carte du jour. Rend false si la carte serait trop courte ou trop longue.
export function basculer(etat, id) {
  if (!Object.hasOwn(RECETTES, id) || !connue(etat, id)) return false;
  if (etat.carte.includes(id)) { if (etat.carte.length <= CARTE_MIN) return false; etat.carte = etat.carte.filter((x) => x !== id); return true; }
  if (etat.carte.length >= CARTE_MAX) return false;
  etat.carte.push(id); return true;
}
export function reparerCarte(carte, recettes) {
  const ok = [...new Set(carte)].filter((r) => DE_BASE.includes(r) || recettes.includes(r)).slice(0, CARTE_MAX);
  for (const r of DE_BASE) if (ok.length < CARTE_MIN && !ok.includes(r)) ok.push(r);
  return ok;
}
