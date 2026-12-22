import test from 'node:test'; import assert from 'node:assert/strict';
import { etatNeuf, charger, sauver, exporter, importer, mettreDeCote, ancienne, CLE, SECOURS } from '../js/regles/etat.js';
import * as S from '../js/regles/service.js';
import { figerJournee, lireJournee } from '../js/regles/journee.js';
const boite = (o = {}) => ({ o, getItem(k) { return this.o[k] ?? null; }, setItem(k, v) { this.o[k] = String(v); }, removeItem(k) { delete this.o[k]; } });
const e = (o) => ({ ...etatNeuf(), ...o });

test('sauvegarde principale abîmée : la précédente prend le relais', () => {
  const b = boite(); sauver(b, e({ argent: 10 })); sauver(b, e({ argent: 20 })); b.o[CLE] = '{coup';
  assert.equal(charger(b).argent, 10);
  sauver(b, e({ argent: 30 })); assert.equal(charger(b).argent, 30); assert.equal(JSON.parse(b.o[SECOURS]).argent, 10, 'jamais remplacée par une copie abîmée');
});
test('sauvegarde d’une version future : mise à l’abri, pas écrasée', () => {
  const futur = '{"v":9,"argent":5000}', b = boite({ [CLE]: futur }); charger(b); sauver(b, e({})); assert.ok(Object.values(b.o).includes(futur));
});
test('code de sauvegarde : aller-retour, espaces tolérés, faux code refusé', () => {
  const x = e({ argent: 1234.5, jour: 14, vehicule: 'camion', ameliorations: ['grandfour'], associe: { poste: 'pate', xp: { four: 1, pate: 9, telephone: 0 } }, avis: Array(50).fill({ client: 'Léa', note: 4, texte: 'Très bon.' }) });
  const c = exporter(x), y = importer(`  ${c.slice(0, 20)}\n${c.slice(20)} `); assert.ok(c.length < 2500, String(c.length));
  for (const k of ['argent', 'jour', 'vehicule', 'ameliorations', 'associe']) assert.deepEqual(y[k], x[k]); assert.equal(y.avis.length, 30); assert.equal(y.avis[0].note, 4);
  for (const f of ['', 'bonjour', 'O2BOF-zzz', null, c.slice(0, 40)]) assert.equal(importer(f), null);
});
test('recommencer à zéro garde l’ancienne partie', () => { const b = boite(); mettreDeCote(b, e({ argent: 77, jour: 9 })); assert.equal(ancienne(b).argent, 77); assert.equal(ancienne(boite()), null); });
test('une journée interrompue reprend exactement où elle en était', () => {
  const x = e({ jour: 5, vehicule: 'camion', associe: { poste: 'pate', xp: { four: 0, pate: 0, telephone: 0 } } }), b = boite(), s = S.creerService(x, { pates: 7, chaleur: .9 });
  for (let i = 0; i < 900; i++) S.avancer(s, .05); const c = s.commandes.find((k) => !k.auFour); S.enfourner(s, c.id, ['tomate']);
  figerJournee(b, x, { phase: 'service', matin: { pates: 7, chaleur: .9 }, service: s }); const r = lireJournee(b, x);
  assert.equal(r.phase, 'service'); for (const k of ['t', 'pates', 'recette', 'ventes', 'partis', 'chaleur', 'id', 'foule', 'max']) assert.equal(r.service[k], s[k], k);
  assert.deepEqual(r.service.commandes, s.commandes); assert.deepEqual(r.service.four, s.four); assert.equal(r.service.etat, x);
  for (let i = 0; i < 9000 && !r.service.fini; i++) S.avancer(r.service, .05); assert.ok(r.service.fini);
});
test('jour 1 : le téléphone reste muet après une reprise', () => {
  const x = e({}), b = boite(), s = S.creerService(x, { pates: 9 }); figerJournee(b, x, { phase: 'service', matin: {}, service: s }); const r = lireJournee(b, x).service;
  for (let i = 0; i < 3000; i++) { S.avancer(r, .05); assert.ok(!r.appel); }
});
test('journée d’un autre jour ou abîmée : ignorée', () => {
  const x = e({ jour: 5 }), b = boite(); figerJournee(b, x, { phase: 'pate', matin: { chaleur: 1, pates: 0 } }); assert.equal(lireJournee(b, x).phase, 'pate'); assert.equal(lireJournee(b, e({ jour: 6 })), null);
  for (const v of ['{', '{}', '{"v":1,"jour":5,"phase":"service"}', '{"v":1,"jour":5,"phase":"zzz"}']) { b.o['o2bof.journee'] = v; assert.equal(lireJournee(b, x), null, v); }
});
test('anciens achats échangés contre les nouveaux, sans doublon', () => {
  const b = boite({ [CLE]: JSON.stringify({ v: 1, ameliorations: ['balai', 'four', 'parasol', 'robot'] }) }); assert.deepEqual(charger(b).ameliorations, ['robot', 'grandfour', 'parasol']);
});
