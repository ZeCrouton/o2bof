import { test } from 'node:test';
import assert from 'node:assert/strict';
import * as S from '../js/regles/service.js';
import { etatNeuf } from '../js/regles/etat.js';
import { peutRelayer, tourner, ajouterBuche, figure } from '../js/regles/four.js';

const jeu = (xp = 8, relais = true) => Object.assign(etatNeuf(), { jour: 9, vehicule: 'camion', associe: { poste: 'four', xp: { four: xp, pate: 0, telephone: 0 } }, matin: { jour: 9, imprevu: null, defi: null, relais } });
const passer = (s, t) => { for (let k = 0; k < Math.round(t / .05); k++) S.avancer(s, .05); };
const chauffer = (s, t) => { for (let k = 0; k < Math.round(t / .05); k++) { s.feu = 60; S.avancer(s, .05); } };
const service = () => { const s = S.creerService(jeu(), {}, () => .5); s.prochaine = s.prochainAppel = Infinity; return s; };
const commande = (s) => { s.prochaine = s.t; S.avancer(s, .05); s.prochaine = Infinity; return s.commandes.at(-1); };

test('proposé seulement avec trois points au four', () => { assert.equal(peutRelayer(jeu(7)), false); assert.equal(peutRelayer(jeu(8)), true); assert.equal(S.creerService(jeu(8, false)).relais, false); assert.equal(S.creerService(jeu(7)).relais, false); });
test('il garnit à ta place, tu enfournes', () => { const s = service(), c = commande(s); passer(s, 4); assert.equal(s.pretes.length, 1); assert.deepEqual(s.pretes[0].ingredients, S.RECETTES[c.recette].ingredients); assert.equal(s.four[0], null); const n = s.pates; assert.equal(S.enfournerPrete(s, c.id), 0); assert.equal(s.pretes.length, 0); assert.equal(s.pates, n - 1); });
test('le côté flammes cuit plus vite ; retournée à mi-cuisson, la pizza est régulière', () => {
  const s = service(), c = commande(s); passer(s, 4); S.enfournerPrete(s, c.id); const p = s.four[0];
  chauffer(s, 3.8); assert.ok(p.faces[0] > p.faces[1] * 2); tourner(s, 0); chauffer(s, 3.8);
  assert.ok(Math.abs(p.faces[0] - p.faces[1]) < .2); const r = S.sortir(s, 0); assert.equal(r.cuisson, 'parfaite'); assert.equal(r.regulier, true);
});
test('jamais retournée : une moitié crame pendant que l’autre reste crue', () => { const s = service(), c = commande(s); passer(s, 4); S.enfournerPrete(s, c.id); chauffer(s, 7); assert.equal(figure(s.four[0], s.cramee), 'cramee'); assert.ok(s.four[0].faces[1] < 7); });
test('le feu baisse, une bûche le remonte, et il change la vitesse', () => {
  const s = service(); s.feu = 60; passer(s, 5); assert.ok(s.feu < 45); const a = s.feu; ajouterBuche(s); assert.equal(s.feu, a + 25);
  for (let i = 0; i < 9; i++) ajouterBuche(s); assert.equal(s.feu, 100);
  const vitesse = (feu) => { const x = service(), c = commande(x); passer(x, 4); S.enfournerPrete(x, c.id); x.feu = feu; passer(x, 1); return x.four[0].faces[0]; };
  assert.ok(vitesse(100) > vitesse(60)); assert.ok(vitesse(60) > vitesse(20));
});
test('il ne tient pas d’autre poste, et la journée en cours se reprend', () => { const s = service(); s.etat.associe.poste = 'pate'; s.pates = 1; passer(s, 20); assert.equal(s.pates, 1); const c = commande(s); passer(s, 4); S.enfournerPrete(s, c.id); const r = S.reprendre(s.etat, JSON.parse(JSON.stringify(S.figer(s)))); assert.equal(r.relais, true); assert.deepEqual(r.four[0].faces, s.four[0].faces); });
