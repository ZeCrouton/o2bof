import test from 'node:test'; import assert from 'node:assert/strict';
import { creerSuivi, depart, retenir, MAX, CLE } from '../js/regles/fluidite.js';
const jouer = (debut, duree, n = 1500) => { let p = debut, garde = null; const s = creerSuivi(p, { changer: (x) => { p = x; }, confirmer: (x) => { garde = x; } }); for (let i = 0; i < n; i++) s(duree(p, i)); return { p, garde }; };
const coffre = (v) => { const m = { [CLE]: v }; return { getItem: (c) => m[c] ?? null, setItem: (c, x) => { m[c] = x; } }; };
test('un téléphone rapide garde le plus beau rendu', () => assert.deepEqual(jouer(MAX, () => .0167), { p: MAX, garde: null }));
test('quelques à-coups isolés ne changent rien', () => assert.equal(jouer(MAX, (p, i) => i % 7 ? .0167 : .06).p, MAX));
test('un téléphone moyen descend juste ce qu’il faut, et on le retient', () => assert.deepEqual(jouer(MAX, (p) => [.012, .014, .016, .0165, .022, .026][p]), { p: 3, garde: 3 }));
test('un téléphone très lent finit au plus léger', () => assert.deepEqual(jouer(MAX, (p) => [.03, .036, .04, .05, .07, .09][p]), { p: 0, garde: 0 }));
test('écran bridé à 30 images par seconde : on revient au beau rendu sans rien retenir', () => assert.deepEqual(jouer(MAX, () => .0333), { p: MAX, garde: null }));
test('une absence n’est pas prise pour de la lenteur', () => assert.equal(jouer(MAX, (p, i) => i % 50 ? .0167 : 5).p, MAX));
test('au lancement : palier retenu, un cran de mieux après une semaine, et rien d’illisible', () => {
  const c = coffre(null); assert.equal(depart(c), MAX); assert.equal(depart(c, { memoire: 2 }), 3); retenir(c, 1, 0);
  assert.equal(depart(c, { maintenant: 1000 }), 1); assert.equal(depart(c, { maintenant: 7e8 }), 2);
  for (const x of ['zut', '{"p":9}', '{"p":1.5}', '{"p":-1}']) assert.equal(depart(coffre(x)), MAX); assert.equal(depart(null), MAX);
});
