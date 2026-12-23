import { test } from 'node:test';
import assert from 'node:assert/strict';
import * as S from '../js/regles/service.js';
import { etatNeuf, charger } from '../js/regles/etat.js';
import { preparerMatin, cloturer } from '../js/regles/journee.js';
import { SPECIALES, tirerSpeciale, verdict } from '../js/regles/speciales.js';
import { possede } from '../js/regles/deco.js';

const jeu = (id, x) => Object.assign(etatNeuf(), { jour: 12, vehicule: 'camion', ...(id && { matin: { jour: 12, imprevu: null, defi: { id: 'ventes', but: 99, gain: 1 }, special: id } }) }, x);
const passer = (s, t) => { for (let k = 0; k < Math.round(t / .05); k++) S.avancer(s, .05); };
const service = (id) => { const s = S.creerService(jeu(id), {}, () => .5); s.prochaine = s.prochainAppel = Infinity; return s; };
const servir = (s, c) => { s.pates = 9; S.enfourner(s, c.id, S.RECETTES[c.recette].ingredients); const i = s.four.findIndex((p) => p?.id === c.id); s.four[i].temps = 8; return S.sortir(s, i); };

test('rare et surprise : rien avant le jour 6, 3 journées normales entre deux, jamais deux fois de suite', () => {
  assert.equal(tirerSpeciale(jeu(null, { jour: 5 }), () => 0), null);
  assert.ok(tirerSpeciale(jeu(null, { jour: 6 }), () => 0));
  assert.equal(tirerSpeciale(jeu(null, { speciale: { jour: 9, id: 'noce' } }), () => 0), null);
  assert.notEqual(tirerSpeciale(jeu(null, { speciale: { jour: 8, id: 'noce' } }), () => 0), 'noce');
  assert.equal(tirerSpeciale(jeu(null), () => .9), null);
  let n = 9; const alea = () => (n = (n * 16807) % 2147483647) / 2147483647, e = jeu(null, { jour: 6 }); let total = 0; for (let i = 0; i < 2000; i++) { preparerMatin(e, alea); if (e.matin.special) total++; e.jour++; }
  assert.ok(total > 2000 * .14 && total < 2000 * .22, String(total));
});
test('une journée spéciale remplace l’imprévu et se garde dans la sauvegarde', () => {
  const e = jeu(null); preparerMatin(e, () => 0); assert.ok(SPECIALES[e.matin.special]); assert.equal(e.matin.imprevu, null); assert.deepEqual(e.speciale, { jour: 12, id: e.matin.special });
  const r = charger({ getItem: () => JSON.stringify(e) }); assert.equal(r.matin.special, e.matin.special); assert.deepEqual(r.speciale, e.speciale);
});
test('la noce : deux commandes de trois, prime si 5 sont servies', () => {
  const s = service('noce'); passer(s, 20); assert.equal(s.commandes.length, 3); assert.ok(s.commandes.every((c) => c.special === 'noce')); for (const c of [...s.commandes]) servir(s, c);
  passer(s, 57); assert.equal(s.commandes.length, 3); for (const c of [...s.commandes].slice(0, 2)) servir(s, c); assert.equal(s.special.ok, 5); assert.equal(verdict(s, 2).montant, 120);
});
test('la fête : trois pizzas à la carte, foule, pourboires en plus', () => {
  const s = service('fete'), n = service(null); assert.equal(s.special.carte.length, 3); assert.ok(s.foule < n.foule);
  s.prochaine = n.prochaine = 0; S.avancer(s, .05); S.avancer(n, .05); assert.ok(s.special.carte.includes(s.commandes[0].recette));
  n.commandes[0].recette = s.commandes[0].recette; assert.equal(servir(s, s.commandes[0]).vente - servir(n, n.commandes[0]).vente, 4);
});
test('le concours : le jury commande trois fois et note', () => {
  const s = service('concours'); for (const t of [31, 35, 35]) { passer(s, t); const c = s.commandes.find((x) => x.special === 'jury'); assert.ok(c); servir(s, c); }
  assert.equal(s.special.notes.length, 3); assert.ok(verdict(s, 1).gagne);
});
test('le duel : un point par client content, Tonio vend de son côté et prend les clients perdus', () => {
  const s = service('tonio'); s.prochaine = 0; S.avancer(s, .05); s.prochaine = Infinity; assert.ok(s.special.lui > 0 && s.special.lui < 1); servir(s, s.commandes[0]); assert.equal(s.special.moi, 1); assert.ok(verdict(s, 1).gagne);
  s.prochaine = s.t; S.avancer(s, .05); s.prochaine = Infinity; s.commandes[0].attente = 999; S.avancer(s, .05); assert.ok(s.special.lui > 2); assert.equal(verdict(s, 1).gagne, false);
});
test('gagner rapporte la prime et un tablier introuvable ailleurs, une seule fois', () => {
  const s = service('tonio'); s.special.moi = 5; const avant = s.etat.argent, b = cloturer(s.etat, s, 1);
  assert.equal(b.special.gagne, true); assert.equal(b.special.tablier, 'vainqueur'); assert.ok(possede(s.etat, 'tablier', 'vainqueur')); assert.ok(b.extras.some((x) => x.montant === 120)); assert.ok(s.etat.argent >= avant);
  const t = S.creerService(s.etat, {}, () => .5); t.special = { id: 'tonio', moi: 5, lui: 0 }; assert.equal(cloturer(s.etat, t, 1).special.tablier, null);
});
test('la journée spéciale en cours se reprend', () => { const s = service('noce'); passer(s, 20); const r = S.reprendre(s.etat, JSON.parse(JSON.stringify(S.figer(s)))); assert.equal(r.special.id, 'noce'); assert.equal(r.special.lots, 1); });
