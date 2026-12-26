import test from 'node:test'; import assert from 'node:assert/strict';
import { etatNeuf } from '../js/regles/etat.js'; import * as S from '../js/regles/service.js'; import { peutRelayer } from '../js/regles/four.js'; import { ETAPES } from '../js/ui/ecrans.js';
const jeu = (o) => ({ ...etatNeuf(), jour: 9, vehicule: 'camion', associe: { poste: 'pate', xp: { four: 9, pate: 0, telephone: 0 } }, ...o });
const service = (o) => { const s = S.creerService(jeu(o), { pates: 9 }, () => .5); s.prochaine = 0; S.avancer(s, .05); s.prochaine = s.prochainAppel = Infinity; return [s, s.commandes[0]]; };
test('le four ne se partage que si l’associé y est', () => {
  for (const poste of ['pate', 'telephone']) { const e = jeu({ associe: { poste, xp: { four: 9, pate: 0, telephone: 0 } }, matin: { jour: 9, relais: true } }); assert.equal(peutRelayer(e), false); assert.equal(S.creerService(e, {}).relais, false); }
  const e = jeu(); e.associe.poste = 'four'; assert.ok(peutRelayer(e)); const l = jeu({ vehicule: 'luxe' }); l.associe.second = 'four'; assert.ok(peutRelayer(l)); assert.equal(peutRelayer(etatNeuf()), false);
});
test('au comptoir : à faire, en cours, au four, cuite, servie', () => {
  const [s, c] = service(); assert.equal(S.etapeDe(s, c), 'faire'); assert.equal(S.etapeDe(s, c, true), 'cours'); S.enfourner(s, c.id, S.RECETTES[c.recette].ingredients); assert.equal(S.etapeDe(s, c), 'four');
  s.four[0].temps = 8; assert.equal(S.etapeDe(s, c), 'cuite'); s.four[0].temps = 20; assert.equal(S.etapeDe(s, c), 'brule'); S.sortir(s, 0); assert.equal(S.etapeDe(s, c), 'servie');
});
test('livraison et départ', () => { const [s, c] = service(); c.livraison = true; S.enfourner(s, c.id, []); s.four[0].temps = 8; S.sortir(s, 0); assert.equal(S.etapeDe(s, c), 'livrer'); c.etape = 'route'; assert.equal(S.etapeDe(s, c), 'route'); c.attente = 1e4; S.avancer(s, .05); assert.equal(S.etapeDe(s, c), 'partie'); });
test('au four soi-même : il garnit, puis à enfourner', () => { const e = jeu({ matin: { jour: 9, relais: true } }); const [s, c] = service({ ...e, associe: { ...e.associe, poste: 'four' } }); assert.equal(S.etapeDe(s, c), 'garnit'); for (let i = 0; i < 80; i++) S.avancer(s, .05); assert.equal(S.etapeDe(s, c), 'enfourner'); for (const k of ['garnit', 'enfourner', 'faire', 'cours', 'four', 'cuite', 'brule', 'livrer', 'route', 'servie', 'partie']) assert.ok(ETAPES[k]); });
