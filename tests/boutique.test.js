import test from 'node:test'; import assert from 'node:assert/strict';
import { ARTICLES, CAMION, acheter, conditionsCamion, acheterCamion } from '../js/regles/boutique.js';
import { etatNeuf } from '../js/regles/etat.js';
test('achat, refus, double achat', () => {
  const e = { ...etatNeuf(), argent: 259 }; assert.equal(acheter(e, 'grandfour'), false); assert.equal(e.argent, 259);
  e.argent = 400; assert.equal(acheter(e, 'grandfour'), true); assert.equal(e.argent, 140); assert.equal(acheter(e, 'grandfour'), false); assert.equal(e.argent, 140); assert.equal(acheter(e, 'yacht'), false);
  assert.equal(Object.keys(ARTICLES).length, 5);
});
test('camion : trois seuils', () => {
  const avis = (n, note) => Array(n).fill({ note }), e = { ...etatNeuf(), argent: 1800, avis: avis(10, 5) };
  assert.ok(conditionsCamion(e).every((c) => c.ok));
  for (const m of [{ argent: 1799 }, { avis: avis(9, 5) }, { avis: avis(10, 4) }]) assert.equal(acheterCamion({ ...e, ...m }), false);
  assert.equal(acheterCamion(e), true); assert.equal(e.vehicule, 'camion'); assert.equal(e.argent, 1800 - CAMION.prix); assert.equal(acheterCamion(e), false);
});
