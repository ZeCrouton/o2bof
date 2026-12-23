// Le coup de feu : clients, téléphone, four. Aucune dépendance à l'affichage.
import { composerAvis, moyenne } from './avis.js';
import { CLIENTS } from './textes.js';
import { etatCuisson } from './cuisson.js';
import { garage, rouler, LIVREURS, SUPPLEMENT, APPELS } from './livraison.js';
import { equiper, travailler, lenteur, pateFraiche } from './associe.js';

export const RECETTES = {
  margherita: { nom: 'Margherita', prix: 8, ingredients: ['tomate', 'mozza', 'basilic'] },
  reine: { nom: 'Reine', prix: 10, ingredients: ['tomate', 'mozza', 'jambon', 'champignon'] },
  jardin: { nom: 'Du jardin', prix: 9, ingredients: ['tomate', 'mozza', 'champignon', 'olive'] },
  fromages: { nom: '4 fromages', prix: 11, ingredients: ['mozza', 'chevre', 'bleu', 'emmental'] },
};
export const DUREE = 150, SONNERIE = 10, PETRIN = 8;
const PAS_MAX = .1;

// Les clients sont de moins en moins patients : 45 s le premier jour, 35 s à partir du onzième.
export const patience = (jour, canal) => Math.max(35, 45 - 1 * (jour - 1)) * (canal === 'livraison' ? 3 : canal === 'telephone' ? 1.5 : 1);

export const carte = (etat) => Object.keys(RECETTES).filter((r) => r !== 'fromages' || etat.ameliorations.includes('fromages'));

// La réputation attire la foule : 1 = normal, moins = clients plus rapprochés.
export function affluence(avis) {
  const m = moyenne(avis);
  return m === null ? 1 : m >= 4 ? 1.1 - .4 * (m - 4) : Math.min(2.4, 1.1 + .9 * (4 - m));
}

// Secondes entre deux clients. p : avancement du service, de 0 à 1.
export function intervalle(p, jour) {
  const base = p < .5 ? 16 - 9.5 * p / .5 : p <= .75 ? 6.5 : 6.5 + 4 * (p - .75) / .25;
  return base * Math.max(.6, 1 - .06 * (jour - 1));
}

export function creerService(etat, { pates = 9, chaleur = 1 } = {}, alea = Math.random) {
  const camion = etat.vehicule === 'camion';
  return {
    t: 0, etat, alea, pates, chaleur, sale: etat.sale, max: (camion ? 5 : 4) + (moyenne(etat.avis) >= 4.5 ? 1 : 0) + (etat.livreurs.length ? 1 : 0), foule: affluence(etat.avis) * (etat.associe ? .85 : 1), associe: equiper(etat), boites: [], livreurs: garage(etat), evenements: [],
    commandes: [], venus: [], four: Array((camion ? 3 : 2) + (etat.ameliorations.includes('grandfour') ? 1 : 0)).fill(null), avis: [], appel: null, petrin: 0,
    recette: 0, ventes: 0, partis: 0, enfournees: 0, id: 0, fini: false,
    prochaine: 2, prochainAppel: etat.jour >= 2 ? (etat.livreurs.length ? 12 : 40) + 10 * alea() : Infinity,
  };
}

const recents = (s) => [...s.etat.avis.slice(-15), ...s.avis].map((a) => a.texte);

function nouvelle(s, canal, livraison = false) {
  const choix = carte(s.etat), prendre = (t) => t[Math.min(t.length - 1, Math.floor(s.alea() * t.length))];
  const absents = CLIENTS.filter((n) => !s.commandes.some((c) => c.client === n)), nouveaux = absents.filter((n) => !s.venus.includes(n)), libres = nouveaux.length ? nouveaux : absents;
  const c = { id: ++s.id, recette: prendre(choix), client: prendre(libres), canal, livraison, attente: 0, auFour: false,
    patience: patience(s.etat.jour, livraison ? 'livraison' : canal) * (s.etat.ameliorations.includes('parasol') ? 1.2 : 1) };
  s.commandes.push(c); s.venus.push(c.client);
  return c;
}

// Pour garder une journée en cours : tout sauf l'état de la partie et le hasard.
export function figer(s) { const { etat, alea, ...reste } = s; return { ...reste, evenements: [], prochainAppel: Number.isFinite(s.prochainAppel) ? s.prochainAppel : null }; }
export function reprendre(etat, f, alea = Math.random) {
  if (!f || !Number.isFinite(f.t) || !Array.isArray(f.commandes) || !Array.isArray(f.four) || !Array.isArray(f.avis)) return null;
  return { ...creerService(etat, {}, alea), ...f, prochainAppel: f.prochainAppel ?? Infinity, etat, alea };
}

export function avancer(s, dt) {
  if (s.fini || !(dt > 0)) return;
  dt = Math.min(dt, PAS_MAX);
  s.t += dt;
  const ouvert = s.t < DUREE, occupe = () => s.commandes.length + (s.appel ? 1 : 0);
  if (ouvert && s.t >= s.prochaine && occupe() < s.max) {
    nouvelle(s, 'comptoir');
    s.prochaine = s.t + intervalle(s.t / DUREE, s.etat.jour) * s.foule * (.8 + .4 * s.alea());
  }
  if (ouvert && !s.appel && s.t >= s.prochainAppel && occupe() < s.max) {
    const equipe = s.etat.livreurs.length;
    s.appel = { reste: SONNERIE, livraison: equipe > 0 && s.alea() < .8 };
    s.prochainAppel = s.t + APPELS[equipe] * (1 + .5 * s.alea());
  }
  if (s.appel && (s.appel.reste -= dt) <= 0) { s.appel = null; s.avis.push(composerAvis({ telephone: true }, s.alea, undefined, recents(s))); }
  const calme = lenteur(s);
  for (const c of [...s.commandes]) {
    c.attente += dt * calme;
    if (c.attente > c.patience) {
      s.commandes.splice(s.commandes.indexOf(c), 1);
      s.partis++; s.boites = s.boites.filter((b) => b.id !== c.id);
      s.avis.push(composerAvis({ parti: true }, s.alea, c.client, recents(s)));
    }
  }
  for (const p of s.four) if (p) p.temps += dt * s.chaleur;
  travailler(s, dt, { sortir, decrocher });
  rouler(s, dt, (b, id) => { const c = s.commandes.find((x) => x.id === b.id); return c ? encaisser(s, c, b, { livreur: id, secouee: b.secouee }) : null; });
  if (s.petrin > 0 && (s.petrin -= dt) <= 0) { s.petrin = 0; s.pates += 3; }
  if (!ouvert && !s.commandes.length && !s.appel) { s.four.fill(null); s.fini = true; }
}

// De 0 (tranquille) à 1 (sur le point de partir), dans le dernier tiers de la patience.
export const impatience = (c) => Math.max(0, Math.min(1, (c.attente / c.patience - .64) / .36));

export function decrocher(s) {
  if (!s.appel) return null;
  const { livraison } = s.appel; s.appel = null;
  return nouvelle(s, 'telephone', !!livraison);
}

export function refairePate(s) {
  if (s.petrin > 0 || s.fini) return false;
  s.petrin = PETRIN;
  return true;
}

// Rend la place utilisée, ou -1 si c'est impossible.
export function enfourner(s, idCommande, ingredients) {
  const c = s.commandes.find((x) => x.id === idCommande), place = s.four.indexOf(null);
  if (!c || c.auFour || place < 0 || s.pates < 1) return -1;
  s.pates--; s.enfournees++; c.auFour = true;
  s.four[place] = { id: c.id, recette: c.recette, ingredients: [...ingredients], temps: 0 };
  return place;
}

export function sortir(s, place) {
  const p = s.four[place];
  if (!p) return null;
  s.four[place] = null;
  const cuisson = etatCuisson(p.temps), c = s.commandes.find((x) => x.id === p.id);
  if (!c) return { cuisson, perdue: true, vente: 0, erreurs: 0, avis: null };
  const attendus = RECETTES[p.recette].ingredients, mis = new Set(p.ingredients);
  const erreurs = attendus.filter((i) => !mis.has(i)).length + [...mis].filter((i) => !attendus.includes(i)).length;
  if (c.livraison) { c.etape = 'prete'; s.boites.push({ id: c.id, recette: p.recette, cuisson, erreurs }); return { cuisson, erreurs, prete: true, perdue: false, vente: 0, avis: null, id: c.id }; }
  return encaisser(s, c, { recette: p.recette, cuisson, erreurs });
}

// La pizza est entre les mains du client : note, prix, pourboires.
function encaisser(s, c, { recette, cuisson, erreurs }, { livreur, secouee = false } = {}) {
  const a = s.etat.ameliorations, q = LIVREURS[livreur];
  const avis = composerAvis({ attenteRatio: c.attente / c.patience, cuisson, erreurs, secouee, livreur, sale: s.sale && !livreur, associe: !!s.associe }, s.alea, c.client, recents(s));
  const prix = Math.round(RECETTES[recette].prix * (s.etat.vehicule === 'camion' ? 1.2 : 1));
  const vente = prix + pateFraiche(s) + (a.includes('grandfour') ? 2 : 0) + (q ? SUPPLEMENT : 0) + (q?.pourboire && avis.note >= 4 ? q.pourboire : 0) + (avis.note === 5 ? 2 + (a.includes('enseigne') ? 2 : 0) : 0);
  s.commandes.splice(s.commandes.indexOf(c), 1);
  s.avis.push(avis); s.ventes++; s.recette += vente;
  return { cuisson, erreurs, secouee, perdue: false, vente, avis, id: c.id };
}
