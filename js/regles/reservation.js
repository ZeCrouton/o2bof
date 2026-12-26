// Les grosses commandes, à partir du gros camion : acceptées le matin, à sortir ensemble à l'heure dite. Aucune dépendance à l'affichage.
import { RECETTES } from './recettes.js';
import { rang } from './vehicules.js';
export const CHAUD = 50, CHANCE = .5, RANG = 4;
export const RESAS = [
  { nom: 'L’école', de: 'de l’école', mot: 'La maîtresse compte sur toi : vingt-six enfants affamés, une seule récréation.', bien: 'Vingt-six enfants, zéro miette. La cantine boude.', tiede: 'Un peu tiède, mais les enfants ont mangé les cartons aussi.', mal: 'Il manquait des pizzas. Vingt-six enfants en colère, je ne vous souhaite pas ça.' },
  { nom: 'La mairie', de: 'de la mairie', mot: 'Le conseil municipal s’éternise. Il lui faut des pizzas pour tomber d’accord.', bien: 'Premier vote à l’unanimité depuis douze ans.', tiede: 'Tièdes, mais adoptées à la majorité.', mal: 'Commande incomplète. L’opposition s’en est saisie.' },
  { nom: 'La caserne', de: 'de la caserne', mot: 'Les pompiers mangent vite, entre deux alertes. Sois à l’heure.', bien: 'Avalées en quatre minutes, bottes aux pieds. Mission accomplie.', tiede: 'Tièdes. Pour des pompiers, c’est un comble.', mal: 'Il en manquait. On est repartis en intervention le ventre vide.' },
  { nom: 'La chorale', de: 'de la chorale', mot: 'Grand concert ce soir. Trente choristes veulent se chauffer la voix, et le reste.', bien: 'Le contre-ut n’a jamais été aussi rond.', tiede: 'Servies tièdes. Les basses ont grogné.', mal: 'Pas assez de pizzas. Le concert a fini en canon.' },
  { nom: 'Le cinéma', de: 'du cinéma', mot: 'Avant-première à midi. Le directeur remplace le pop-corn par tes pizzas.', bien: 'On a applaudi les pizzas. Le film, moins.', tiede: 'Un peu froides au générique, mais quel scénario.', mal: 'Il en manquait la moitié. Fin beaucoup trop ouverte.' },
  { nom: 'L’anniversaire', de: 'de l’anniversaire', mot: 'Mamie Odette fête ses cent ans. Elle a dit : « Pas de gâteau, des pizzas. »', bien: 'Cent bougies sur une pizza. Elle a tout soufflé, sauf les olives.', tiede: 'Mamie a dit « tiède ». À cent ans, on dit tout.', mal: 'Il manquait des pizzas. Mamie s’en souviendra encore dans cent ans.' },
];
const HEURES = [[70, 'au milieu du service'], [95, 'en plein coup de feu'], [118, 'juste après le coup de feu']];
export const quand = (fin) => HEURES.find(([t]) => t === fin)?.[1] ?? 'pendant le service';
const un = (l, alea) => Math.min(l.length - 1, Math.floor(alea() * l.length));
export const prime = (n, mult) => 15 * n * mult;

// La toute première est garantie, pour que le joueur découvre ce que son camion change.
export function tirerReservation(etat, { special = null, imprevu = null } = {}, alea = Math.random) {
  if (rang(etat) < RANG || special || ['tablee', 'match'].includes(imprevu)) return null;
  if (etat.totaux.reservations && alea() >= CHANCE) return null;
  const n = (rang(etat) >= 7 ? 5 : 4) + (alea() < .5 ? 1 : 0), a = etat.carte[un(etat.carte, alea)], autres = etat.carte.filter((r) => r !== a), b = autres[un(autres, alea)], deA = Math.ceil(n / 2);
  return { qui: un(RESAS, alea), lots: Array.from({ length: n }, (_, i) => i < deA ? a : b), fin: HEURES[un(HEURES, alea)][0], etat: 'offre' };
}
export function lireReservation(q) {
  if (!q || !RESAS[q.qui] || !Array.isArray(q.lots) || !q.lots.length || q.lots.length > 8 || !q.lots.every((r) => r === 'signature' || Object.hasOwn(RECETTES, r)) || !HEURES.some(([t]) => t === q.fin)) return null;
  return { qui: q.qui, lots: q.lots, fin: q.fin, etat: ['oui', 'non'].includes(q.etat) ? q.etat : 'offre' };
}
// « 3 Reine et 2 Margherita »
export function contenu(lots) { const n = {}; for (const r of lots) n[r] = (n[r] ?? 0) + 1; return Object.entries(n).map(([r, k]) => `${k} ${RECETTES[r]?.nom ?? 'pizzas'}`).join(' et '); }

// Pendant le service. Les pizzas réservées ont un numéro négatif : elles n'appartiennent à aucun client de la file.
export const ouvrirReserve = (q) => q?.etat === 'oui' ? { qui: q.qui, fin: q.fin, vite: false, fini: false, pizzas: q.lots.map((recette, i) => ({ id: -1 - i, recette, auFour: false, prete: null })) } : null;
export const chaud = (s) => CHAUD * (s.etat.ameliorations.includes('chauffe') ? 1.5 : 1);
export const enAttente = (s) => s.reserve && !s.reserve.fini ? s.reserve.pizzas.filter((p) => !p.auFour && p.prete === null) : [];
export const reservee = (s, id) => id < 0 && s.reserve && !s.reserve.fini ? s.reserve.pizzas.find((p) => p.id === id) ?? null : null;
export const comptees = (s) => s.reserve ? s.reserve.pizzas.filter((p) => p.prete !== null).length : 0;
// Une pizza réservée sort du four : bien faite, elle attend en boîte ; ratée, elle est à refaire.
export function rangerReservee(s, p, bonne) { p.auFour = false; if (bonne) p.prete = s.t; return { resa: true, bonne, pretes: comptees(s), total: s.reserve.pizzas.length }; }
export function vivreReserve(s) {
  const r = s.reserve; if (!r || r.fini || s.t < r.fin) return;
  r.fini = true; const pretes = r.pizzas.filter((p) => p.prete !== null), total = r.pizzas.length, tiedes = pretes.filter((p) => s.t - p.prete > chaud(s)).length, q = RESAS[r.qui];
  const resultat = pretes.length < total ? 'mal' : tiedes ? 'tiede' : 'bien', p = prime(total, rang(s.etat)), ventes = pretes.reduce((x, y) => x + Math.round(RECETTES[y.recette].prix * s.prix), 0), extra = resultat === 'bien' ? p : resultat === 'tiede' ? Math.round(p / 2) : 0;
  Object.assign(r, { resultat, pretes: pretes.length, tiedes, montant: ventes + extra }); s.recette += r.montant; s.ventes += pretes.length;
  s.pretes = s.pretes.filter((x) => x.id > 0);
  s.avis.push({ client: q.nom, note: { bien: 5, tiede: 4, mal: 2 }[resultat], texte: q[resultat], cle: `r-${r.qui}-${resultat}`, motif: 'reservation' });
  s.evenements.push({ type: 'reservation', resultat, montant: r.montant, nom: q.nom });
}
export const bilanReserve = (s) => { const r = s.reserve; return r?.fini ? { nom: RESAS[r.qui].nom, resultat: r.resultat, montant: r.montant, pretes: r.pretes, total: r.pizzas.length } : null; };
