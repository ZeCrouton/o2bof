import test from 'node:test'; import assert from 'node:assert/strict';
import { creerPate, tirer, relacher, resultatPate, SENSIBLE } from '../js/regles/pate.js';
// rythme : agrandissement par seconde.
const etaler = (rythme, but = 1) => { const p = creerPate(); let max = 0, t = 0; while (p.r < but && !p.dechiree && t < 20) { tirer(p, rythme / 60); relacher(p, 1 / 60); max = Math.max(max, p.tension); t += 1 / 60; } return { p, max, t }; };
test('un geste tranquille ne déchire jamais', () => { for (const v of [.1, .2, .24]) { const { p, max } = etaler(v); assert.ok(!p.dechiree); assert.ok(max < SENSIBLE); assert.equal(resultatPate(p).nb, 5); } });
test('un geste trop rapide déchire la pâte avant la bonne taille', () => { const { p } = etaler(.6); assert.ok(p.dechiree); assert.ok(p.r < .9); assert.deepEqual(resultatPate(p), { nom: 'déchirée', nb: 2 }); });
test('on est prévenu avant que ça craque', () => { const p = creerPate(); let alerte = 0; while (!p.dechiree) { tirer(p, .5 / 60); relacher(p, 1 / 60); if (p.tension > SENSIBLE) alerte += 1 / 60; } assert.ok(alerte > .25, String(alerte)); });
test('ralentir détend la pâte', () => { const p = creerPate(); while (p.tension < .8) { tirer(p, .5 / 60); relacher(p, 1 / 60); } relacher(p, .8); assert.equal(p.tension, 0); assert.ok(!p.dechiree); });
test('tailles', () => assert.deepEqual([.5, .8, 1, 1.2].map((r) => resultatPate({ r }).nb), [3, 3, 5, 2]));
