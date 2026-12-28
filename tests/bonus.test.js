import test from 'node:test'; import assert from 'node:assert/strict'; import { BONUS } from '../js/regles/surprises.js'; import { DEMOS } from '../js/ui/demos.js';
test('bonus : chacun a sa démonstration sur le carton', () => { assert.deepEqual(Object.keys(DEMOS).sort(), Object.keys(BONUS).sort()); for (const d of Object.values(DEMOS)) assert.match(d, /^<svg/); });
