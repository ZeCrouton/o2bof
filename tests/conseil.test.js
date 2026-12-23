import { test } from 'node:test';
import assert from 'node:assert/strict';
import { etatPizza, conseil } from '../js/regles/four.js';

const p = (a, b, devant = 0) => ({ faces: [a, b], devant });
const s = (x) => ({ four: [null, null], feu: 60, pretes: [], pates: 5, cramee: 9.5, panne: 0, ...x });

test('l’état d’une pizza dit quoi en faire', () => {
  assert.equal(etatPizza(p(2, 1), 9.5), 'crue');
  assert.equal(etatPizza(p(6, 2), 9.5), 'tourne');
  assert.equal(etatPizza(p(7.5, 5), 9.5), 'tourne');
  assert.equal(etatPizza(p(8, 8), 9.5), 'parfaite');
  assert.equal(etatPizza(p(11, 8), 9.5), 'cramee');
});
test('un seul conseil à la fois, le plus urgent d’abord, avec le bouton à toucher', () => {
  assert.deepEqual(conseil(s({ four: [p(8, 8), p(11, 8)] })).cible, ['sortir', 1]);
  assert.deepEqual(conseil(s({ four: [p(6, 2), p(8, 8)] })).cible, ['sortir', 1]);
  assert.deepEqual(conseil(s({ four: [p(6, 2), null], feu: 20 })).cible, ['tourner', 0]);
  assert.deepEqual(conseil(s({ feu: 20, pretes: [{ id: 3 }] })).cible, ['buche']);
  assert.deepEqual(conseil(s({ pretes: [{ id: 3 }] })).cible, ['enfourner', 3]);
  assert.deepEqual(conseil(s({ pates: 0 })).cible, ['abaisser']);
  assert.equal(conseil(s({ four: [p(2, 1), null] })).cible, null);
  assert.match(conseil(s({ four: [null, p(6, 2)] })).texte, /pizza 2/);
});
