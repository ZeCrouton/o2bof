// État de la partie et sauvegarde sur l'appareil.
export const CLE = 'o2bof.v1', SECOURS = 'o2bof.secours';
const ILLISIBLE = 'o2bof.illisible', ANCIENNE = 'o2bof.ancienne';
import { DE_BASE, RECETTES, reparerCarte } from './recettes.js';
import { decoNeuve, lireDeco } from './deco.js';
export const etatNeuf = () => ({ v: 1, argent: 0, jour: 1, vehicule: 'roulotte', ameliorations: [], avis: [], sale: false, son: true, associe: null, livreurs: [], recettes: [], carte: [...DE_BASE], deco: decoNeuve() });

const nombre = (x, defaut, min) => Number.isFinite(x) && x >= min ? x : defaut;
const liste = (x, garde) => Array.isArray(x) ? x.filter(garde) : [];

function lireAssocie(a) {
  if (!a || typeof a !== 'object') return null;
  const xp = (p) => Math.floor(nombre(a.xp?.[p], 0, 0));
  return { poste: ['four', 'pate', 'telephone'].includes(a.poste) ? a.poste : 'four', xp: { four: xp('four'), pate: xp('pate'), telephone: xp('telephone') } };
}

// Articles retirés de la boutique : remplacés sans rien repayer.
const ECHANGES = { balai: 'robot', four: 'grandfour' };
// Texte vers état. Rend null si ce n'est pas une partie lisible.
function analyser(texte) {
  try {
    const n = etatNeuf(), e = JSON.parse(texte);
    if (!e || e.v !== 1) return null;
    // Avant la 1.5, la 4 fromages était un article de la boutique.
    const recettes = [...new Set([...liste(e.recettes, (r) => Object.hasOwn(RECETTES, r) && !DE_BASE.includes(r)), ...(e.ameliorations?.includes?.('fromages') ? ['fromages'] : [])])];
    return {
      v: 1,
      argent: nombre(e.argent, 0, 0),
      jour: Math.floor(nombre(e.jour, 1, 1)),
      vehicule: e.vehicule === 'camion' ? 'camion' : n.vehicule,
      ameliorations: [...new Set(liste(e.ameliorations, (x) => typeof x === 'string' && x !== 'fromages').map((x) => ECHANGES[x] ?? x))],
      avis: liste(e.avis, (a) => a && Number.isFinite(a.note) && typeof a.texte === 'string').map((a) => ({ ...a, note: Math.max(1, Math.min(5, Math.round(a.note))) })),
      sale: e.sale === true,
      son: e.son !== false,
      associe: lireAssocie(e.associe),
      recettes,
      carte: reparerCarte(Array.isArray(e.carte) ? e.carte : [...DE_BASE, ...recettes], recettes),
      deco: lireDeco(e.deco),
      livreurs: [...new Set(liste(e.livreurs, (x) => ['velo', 'pied', 'scooter'].includes(x)))],
    };
  } catch { return null; }
}
const lire = (stockage, cle) => { try { return stockage.getItem(cle); } catch { return null; } };

// Sauvegarde du jour, sinon la précédente, sinon une partie neuve.
export const charger = (stockage) => analyser(lire(stockage, CLE)) ?? analyser(lire(stockage, SECOURS)) ?? etatNeuf();

export function sauver(stockage, etat) {
  try {
    const avant = lire(stockage, CLE);
    // La copie de secours ne reçoit qu'une partie lisible ; un contenu inconnu est mis à l'abri au lieu d'être écrasé.
    if (avant) stockage.setItem(analyser(avant) ? SECOURS : ILLISIBLE, avant);
  } catch { /* la copie est un plus, la suite compte davantage */ }
  try { stockage.setItem(CLE, JSON.stringify(etat)); return true; } catch { return false; }
}

// L'ancienne partie, gardée quand on recommence à zéro ou qu'on en restaure une autre.
export function mettreDeCote(stockage, etat) { try { stockage.setItem(ANCIENNE, JSON.stringify(etat)); return true; } catch { return false; } }
export const ancienne = (stockage) => analyser(lire(stockage, ANCIENNE));

// Code à garder ailleurs (message, note) pour changer de téléphone.
const DEBUT = 'O2BOF-';
export function exporter(etat) {
  const court = { ...etat, avis: etat.avis.slice(-30).map((a) => ({ note: a.note, texte: '' })) };
  return DEBUT + btoa(JSON.stringify(court));
}
export function importer(code) {
  const c = String(code ?? '').replace(/\s+/g, '');
  if (!c.startsWith(DEBUT)) return null;
  try { return analyser(atob(c.slice(DEBUT.length))); } catch { return null; }
}
