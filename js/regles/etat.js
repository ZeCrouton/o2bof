// État de la partie et sauvegarde sur l'appareil.
export const CLE = 'o2bof.v1', SECOURS = 'o2bof.secours';
const ILLISIBLE = 'o2bof.illisible', ANCIENNE = 'o2bof.ancienne';
import { DE_BASE, RECETTES, reparerCarte } from './recettes.js';
import { VEHICULES, LIEUX } from './vehicules.js';
import { IMPREVUS } from './imprevus.js';
import { TROPHEES, DEFIS, totauxNeufs } from './succes.js';
import { tombolaNeuve, lireTombola } from './tombola.js';
import { decoNeuve, lireDeco } from './deco.js';
import { SPECIALES } from './speciales.js';
import { terrasseNeuve, lireTerrasse } from './lancer.js';
import { showNeuf, lireShow, lireShowDuMatin } from './show.js';
import { lireReservation } from './reservation.js';
import { rythmeNeuf, lireRythme } from './rythme.js';
import { lireAides } from './aides.js';
import { lireSignature } from './signature.js';
import { descenteNeuve, lireDescente } from './descente.js';
export const etatNeuf = () => ({ v: 1, argent: 0, jour: 1, vehicule: 'roulotte', ameliorations: [], aides: [], avis: [], sale: false, son: true, musique: true, associe: null, livreurs: [], recettes: [], carte: [...DE_BASE], deco: decoNeuve(), lieu: 'village', totaux: totauxNeufs(), trophees: [], cadeau: { date: '', n: 0 }, derniers: [], matin: null, speciale: null, tampons: 0, tombola: tombolaNeuve(), signature: null, terrasse: terrasseNeuve(), descente: descenteNeuve(), show: showNeuf(), rythme: rythmeNeuf() });

const nombre = (x, defaut, min) => Number.isFinite(x) && x >= min ? x : defaut;
const liste = (x, garde) => Array.isArray(x) ? x.filter(garde) : [];

const lireLieu = (e) => typeof e.lieu === 'string' && Object.hasOwn(LIEUX, e.lieu) && LIEUX[e.lieu].rang <= (VEHICULES[e.vehicule]?.rang ?? 1) ? e.lieu : 'village';
// Avant la 1.6, rien n'était compté : on repart de ce que la partie laisse deviner.
function lireTotaux(e) {
  const t = totauxNeufs(); if (e.totaux && typeof e.totaux === 'object') { for (const k of Object.keys(t)) t[k] = nombre(e.totaux[k], 0, 0); return t; }
  const a = liste(e.avis, (x) => Number.isFinite(x?.note)); return { ...t, jours: Math.max(0, Math.floor(nombre(e.jour, 1, 1)) - 1), avis: a.length, pizzas: a.length, parfaites: a.filter((x) => x.note >= 5).length };
}
function lireMatin(m) {
  const d = m?.defi; if (!Number.isFinite(m?.jour) || !d || !Object.hasOwn(DEFIS, d.id) || !Number.isFinite(d.but) || !Number.isFinite(d.gain) || (d.id === 'recette' && d.r !== 'signature' && !Object.hasOwn(RECETTES, d.r))) return null;
  const resa = lireReservation(m.resa);
  return { jour: m.jour, ...(resa && { resa }), imprevu: typeof m.imprevu === 'string' && Object.hasOwn(IMPREVUS, m.imprevu) ? m.imprevu : null, defi: { id: d.id, but: d.but, r: d.r ?? null, gain: d.gain }, ...(m.relais === true && { relais: true }), ...lireShowDuMatin(m), ...(['terrasse', 'descente'].includes(m.soir) && { soir: m.soir }), ...(Object.hasOwn(SPECIALES, m.special) && { special: m.special }) };
}
function lireAssocie(a) {
  if (!a || typeof a !== 'object') return null;
  const xp = (p) => Math.floor(nombre(a.xp?.[p], 0, 0));
  const second = ['four', 'pate', 'telephone'].includes(a.second) ? { second: a.second } : {};
  return { poste: ['four', 'pate', 'telephone'].includes(a.poste) ? a.poste : 'four', ...second, xp: { four: xp('four'), pate: xp('pate'), telephone: xp('telephone') } };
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
    const signature = lireSignature(e.signature);
    return {
      v: 1,
      signature,
      argent: nombre(e.argent, 0, 0),
      jour: Math.floor(nombre(e.jour, 1, 1)),
      vehicule: typeof e.vehicule === 'string' && Object.hasOwn(VEHICULES, e.vehicule) ? e.vehicule : n.vehicule,
      ameliorations: [...new Set(liste(e.ameliorations, (x) => typeof x === 'string' && x !== 'fromages').map((x) => ECHANGES[x] ?? x))],
      aides: lireAides(e.aides),
      avis: liste(e.avis, (a) => a && Number.isFinite(a.note) && typeof a.texte === 'string').map((a) => ({ ...a, note: Math.max(1, Math.min(5, Math.round(a.note))), ...('poids' in a && { poids: a.poids === 5 ? 5 : 1 }) })),
      sale: e.sale === true,
      son: e.son !== false,
      musique: e.musique !== false,
      associe: lireAssocie(e.associe),
      recettes,
      carte: reparerCarte(Array.isArray(e.carte) ? e.carte : [...DE_BASE, ...recettes], signature ? [...recettes, 'signature'] : recettes),
      deco: lireDeco(e.deco),
      lieu: lireLieu(e),
      totaux: lireTotaux(e),
      trophees: [...new Set(liste(e.trophees, (x) => typeof x === 'string' && Object.hasOwn(TROPHEES, x)))],
      cadeau: { date: typeof e.cadeau?.date === 'string' ? e.cadeau.date : '', n: Math.floor(nombre(e.cadeau?.n, 0, 0)) },
      derniers: liste(e.derniers, (x) => typeof x === 'string' && Object.hasOwn(IMPREVUS, x)).slice(-3),
      tampons: Math.min(9, Math.floor(nombre(e.tampons, 0, 0))),
      tombola: lireTombola(e.tombola),
      matin: lireMatin(e.matin),
      terrasse: lireTerrasse(e.terrasse),
      descente: lireDescente(e.descente),
      show: lireShow(e.show),
      rythme: lireRythme(e.rythme),
      speciale: Number.isFinite(e.speciale?.jour) && Object.hasOwn(SPECIALES, e.speciale.id) ? { jour: e.speciale.jour, id: e.speciale.id } : null,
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
  const court = { ...etat, avis: etat.avis.slice(-30).map((a) => ({ note: a.note, texte: '', ...(a.poids && { poids: a.poids }) })) };
  return DEBUT + btoa(JSON.stringify(court));
}
export function importer(code) {
  const c = String(code ?? '').replace(/\s+/g, '');
  if (!c.startsWith(DEBUT)) return null;
  try { return analyser(atob(c.slice(DEBUT.length))); } catch { return null; }
}
