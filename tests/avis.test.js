import test from 'node:test'; import assert from 'node:assert/strict';
import { noter, composerAvis, moyenne, repondre } from '../js/regles/avis.js';
import { TEXTES, CLIENTS, REACTIONS } from '../js/regles/textes.js';
const ok = { attenteRatio: .3, cuisson: 'parfaite', erreurs: 0, sale: false };
test('barème', () => {
  assert.equal(noter(ok), 5); assert.equal(noter({ ...ok, attenteRatio: .56 }), 4); assert.equal(noter({ ...ok, attenteRatio: .55 }), 5);
  assert.equal(noter({ ...ok, cuisson: 'crue' }), 4); assert.equal(noter({ ...ok, cuisson: 'cramee' }), 3);
  assert.equal(noter({ ...ok, erreurs: 2 }), 3); assert.equal(noter({ ...ok, sale: true }), 4);
  assert.equal(noter({ attenteRatio: 1, cuisson: 'cramee', erreurs: 5, sale: true }), 1);
  assert.equal(noter({ ...ok, parti: true }), 1); assert.equal(noter({ ...ok, telephone: true }), 2);
});
test('textes : au moins 6 par cas, sans doublon', () => {
  for (const k of ['super', 'attente', 'crue', 'cramee', 'erreur', 'sale', 'parti', 'telephone']) { assert.ok(TEXTES[k].length >= 6, k); assert.equal(new Set(TEXTES[k]).size, TEXTES[k].length); }
  assert.ok(CLIENTS.length >= 12); for (const r of ['poli', 'geste', 'piquant']) assert.ok(REACTIONS[r].mieux.length);
});
test('le texte parle du défaut principal', () => {
  assert.ok(TEXTES.cramee.includes(composerAvis({ ...ok, attenteRatio: .9, cuisson: 'cramee' }, () => 0).texte));
  assert.ok(TEXTES.attente.includes(composerAvis({ ...ok, attenteRatio: .9 }, () => .99).texte));
});
test('moyenne sur les 30 derniers', () => {
  assert.equal(moyenne([]), null);
  assert.equal(moyenne([...Array(20).fill({ note: 1 }), ...Array(30).fill({ note: 5 })]), 5);
});
test('réponses', () => {
  const a = () => ({ client: 'X', note: 3, texte: 't' });
  let r = a(); assert.equal(repondre(r, 'geste', () => .9).argent, -8); assert.equal(r.note, 4); assert.equal(repondre(r, 'geste', () => 0), null);
  r = a(); repondre(r, 'piquant', () => .1); assert.equal(r.note, 4); r = a(); repondre(r, 'piquant', () => .9); assert.equal(r.note, 2);
  r = a(); repondre(r, 'poli', () => .1); assert.equal(r.note, 4); r = a(); repondre(r, 'poli', () => .9); assert.equal(r.note, 3);
  r = { note: 1 }; repondre(r, 'piquant', () => .9); assert.equal(r.note, 1);
});
