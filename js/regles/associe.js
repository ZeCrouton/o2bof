// L'associé : un poste à la fois, des progrès, et quelques gaffes.
import { PARFAITE, CRAMEE } from './cuisson.js';
export const POSTES = ['four', 'pate', 'telephone'];
export const niveau = (xp) => xp >= 8 ? 3 : xp >= 3 ? 2 : 1;
const GAFFE = [.2, .12, .06], PETRIR = [9, 7, 5], CALME = [.9, .85, .8], STOCK = 8, TRAJET = 1.5;

export const doitArriver = (etat) => etat.vehicule !== 'roulotte' && !etat.associe;
export function engager(etat) { etat.associe = { poste: 'four', xp: { four: 0, pate: 0, telephone: 0 } }; }

export const equiper = (etat) => etat.associe ? { delai: 0, petrin: 0, sonne: 0, temps: { four: 0, pate: 0, telephone: 0 } } : null;
const niv = (s, poste) => niveau(s.etat.associe.xp[poste]) - 1;
// Avec le camion de luxe, il tient aussi un second poste.
export const postes = (etat) => etat.associe ? [etat.associe.poste, ...(etat.vehicule === 'luxe' && etat.associe.second && etat.associe.second !== etat.associe.poste ? [etat.associe.second] : [])] : [];
const enPoste = (s, poste) => s.associe && !s.relais && s.associe.delai <= 0 && postes(s.etat).includes(poste);
export const lenteur = (s) => enPoste(s, 'telephone') ? CALME[niv(s, 'telephone')] : 1;

export const pateFraiche = (s) => enPoste(s, 'pate') ? 1 : 0; // en euros par pizza

export function changerPoste(s, poste) {
  if (!s.associe || !POSTES.includes(poste) || postes(s.etat).includes(poste)) return false;
  if (s.etat.vehicule === 'luxe') s.etat.associe.second = s.etat.associe.poste;
  s.etat.associe.poste = poste; Object.assign(s.associe, { delai: TRAJET, petrin: 0, sonne: 0 });
  return true;
}

// outils : { sortir, decrocher }, fournis par le service.
export function travailler(s, dt, outils) {
  const a = s.associe; if (!a) return;
  for (const p of postes(s.etat)) a.temps[p] += dt;
  if (a.delai > 0) { a.delai -= dt; return; }
  const gaffe = (p) => s.alea() < GAFFE[niv(s, p)] * (s.etat.ameliorations.includes('oreillette') ? .5 : 1);
  if (enPoste(s, 'four')) {
    for (const [place, p] of s.four.entries()) {
      if (!p) continue;
      if (p.vise === undefined) { p.gaffe = gaffe('four'); p.vise = !p.gaffe ? PARFAITE + .3 + s.alea() * .9 : s.alea() < .5 ? PARFAITE - 1.2 : (s.cramee ?? CRAMEE) + .7; }
      if (p.temps >= p.vise) { const resultat = outils.sortir(s, place); a.delai = .6; s.evenements.push({ type: 'sortie', place, client: p.id, gaffe: p.gaffe, resultat }); return; }
    }
  }
  if (enPoste(s, 'pate')) {
    if (s.pates >= STOCK) a.petrin = 0;
    else if ((a.petrin += dt) >= PETRIR[niv(s, 'pate')]) {
    a.petrin = 0; const rate = gaffe('pate'); if (!rate) s.pates++;
    s.evenements.push({ type: 'pate', gaffe: rate });
    }
  }
  if (enPoste(s, 'telephone') && s.appel) {
    if ((a.sonne += dt) < 2) return;
    a.sonne = 0; const c = outils.decrocher(s), rate = gaffe('telephone'); if (rate) c.patience *= .75;
    s.evenements.push({ type: 'decroche', gaffe: rate });
  } else a.sonne = 0;
}

export function progresser(etat, s) {
  if (!etat.associe || !s.associe) return;
  const t = s.associe.temps, poste = POSTES.reduce((x, y) => t[y] > t[x] ? y : x);
  etat.associe.xp[poste] += etat.ameliorations.includes('oreillette') ? 2 : 1;
}
