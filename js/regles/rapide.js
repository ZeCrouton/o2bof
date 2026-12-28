// La partie rapide : un service qui commence tout de suite et s'accélère. Trois clients partis sans pizza, et c'est fini.
// Rien n'est acheté ni gagné pour l'Histoire. L'état est du JSON simple : une partie quittée reprend où elle en était.
import { RECETTES } from './recettes.js';
import { CLIENTS } from './textes.js';
import { surprisesNeuves, avancerSurprises, marquer, photographiee, bonusDe, lireSurprises, lireBonus, CALME } from './surprises.js';
export const VIES = 3, PLACES = 3, SERIE = 5, PILE = .8, REPIT = 1.4, DEPART = 1.1, CLE_RECORD = 'o2bof.rapide.service', CLE_POINTS = 'o2bof.rapide.points', CLE_PARTIE = 'o2bof.rapide.encours';
// Les bacs arrivent au fil des clients servis ; une recette ne sort que si tous ses bacs sont là.
export const BACS = [['tomate', 0], ['mozza', 0], ['basilic', 0], ['jambon', 0], ['champignon', 0], ['olive', 5], ['ananas', 9], ['chorizo', 14], ['poivron', 14], ['anchois', 20]];
export const CARTE = ['margherita', 'reine', 'jardin', 'hawaienne', 'diavola', 'napolitaine'];
export const bacsA = (n) => BACS.filter(([, a]) => a <= n).map(([i]) => i);
export const carteA = (n) => { const b = bacsA(n); return CARTE.filter((r) => RECETTES[r].ingredients.every((i) => b.includes(i))); };

// Tout dépend du nombre de clients servis : chacun joue à son rythme.
export const patience = (n) => Math.max(7, 28 - n * .7);
export const intervalle = (n) => Math.max(1, 6.5 - n * .19);
export const attente = (n) => n < 2 ? 1 : n < 6 ? 2 : PLACES;
export const cuisson = (n) => { const or = Math.max(2.8, 4 - n * .035); return { or, brule: or + Math.max(2.2, 3.4 - n * .035) }; };
const PIGEON = [16, 24], VOL = 2.4;

// Les points : la recette (la plus chère rapporte le plus), la vitesse, et « Pile ! », le tout multiplié.
// Cinq « Pile ! » font monter le multiplicateur ; une pizza cramée ou un client parti le fait redescendre d'un cran.
export const MULTI = 5, BONUS_PILE = 50, BONUS_VITE = 50;
export const gain = (recette, urgence, pile, multi) => (RECETTES[recette].prix * 10 + Math.round((1 - Math.min(1, urgence)) * BONUS_VITE / 5) * 5 + (pile ? BONUS_PILE : 0)) * multi;
export const RANGS = [[0, 'Apprenti'], [800, 'Commis'], [2000, 'Pizzaiolo'], [4000, 'Maestro'], [8000, 'Patron'], [16000, 'Star'], [32000, 'Légende']];
export const rangDe = (n) => RANGS.reduce((a, [seuil], i) => n >= seuil ? i : a, 0);
// Le prochain but : le rang suivant ou le record, selon ce qui est le plus proche. null quand il ne reste plus que toi.
export function but(points, record) { const l = RANGS.filter(([x]) => x > points).map(([x, nom]) => ({ points: x, nom })); if (record > points) l.push({ points: record, nom: 'Ton record', record: true }); return l.sort((a, b) => a.points - b.points)[0] ?? null; }

export const creerPartie = () => ({ v: 1, t: 0, servis: 0, vies: VIES, serie: 0, points: 0, multi: 1, multiMax: 1, id: 0, clients: [], pizza: [], fours: [null, null, null], prochaine: .5, recents: [], venus: [], tablee: null, pigeon: null, prochainPigeon: 14, quitte: [-9, -9, -9], piles: 0, cramees: 0, surprise: surprisesNeuves(), bonus: null, palier: 0, dernier: null, fini: false, ev: [] });
const un = (l, alea) => l[Math.min(l.length - 1, Math.floor(alea() * l.length))];
const ensemble = (a, b) => a.length === b.length && a.every((i) => b.includes(i));
// La recette que forme exactement la garniture posée, ou null.
export const recetteDe = (ingredients) => CARTE.find((r) => ensemble(RECETTES[r].ingredients, ingredients)) ?? null;
// Les commandes que rien ne couvre encore, de la plus pressée à la plus calme.
export const urgence = (c) => c.attente / c.patience;
export function aFaire(s) { const l = [...s.clients].sort((a, b) => urgence(b) - urgence(a)); for (const f of s.fours) if (f) { const i = l.findIndex((c) => c.recette === f.recette); if (i >= 0) l.splice(i, 1); } return l; }
// Une commande où ce qui est déjà posé convient.
export const convient = (s, c) => s.pizza.every((i) => RECETTES[c.recette].ingredients.includes(i));

// Une place n'est reprise qu'une fois l'ancien client écarté du comptoir.
const placeLibre = (s) => [1, 0, 2].find((p) => s.t - s.quitte[p] >= DEPART && !s.clients.some((c) => c.place === p));
function arrive(s, alea) {
  const place = placeLibre(s), carte = carteA(s.servis);
  let recette;
  if (s.tablee) { recette = s.tablee.recette; if (--s.tablee.reste <= 0) s.tablee = null; }
  else if (s.id === 0) recette = 'margherita';
  else { // Une recette toute neuve est commandée sans tarder, et jamais trois fois la même d'affilée.
    const neuve = carte.find((r) => !s.venus.includes(r)), choix = carte.filter((r) => !(s.recents.length > 1 && s.recents.every((x) => x === r)));
    recette = neuve ?? un(choix, alea);
  }
  if (!s.venus.includes(recette)) s.venus.push(recette);
  s.recents = [...s.recents, recette].slice(-2);
  const noms = CLIENTS.filter((n) => !s.clients.some((c) => c.nom === n) && n !== s.dernier?.nom), c = { id: ++s.id, nom: un(noms, alea), place, recette, attente: 0, patience: patience(s.servis) };
  s.clients.push(marquer(s, c)); s.ev.push({ type: 'arrive', c });
}
export function avancer(s, dt, alea = Math.random) {
  if (s.fini || !(dt > 0)) return; dt = Math.min(dt, .1); s.t += dt; avancerSurprises(s, dt, alea);
  const libre = s.clients.length < (s.tablee ? PLACES : attente(s.servis)) && placeLibre(s) !== undefined;
  if ((s.prochaine -= dt * (s.clients.length ? 1 : 3)) <= 0 && libre) { arrive(s, alea); s.prochaine = s.tablee ? .5 : intervalle(s.servis) * (.85 + .3 * alea()); }
  for (const c of [...s.clients]) if ((c.attente += c.journal ? dt * CALME : dt) > c.patience) { s.clients.splice(s.clients.indexOf(c), 1); s.quitte[c.place] = s.t; s.vies--; s.multi = Math.max(1, s.multi - 1); s.dernier = { nom: c.nom, recette: c.recette, secondes: Math.round(c.attente) }; s.ev.push({ type: 'parti', c }); if (s.vies <= 0) { s.fini = true; s.ev.push({ type: 'fin' }); return; } }
  s.fours.forEach((f, i) => {
    if (!f) return; const avant = f.t; f.t += dt;
    if (avant < f.or && f.t >= f.or) s.ev.push({ type: 'doree', four: i });
    if (avant < f.brule && f.t >= f.brule) s.ev.push({ type: 'fume', four: i });
    if (f.t >= f.brule + REPIT) { s.fours[i] = null; s.cramees++; s.serie = 0; s.multi = Math.max(1, s.multi - 1); s.ev.push({ type: 'cramee', four: i }); }
  });
  if (s.pigeon) { if ((s.pigeon.reste -= dt) <= 0) { const vole = s.pizza.length ? s.pizza.pop() : null; s.pigeon = null; s.ev.push({ type: 'vole', ingredient: vole }); } }
  else if (s.servis >= 7 && (s.prochainPigeon -= dt) <= 0 && s.pizza.length) { s.pigeon = { reste: VOL }; s.prochainPigeon = PIGEON[0] + (PIGEON[1] - PIGEON[0]) * alea(); s.ev.push({ type: 'pigeon' }); }
}
export function chasser(s) { if (!s.pigeon) return false; s.pigeon = null; return true; }
// Pose un ingrédient, ou l'enlève s'il y est déjà.
export function poser(s, i) {
  if (s.fini || !bacsA(s.servis).includes(i)) return null;
  if (s.pizza.includes(i)) { s.pizza = s.pizza.filter((x) => x !== i); return 'ote'; }
  s.pizza.push(i); return 'mis';
}
// Rend la place prise, ou la raison du refus : 'garniture', 'plein'. voulu : le four visé, sinon le plus proche libre.
export function enfourner(s, voulu = 1) {
  if (s.fini) return 'fini'; const recette = recetteDe(s.pizza); if (!recette) return 'garniture';
  const four = [0, 1, 2].filter((i) => !s.fours[i]).sort((a, b) => Math.abs(a - voulu) - Math.abs(b - voulu))[0]; if (four === undefined) return 'plein';
  s.fours[four] = { recette, t: 0, ...cuisson(s.servis) }; s.pizza = []; s.pigeon = null; return four;
}
// Sort une pizza dorée et la donne au client le plus pressé qui l'attend.
export function sortir(s, i) {
  const f = s.fours[i]; if (!f || s.fini) return null; if (f.t < f.or) return { crue: true };
  s.fours[i] = null; const c = s.clients.filter((x) => x.recette === f.recette).sort((a, b) => urgence(b) - urgence(a))[0];
  if (!c) return { recette: f.recette, client: null };
  const pile = f.t - f.or <= PILE, photo = photographiee(s, pile), points = gain(f.recette, urgence(c), pile, s.multi) * (c.genereux ? 2 : 1) + (photo ?? 0), avant = bacsA(s.servis).length; s.clients.splice(s.clients.indexOf(c), 1); s.quitte[c.place] = s.t; s.servis++; s.points += points; let cadeau = null, monte = false;
  if (pile) { s.piles++; if (++s.serie >= SERIE) { s.serie = 0; if (s.multi < MULTI) { s.multi++; s.multiMax = Math.max(s.multiMax, s.multi); monte = true; } if (s.vies < VIES) { s.vies++; cadeau = 'vie'; } else { cadeau = 'cafe'; for (const x of s.clients) x.attente *= .3; } } }
  const neufs = bacsA(s.servis).slice(avant); if (s.servis % 12 === 0) s.tablee = { recette: un(carteA(s.servis), Math.random), reste: PLACES };
  const rang = rangDe(s.points); if (rang > s.palier) { s.palier = rang; s.bonus = bonusDe(rang); }
  return { recette: f.recette, client: c, pile, points, photo, monte, cadeau, neufs, tablee: s.tablee };
}

const lire = (coffre, cle) => { try { return coffre.getItem(cle); } catch { return null; } };
export function lireRecord(coffre, cle = CLE_POINTS) { const n = Math.floor(+lire(coffre, cle)); return n > 0 ? n : 0; }
export function retenirRecord(coffre, n, cle = CLE_POINTS) { if (n <= lireRecord(coffre, cle)) return false; try { coffre.setItem(cle, n); } catch { /* navigation privée */ } return true; }
export function garderPartie(coffre, s) { try { if (!s || s.fini || !s.t) coffre.removeItem(CLE_PARTIE); else coffre.setItem(CLE_PARTIE, JSON.stringify({ ...s, ev: [] })); } catch { /* navigation privée */ } }
export function lirePartie(coffre) {
  try {
    const s = JSON.parse(lire(coffre, CLE_PARTIE)), n = Number.isFinite; if (s?.v !== 1 || s.fini || !(s.vies > 0) || ![s.t, s.servis, s.serie, s.id, s.prochaine, s.prochainPigeon].every(n)) return null;
    if (!Array.isArray(s.clients) || !Array.isArray(s.fours) || s.fours.length !== 3 || !Array.isArray(s.pizza) || !Array.isArray(s.recents) || !Array.isArray(s.venus) || (s.quitte && !(Array.isArray(s.quitte) && s.quitte.length === 3 && s.quitte.every(n)))) return null;
    if (!s.clients.every((c) => CARTE.includes(c?.recette) && CLIENTS.includes(c.nom) && [0, 1, 2].includes(c.place) && n(c.attente) && n(c.patience)) || !s.fours.every((f) => !f || (CARTE.includes(f.recette) && [f.t, f.or, f.brule].every(n))) || !s.pizza.every((i) => BACS.some(([b]) => b === i))) return null;
    const t = { ...creerPartie(), ...s, surprise: lireSurprises(s.surprise), bonus: lireBonus(s.bonus), palier: n(s.palier) ? s.palier : rangDe(s.points ?? 0), ev: [] }; return [t.points, t.multi, t.multiMax].every(n) && t.multi >= 1 && t.multi <= MULTI ? t : null;
  } catch { return null; }
}
