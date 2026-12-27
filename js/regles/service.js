// Le coup de feu : clients, téléphone, four. Aucune dépendance à l'affichage.
import { PATIENCE, POURBOIRE } from './show.js';
import { RECETTES, carte } from './recettes.js';
import { composerAvis, moyenne } from './avis.js';
import { CLIENTS } from './textes.js';
import { etatCuisson, CRAMEE } from './cuisson.js';
import { VEHICULES, LIEUX } from './vehicules.js';
import { preparer, effets, marquer, vivre, reagir } from './imprevus.js';
import { statsNeuves, noterVente } from './succes.js';
import { garage, rouler, LIVREURS, SUPPLEMENT, APPELS, CHARGE } from './livraison.js';
import { ouvrirSpeciale, effetsSpeciale, vivreSpeciale, arrivee, parti, servie } from './speciales.js';
import { coupDuJour } from './tombola.js';
import { equiper, travailler, lenteur, pateFraiche } from './associe.js';
import { ouvrirReserve, vivreReserve, reservee, rangerReservee } from './reservation.js';
import { aidesDuJour, PATONS, REPONSE, OLIVES, SURSIS } from './aides.js';
import { etatPizza, FEU, peutRelayer, garnirPourToi, cuireAuFeu, figure, regulier } from './four.js';

export { RECETTES, carte };
export const SERIE_BOCAL = 5, BOCAL = 10, TAMPONS = 10, FIDELITE = 15, SODA = 2;
export const DUREE = 150, SONNERIE = 10, PETRIN = 8, CAFE = 8;
const PAS_MAX = .1;

// Les clients sont de moins en moins patients : 45 s le premier jour, 35 s à partir du onzième.
export const patience = (jour, canal) => Math.max(35, 45 - 1 * (jour - 1)) * (canal === 'livraison' ? 3 : canal === 'telephone' ? 1.5 : 1);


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
  const v = VEHICULES[etat.vehicule], l = LIEUX[etat.lieu], x = effets(etat.matin?.jour === etat.jour ? etat.matin.imprevu : null);
  const a = etat.ameliorations.includes.bind(etat.ameliorations);
  const sp = etat.matin?.jour === etat.jour ? etat.matin.special : null, f = effetsSpeciale(sp);
  const coup = coupDuJour(etat), relais = peutRelayer(etat) && etat.matin?.jour === etat.jour && !!etat.matin.relais, aides = aidesDuJour(etat, relais);
  const s = {
    aides,
    curieux: etat.matin?.jour === etat.jour ? etat.matin.curieux ?? 0 : 0,
    special: ouvrirSpeciale(sp, carte(etat), alea),
    cramee: CRAMEE + (a('isolation') ? 1.5 : 0) + (a('etages') ? 3 : 0) + (aides.includes('minuteur') ? SURSIS : 0), sonnerie: SONNERIE + (a('combine') ? 5 : 0), charge: CHARGE + (a('sacs') ? 1 : 0),
    t: 0, etat, alea, pates: pates + (a('petrin') ? 3 : 0) + (a('chefpetrin') ? 10 : 0) + (coup === 'patons' ? 4 : 0), chaleur: chaleur * (a('rotatif') ? 1.2 : 1), sale: etat.sale, max: Math.min(7, v.max + (moyenne(etat.avis) >= 4.5 ? 1 : 0) + (etat.livreurs.length ? 1 : 0)) + (a('borne') ? 1 : 0), foule: affluence(etat.avis) * (etat.associe ? .85 : 1) * l.foule * x.foule * f.foule, calme: l.patience * x.patience * f.patience * (coup === 'patience' ? 1.2 : 1), trajet: a('gps') ? .75 : 1, appels: l.appels * x.appels, prix: v.prix * l.prix, panne: 0, stats: statsNeuves(), associe: equiper(etat), boites: [], livreurs: garage(etat), evenements: [],
    commandes: [], venus: [], four: Array(v.places + (a('grandfour') ? 1 : 0) + (a('etages') ? 1 : 0)).fill(null), avis: [], appel: null, petrin: 0,
    relais, feu: FEU.depart, pretes: [], prepa: 0,
    tampons: etat.tampons, pelle: a('pelle'), bacs: a('bacs'),
    recette: 0, ventes: 0, partis: 0, enfournees: 0, id: 0, fini: false,
    prochaine: 2, prochainAppel: etat.jour >= 2 ? (etat.livreurs.length ? 12 : 40) + 10 * alea() : Infinity,
  };
  if (aides.includes('patons')) s.pates = Math.max(s.pates, PATONS);
  s.imprevu = preparer(s); s.reserve = ouvrirReserve(etat.matin?.jour === etat.jour ? etat.matin.resa : null);
  return s;
}

// Une commande de la file, ou une pizza réservée.
export const trouver = (s, id) => s.commandes.find((c) => c.id === id) ?? reservee(s, id);
const recents = (s) => [...s.etat.avis.slice(-60), ...s.avis];

function nouvelle(s, canal, livraison = false, voulu = marquer(s, canal)) {
  const choix = s.special?.carte ?? carte(s.etat), prendre = (t) => t[Math.min(t.length - 1, Math.floor(s.alea() * t.length))];
  const absents = CLIENTS.filter((n) => !s.commandes.some((c) => c.client === n)), nouveaux = absents.filter((n) => !s.venus.includes(n)), libres = nouveaux.length ? nouveaux : absents;
  const c = { id: ++s.id, recette: voulu.recette ?? prendre(choix), client: voulu.client ?? prendre(libres), ...(voulu.special && { special: voulu.special }), canal, livraison, attente: 0, auFour: false,
    patience: patience(s.etat.jour, livraison ? 'livraison' : canal) * (s.etat.ameliorations.includes('parasol') ? 1.2 : 1) * (livraison && s.etat.ameliorations.includes('chauffe') ? 1.5 : 1) * (canal === 'comptoir' && s.etat.ameliorations.includes('radio') ? 1.15 : 1) * (canal === 'comptoir' && s.etat.ameliorations.includes('borne') ? 1.1 : 1) * (canal === 'comptoir' && s.aides.includes('olives') ? OLIVES : 1) * s.calme * (voulu.patience ?? 1) };
  if (s.curieux > 0 && canal === 'comptoir' && !c.special) { s.curieux--; c.curieux = true; c.patience *= PATIENCE; }
  s.commandes.push(c); s.venus.push(c.client); arrivee(s);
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
    s.appel = { reste: s.sonnerie, livraison: equipe > 0 && s.alea() < .8 };
    s.prochainAppel = s.t + APPELS[equipe] * s.appels * (1 + .5 * s.alea());
  }
  if (s.appel && s.aides.includes('repondeur') && s.sonnerie - s.appel.reste >= REPONSE) { decrocher(s); s.evenements.push({ type: 'repondeur' }); }
  if (s.appel && (s.appel.reste -= dt) <= 0) { s.appel = null; s.stats.rates++; s.stats.serie = 0; s.avis.push(composerAvis({ telephone: true }, s.alea, undefined, recents(s))); }
  vivre(s, dt, { nouvelle });
  vivreSpeciale(s, nouvelle); vivreReserve(s);
  const calme = lenteur(s);
  for (const c of [...s.commandes]) {
    c.attente += dt * calme;
    if (!c.cafe && c.canal === 'comptoir' && c.attente > c.patience * .5 && s.etat.ameliorations.includes('cafe')) { c.cafe = true; c.patience += CAFE; s.recette += 2; s.evenements.push({ type: 'cafe', client: c.id }); }
    if (c.attente > c.patience) {
      s.commandes.splice(s.commandes.indexOf(c), 1); c.fin = 'partie';
      parti(s); s.partis++; s.boites = s.boites.filter((b) => b.id !== c.id);
      const avis = composerAvis({ parti: true, recette: c.recette, secondes: Math.round(c.attente) }, s.alea, c.client, recents(s));
      s.stats.serie = 0; if (c.special) reagir(s, c, avis); s.avis.push(avis);
    }
  }
  if (s.relais) { cuireAuFeu(s, dt); garnirPourToi(s, dt); }
  else { if (!s.panne) for (const p of s.four) if (p) p.temps += dt * s.chaleur; travailler(s, dt, { sortir, decrocher }); }
  if (s.aides.includes('minuteur')) for (const p of s.four) if (p && !p.sonne && (p.faces ? etatPizza(p, s.cramee) : etatCuisson(p.temps, s.cramee)) === 'parfaite') { p.sonne = true; s.evenements.push({ type: 'cuite' }); }
  rouler(s, dt, (b, id) => { const c = s.commandes.find((x) => x.id === b.id); return c ? encaisser(s, c, b, { livreur: id, secouee: b.secouee }) : null; });
  if (s.petrin > 0 && (s.petrin -= dt) <= 0) { s.petrin = 0; s.pates += s.etat.ameliorations.includes('petrin') ? 4 : 3; }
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
  s.petrin = s.etat.ameliorations.includes('petrin') ? 5 : PETRIN;
  return true;
}

// Où en est une commande, du premier regard à l'assiette.
export function etapeDe(s, c, choisie = false) {
  if (c.fin) return c.fin;
  if (c.etape) return c.etape === 'route' ? 'route' : 'livrer';
  if (c.auFour) { const p = s.four.find((x) => x?.id === c.id), e = !p ? 'crue' : p.faces ? etatPizza(p, s.cramee) : etatCuisson(p.temps, s.cramee); return e === 'parfaite' ? 'cuite' : e === 'cramee' ? 'brule' : 'four'; }
  if (s.relais) return s.pretes.some((p) => p.id === c.id) ? 'enfourner' : 'garnit';
  return choisie ? 'cours' : 'faire';
}

// Rend la place utilisée, ou -1 si c'est impossible.
export function enfourner(s, idCommande, ingredients) {
  const c = trouver(s, idCommande), place = s.four.indexOf(null);
  if (!c || c.auFour || place < 0 || s.pates < 1) return -1;
  if (!s.aides.includes('patons')) s.pates--;
  s.enfournees++; c.auFour = true;
  s.four[place] = { id: c.id, recette: c.recette, ingredients: [...ingredients], temps: 0, ...(s.relais && { faces: [0, 0], devant: 0 }) };
  return place;
}

export function enfournerPrete(s, idCommande) {
  const i = s.pretes.findIndex((p) => p.id === idCommande); if (i < 0) return -1;
  const place = enfourner(s, idCommande, s.pretes[i].ingredients); if (place >= 0) s.pretes.splice(i, 1);
  return place;
}

export function sortir(s, place) {
  const p = s.four[place];
  if (!p) return null;
  s.four[place] = null;
  let cuisson = figure(p, s.cramee); const c = s.commandes.find((x) => x.id === p.id);
  const resa = reservee(s, p.id);
  if (!c && !resa) return { cuisson, perdue: true, vente: 0, erreurs: 0, avis: null };
  // La grande pelle et les bacs rattrapent chacun un raté par jour.
  const pelle = s.pelle && cuisson === 'cramee'; if (pelle) { s.pelle = false; cuisson = 'parfaite'; }
  const uni = cuisson === 'parfaite' && regulier(p);
  const attendus = RECETTES[p.recette].ingredients, mis = new Set(p.ingredients);
  const manque = attendus.filter((i) => !mis.has(i)), oubli = s.bacs && manque.length ? manque.shift() : null; if (oubli) s.bacs = false;
  const trop = [...mis].filter((i) => !attendus.includes(i)), erreurs = manque.length + trop.length;
  if (resa) { if (cuisson === 'cramee') s.stats.cramees++; return { ...rangerReservee(s, resa, cuisson === 'parfaite' && !erreurs), cuisson, erreurs, pelle, oubli, vente: 0, avis: null, perdue: false, id: p.id }; }
  if (c.livraison) { c.etape = 'prete'; s.boites.push({ id: c.id, recette: p.recette, cuisson, erreurs, manque, trop, regulier: uni }); return { pelle, oubli, regulier: uni, cuisson, erreurs, prete: true, perdue: false, vente: 0, avis: null, id: c.id }; }
  return { ...encaisser(s, c, { recette: p.recette, cuisson, erreurs, manque, trop, regulier: uni }), pelle, oubli };
}

// La pizza est entre les mains du client : note, prix, pourboires.
function encaisser(s, c, { recette, cuisson, erreurs, manque = [], trop = [], regulier: uni = false }, { livreur, secouee = false } = {}) {
  const a = s.etat.ameliorations, q = LIVREURS[livreur];
  const avis = composerAvis({ attenteRatio: c.attente / c.patience, cuisson, erreurs, manque, trop, recette, secondes: Math.round(c.attente), secouee, livreur, sale: s.sale && !livreur, associe: !!s.associe }, s.alea, c.client, recents(s));
  const prix = Math.round(RECETTES[recette].prix * s.prix);
  const dessert = !livreur && c.canal === 'comptoir' && avis.note >= 4 && a.includes('vitrine') && s.alea() < 1 / 3;
  const soda = !livreur && c.canal === 'comptoir' && a.includes('boissons') && s.alea() < .5;
  const glace = !livreur && c.canal === 'comptoir' && avis.note >= 4 && a.includes('glaces');
  const vente = prix + (soda ? SODA : 0) + (glace ? (s.etat.lieu === 'plage' ? 6 : 3) : 0) + (a.includes('cave') ? 8 : 0) + (a.includes('chefpetrin') ? 5 : 0) + (a.includes('cuivre') && avis.note === 5 ? 12 : 0) + (uni ? 3 : 0) + (dessert ? 6 : 0) + pateFraiche(s) + (a.includes('grandfour') ? 2 : 0) + (a.includes('rotatif') ? 3 : 0) + (a.includes('isolation') && cuisson === 'parfaite' ? 1 : 0) + (q ? SUPPLEMENT + (a.includes('sacs') ? 3 : 0) + (a.includes('gps') ? 5 : 0) : 0) + (q?.pourboire && avis.note >= 4 ? q.pourboire : 0) + (avis.note === 5 ? 2 + (a.includes('enseigne') ? 2 : 0) : 0);
  const fete = servie(s, c, avis.note) + (c.curieux && avis.note >= 4 ? POURBOIRE(VEHICULES[s.etat.vehicule].rang) : 0);
  s.commandes.splice(s.commandes.indexOf(c), 1); c.fin = 'servie';
  if (c.special) reagir(s, c, avis);
  noterVente(s, c, { avis, cuisson, recette, livreur });
  if (a.includes('bocal') && avis.note === 5 && s.stats.parfaites % SERIE_BOCAL === 0) { s.recette += BOCAL; s.evenements.push({ type: 'bocal' }); }
  if (a.includes('fidelite') && ++s.tampons >= TAMPONS) { s.tampons = 0; s.recette += FIDELITE; s.evenements.push({ type: 'fidelite' }); }
  s.avis.push(avis); s.ventes++; s.recette += vente + fete;
  return { regulier: uni, cuisson, erreurs, secouee, dessert, soda, glace, perdue: false, vente: vente + fete, avis, id: c.id };
}
