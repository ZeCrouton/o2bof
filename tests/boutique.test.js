import test from 'node:test'; import assert from 'node:assert/strict';
import { ARTICLES, acheter } from '../js/regles/boutique.js';
import { conditions, changerVehicule } from '../js/regles/vehicules.js';
import { etatNeuf } from '../js/regles/etat.js';
test('achat, refus, double achat', () => {
  const e = { ...etatNeuf(), argent: 259 }; assert.equal(acheter(e, 'grandfour'), false); assert.equal(e.argent, 259);
  e.argent = 400; assert.equal(acheter(e, 'grandfour'), true); assert.equal(e.argent, 140); assert.equal(acheter(e, 'grandfour'), false); assert.equal(e.argent, 140); assert.equal(acheter(e, 'yacht'), false);
  assert.equal(Object.keys(ARTICLES).length, 4);
});
test('petit camion : trois seuils', () => {
  const avis = (n, note) => Array(n).fill({ note }), e = { ...etatNeuf(), argent: 1800, avis: avis(10, 5) }; e.totaux.avis = 10;
  assert.ok(conditions(e).every((c) => c.ok)); for (const m of [{ argent: 1799 }, { totaux: { ...e.totaux, avis: 9 } }, { avis: avis(10, 4) }]) assert.equal(changerVehicule({ ...e, ...m }), false);
  assert.equal(changerVehicule(e), true); assert.equal(e.vehicule, 'camion'); assert.equal(e.argent, 0);
});
