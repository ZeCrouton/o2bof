import { test } from 'node:test';
import assert from 'node:assert/strict';
import { PARADE, glissade, AVANTAGES } from '../js/regles/parade.js';

test('l’ancien part, le nouveau arrive et s’arrête pile à sa place', () => {
  assert.deepEqual(glissade(0), { ancien: true, x: 0, pique: 0 });
  assert.ok(glissade(PARADE.echange - .01).x < -15);
  const entre = glissade(PARADE.echange); assert.equal(entre.ancien, false); assert.ok(entre.x > 15);
  assert.deepEqual(glissade(PARADE.stop), { ancien: false, x: 0, pique: 0 });
  assert.deepEqual(glissade(PARADE.fin + 9), { ancien: false, x: 0, pique: 0 });
  assert.ok(Math.abs(glissade(PARADE.stop - .25).pique) > 0);
});
test('chaque véhicule achetable annonce trois ou quatre avantages, l’associé seulement s’il existe', () => {
  for (const v of ['camion', 'gros', 'luxe']) assert.ok([3, 4].includes(AVANTAGES(v, true).length));
  assert.ok(!AVANTAGES('luxe', false).some((x) => /Mr\.N/.test(x)));
});
