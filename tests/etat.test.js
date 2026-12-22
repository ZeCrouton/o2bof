import test from 'node:test'; import assert from 'node:assert/strict';
import { etatNeuf, charger, sauver } from '../js/regles/etat.js';
const boite = (v) => ({ v, getItem() { return this.v ?? null; }, setItem(_, x) { this.v = x; } });
test('rien ou illisible : partie neuve', () => {
  for (const v of [null, '{oups', '42', 'null', '[]', '{"v":99}']) assert.deepEqual(charger(boite(v)), etatNeuf());
  assert.deepEqual(charger({ getItem() { throw new Error('bloqué'); } }), etatNeuf());
  assert.deepEqual(charger(undefined), etatNeuf());
});
test('sauvegarde impossible : pas de plantage', () => {
  assert.equal(sauver({ setItem() { throw new Error('plein'); } }, etatNeuf()), false);
  assert.equal(sauver(undefined, etatNeuf()), false);
});
test('aller-retour', () => {
  const b = boite(), e = { ...etatNeuf(), argent: 123.5, jour: 7, ameliorations: ['grandfour'], sale: true };
  assert.equal(sauver(b, e), true); assert.deepEqual(charger(b), e);
});
test('champs abîmés réparés', () => {
  const e = charger(boite(JSON.stringify({ v: 1, argent: 'x', jour: -3, vehicule: 'fusee', ameliorations: 'four', avis: [{ note: 5, texte: 'ok', client: 'A' }, null, { note: 'z' }] })));
  assert.equal(e.argent, 0); assert.equal(e.jour, 1); assert.equal(e.vehicule, 'roulotte'); assert.deepEqual(e.ameliorations, []); assert.equal(e.avis.length, 1);
});
test('notes hors barème ramenées entre 1 et 5', () => {
  const e = charger(boite(JSON.stringify({ v: 1, avis: [{ note: 99, texte: 'a' }, { note: -4, texte: 'b' }, { note: 3.4, texte: 'c' }] })));
  assert.deepEqual(e.avis.map((a) => a.note), [5, 1, 3]);
});
