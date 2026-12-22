// L'associé : un poste à la fois, des progrès, et quelques gaffes.
import { PARFAITE, limite } from './cuisson.js';
export const POSTES = ['four', 'pate', 'telephone'];
export const niveau = (xp) => xp >= 8 ? 3 : xp >= 3 ? 2 : 1;
const GAFFE = [.2, .12, .06], PETRIR = [9, 7, 5], CALME = [.9, .85, .8], STOCK = 8, TRAJET = 1.5;

export const doitArriver = (etat) => etat.vehicule === 'camion' && !etat.associe;
export function engager(etat) { etat.associe = { poste: 'four', xp: { four: 0, pate: 0, telephone: 0 } }; }

export const equiper = (etat) => etat.associe ? { delai: 0, petrin: 0, sonne: 0, temps: { four: 0, pate: 0, telephone: 0 } } : null;
const niv = (s) => niveau(s.etat.associe.xp[s.etat.associe.poste]) - 1;
const enPoste = (s, poste) => s.associe && s.associe.delai <= 0 && s.etat.associe.poste === poste;
export const lenteur = (s) => enPoste(s, 'telephone') ? CALME[niv(s)] : 1;

export const pateFraiche = (s) => enPoste(s, 'pate') ? 1 : 0; // en euros par pizza

export function changerPoste(s, poste) {
  if (!s.associe || !POSTES.includes(poste) || s.etat.associe.poste === poste) return false;
  s.etat.associe.poste = poste; Object.assign(s.associe, { delai: TRAJET, petrin: 0, sonne: 0 });
  return true;
}

// outils : { sortir, decrocher }, fournis par le service.
export function travailler(s, dt, outils) {
  const a = s.associe; if (!a) return;
  a.temps[s.etat.associe.poste] += dt;
  if (a.delai > 0) { a.delai -= dt; return; }
  const n = niv(s), gaffe = () => s.alea() < GAFFE[n];
  if (enPoste(s, 'four')) {
    for (const [place, p] of s.four.entries()) {
      if (!p) continue;
      if (p.vise === undefined) { p.gaffe = gaffe(); p.vise = !p.gaffe ? PARFAITE + .3 + s.alea() * .9 : s.alea() < .5 ? PARFAITE - 1.2 : limite(s.etat.ameliorations) + .7; }
      if (p.temps >= p.vise) { const resultat = outils.sortir(s, place); a.delai = .6; s.evenements.push({ type: 'sortie', place, client: p.id, gaffe: p.gaffe, resultat }); return; }
    }
  } else if (enPoste(s, 'pate')) {
    if (s.pates >= STOCK) { a.petrin = 0; return; }
    if ((a.petrin += dt) < PETRIR[n]) return;
    a.petrin = 0; const rate = gaffe(); if (!rate) s.pates++;
    s.evenements.push({ type: 'pate', gaffe: rate });
  } else if (s.appel) {
    if ((a.sonne += dt) < 2) return;
    a.sonne = 0; const c = outils.decrocher(s), rate = gaffe(); if (rate) c.patience *= .75;
    s.evenements.push({ type: 'decroche', gaffe: rate });
  } else a.sonne = 0;
}

export function progresser(etat, s) {
  if (!etat.associe || !s.associe) return;
  const t = s.associe.temps, poste = POSTES.reduce((x, y) => t[y] > t[x] ? y : x);
  etat.associe.xp[poste]++;
}
