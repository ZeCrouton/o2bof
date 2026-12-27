import test from 'node:test'; import assert from 'node:assert/strict';
import { AIDES, prendreAide, jeterAide, dejaPose, tauxTotal } from '../js/regles/aides.js';
import { etatNeuf, charger, exporter, importer } from '../js/regles/etat.js'; import * as S from '../js/regles/service.js';
import { cloturer } from '../js/regles/journee.js'; import { niveau } from '../js/regles/associe.js';
const e = (aides = [], o) => ({ ...etatNeuf(), aides, ...o }), service = (aides, o, alea = () => .5) => S.creerService(e(aides, o), { pates: 9, chaleur: 1 }, alea);
const passer = (s, t) => { for (let i = 0; i < t * 20; i++) S.avancer(s, .05); };
test('acheter, jeter sans remboursement, racheter', () => {
  const x = e([], { argent: 130 }); assert.ok(prendreAide(x, 'antiseche')); assert.equal(x.argent, 70); assert.equal(prendreAide(x, 'antiseche'), false);
  assert.ok(jeterAide(x, 'antiseche')); assert.equal(x.argent, 70); assert.equal(jeterAide(x, 'antiseche'), false); assert.ok(prendreAide(x, 'antiseche')); assert.equal(x.argent, 10); assert.equal(prendreAide(x, 'olives'), false); assert.equal(prendreAide(x, 'toString'), false);
});
test('gardées par la sauvegarde et le code, anciennes parties comprises', () => {
  const lu = (o) => charger({ getItem: () => JSON.stringify(o) }); assert.deepEqual(lu({ ...e(), aides: ['olives', 'olives', 'x', 3] }).aides, ['olives']);
  const { aides, ...vieux } = e(); assert.deepEqual(lu(vieux).aides, []); assert.deepEqual(importer(exporter(e(['base']))).aides, ['base']);
});
test('la caisse retient la part de chaque aide', () => {
  const x = e(['antiseche', 'base'], { argent: 500 }), s = S.creerService(x, {}, () => .5); s.recette = 200; const b = cloturer(x, s, 1);
  assert.deepEqual(b.extras.filter((q) => q.montant < 0), [{ nom: 'Antisèche', montant: -10 }, { nom: AIDES.base.nom, montant: -16 }]); assert.equal(b.net, 200 - 15 - 26 + b.extras.filter((q) => q.montant > 0).reduce((a, q) => a + q.montant, 0));
  assert.equal(tauxTotal(Object.keys(AIDES)), 37);
});
test('rien vendu : rien retenu', () => { const x = e(['olives']), s = S.creerService(x, {}, () => .5); assert.equal(cloturer(x, s, 1).extras.filter((q) => q.montant < 0).length, 0); });
test('répondeur : aucun appel manqué', () => { const s = service(['repondeur'], { jour: 5 }); s.prochaine = Infinity; while (!s.appel) S.avancer(s, .05); passer(s, 1.7); assert.equal(s.appel, null); assert.equal(s.commandes.length, 1); assert.equal(s.stats.rates, 0); });
test('minuteur : sonne une fois, et le vert dure 3 secondes de plus', () => { const s = service(['minuteur']); assert.equal(s.cramee, 12.5); s.four[0] = { id: 99, recette: 'reine', ingredients: [], temps: 0 }; passer(s, 9); assert.equal(s.evenements.filter((x) => x.type === 'cuite').length, 1); });
test('pâtons : jamais à court', () => { const s = S.creerService(e(['patons']), { pates: 0 }, () => .5); for (let i = 0; i < 20; i++) { s.commandes = [{ id: i, recette: 'reine' }]; s.four.fill(null); assert.equal(S.enfourner(s, i, []), 0); } assert.equal(s.enfournees, 20); });
test('olives : 25 % de patience en plus au comptoir', () => { const p = (a) => { const s = service(a); while (!s.commandes.length) S.avancer(s, .05); return s.commandes[0].patience; }; assert.equal(p(['olives']), p([]) * 1.25); });
test('sauce et mozza : seulement si la recette en demande', () => { const s = service(['base']); assert.deepEqual(dejaPose(s, S.RECETTES.reine.ingredients), ['tomate', 'mozza']); assert.deepEqual(dejaPose(s, S.RECETTES.montagnarde.ingredients), []); assert.deepEqual(dejaPose(service([]), S.RECETTES.reine.ingredients), []); });
test('quand Mr.N garnit, les aides de garniture ne coûtent rien', () => {
  const x = e(['antiseche', 'base', 'minuteur'], { jour: 9, vehicule: 'camion', associe: { poste: 'four', xp: { four: 9, pate: 0, telephone: 0 } }, matin: { jour: 9, relais: true, defi: null } }); assert.equal(niveau(9), 3);
  const s = S.creerService(x, {}, () => .5); assert.ok(s.relais); assert.deepEqual(s.aides, ['minuteur']); s.four[0] = { id: 99, recette: 'reine', ingredients: [], temps: 0, faces: [8, 8], devant: 0 }; S.avancer(s, .05); assert.ok(s.evenements.some((q) => q.type === 'cuite'));
});
test('une journée commencée avant la mise à jour reprend', () => { const s = service([]), { aides, ...f } = S.figer(s); assert.deepEqual(S.reprendre(e(), f).aides, []); });
