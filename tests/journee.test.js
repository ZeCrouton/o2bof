import test from 'node:test'; import assert from 'node:assert/strict';
import { phaseSuivante, bilan, cloturer, resultatPate } from '../js/regles/journee.js';
import { etatCuisson } from '../js/regles/cuisson.js';
import { etatNeuf } from '../js/regles/etat.js';
test('ordre des phases', () => { let p = 'four'; const v = [p]; for (let i = 0; i < 6; i++) v.push(p = phaseSuivante(p)); assert.deepEqual(v, ['four', 'pate', 'service', 'nettoyage', 'bilan', 'boutique', 'four']); });
test('avec le robot, plus de ménage', () => { assert.equal(phaseSuivante('service', ['robot']), 'bilan'); assert.equal(phaseSuivante('service', []), 'nettoyage'); });
test('bilan et clôture', () => {
  const s = { recette: 80, ventes: 8, enfournees: 9, avis: [{ note: 5 }], partis: 1 }, e = etatNeuf();
  const b = bilan(s); assert.equal(b.ingredients, 22.5); assert.equal(b.emplacement, 15); assert.equal(b.net, 42.5);
  cloturer(e, s, .5); assert.equal(e.argent, 42.5); assert.equal(e.jour, 2); assert.equal(e.sale, true); assert.equal(e.avis.length, 1);
  cloturer(e, { recette: 0, ventes: 0, enfournees: 0, avis: [], partis: 0 }, 1); assert.equal(e.argent, 27.5); assert.equal(e.sale, false);
  e.argent = 0; cloturer(e, { recette: 0, ventes: 0, enfournees: 0, avis: [], partis: 0 }, 1); assert.equal(e.argent, 0, 'jamais de dette');
});
test('cuisson', () => {
  assert.equal(etatCuisson(6.9), 'crue'); assert.equal(etatCuisson(7), 'parfaite'); assert.equal(etatCuisson(9.5), 'parfaite'); assert.equal(etatCuisson(9.6), 'cramee');
});
test('pâte', () => { assert.deepEqual([.5, .8, 1, 1.2].map((r) => resultatPate(r).nb), [3, 3, 5, 2]); });
