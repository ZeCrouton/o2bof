import test from 'node:test'; import assert from 'node:assert/strict';
import { etatNeuf, charger } from '../js/regles/etat.js'; import { preparerMatin } from '../js/regles/journee.js';
const graine = (n) => () => (n = (n * 16807) % 2147483647) / 2147483647, sortes = (m) => [m.special && 'special', m.imprevu && 'imprevu', m.show && 'show', m.soir].filter(Boolean);
function vivre(vehicule, n = 3000) { const a = graine(41), e = { ...etatNeuf(), vehicule }, l = []; e.totaux.reservations = 1; for (e.jour = 1; e.jour <= n; e.jour++) { preparerMatin(e, a); l.push({ s: sortes(e.matin), resa: !!e.matin.resa }); } return l; }
for (const v of ['roulotte', 'camion', 'luxe']) test(`${v} : une surprise au plus, jamais deux jours de suite, les jours ordinaires dominent`, () => {
  const l = vivre(v); l.forEach((x, i) => { assert.ok(x.s.length <= 1); if (x.s.length) { assert.ok(!x.resa); assert.ok(!l[i + 1]?.s.length); } if (x.resa) assert.ok(!l[i + 1]?.resa); });
  const libres = l.filter((x) => !x.s.length && !x.resa).length / l.length; assert.ok(libres > .5 && libres < .7, String(libres));
  for (const k of ['special', 'imprevu', 'show', 'terrasse', 'descente']) assert.ok(l.some((x) => x.s[0] === k), k);
});
test('découverte : terrasse au jour 2, show au jour 4', () => { const l = vivre('roulotte', 5); assert.deepEqual(l.map((x) => x.s[0]), [undefined, 'terrasse', undefined, 'show', undefined]); });
test('le rythme et le secret du soir passent la sauvegarde ; une vieille partie démarre sans', () => {
  const e = { ...etatNeuf(), jour: 2 }; preparerMatin(e, graine(5)); const lu = (o) => charger({ getItem: () => JSON.stringify(o) }); assert.equal(lu(e).matin.soir, 'terrasse'); assert.deepEqual(lu(e).rythme, { jour: 2, resa: 0, vus: { terrasse: 2 } });
  const { rythme, ...vieux } = e; assert.deepEqual(lu(vieux).rythme, { jour: 0, resa: 0, vus: {} });
});
for (const v of ['roulotte', 'camion', 'luxe']) test(`${v} : le Bofs show revient régulièrement, sans étouffer les imprévus`, () => {
  const l = vivre(v), j = l.flatMap((x, i) => x.s[0] === 'show' ? [i] : []), ecarts = j.slice(1).map((x, i) => x - j[i]).sort((a, b) => a - b);
  assert.ok(l.length / j.length < 15, String(l.length / j.length)); assert.ok(ecarts[Math.floor(ecarts.length * .9)] <= 21); assert.ok(l.filter((x) => x.s[0] === 'imprevu').length > l.length / 18);
});
