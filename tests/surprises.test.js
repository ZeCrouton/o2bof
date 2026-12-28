import test from 'node:test'; import assert from 'node:assert/strict'; import * as R from '../js/regles/rapide.js'; import * as Q from '../js/regles/surprises.js';
const graine = (g) => () => (g = (g * 16807) % 2147483647) / 2147483647, lu = (s) => R.lirePartie({ getItem: () => JSON.stringify(s) });
const c = (id, place, x) => ({ id, nom: ['Léa', 'Kevin', 'Fatou'][place], place, recette: 'reine', attente: 5, patience: 30, ...x }), four = (s) => { s.fours[0] = { recette: 'reine', t: 4, or: 4, brule: 7 }; return s; };
test('surprises : espacées, variées, jamais deux fois la même de suite, jamais au tout début', () => {
  const s = R.creerPartie(), a = graine(8), l = []; for (let i = 0; i < 20 * 20; i++) Q.avancerSurprises(s, .05, a); assert.equal(s.ev.length, 0); s.servis = 5;
  for (let i = 0; i < 20 * 3600; i++) { Q.avancerSurprises(s, .05, a); if (s.surprise.en && ['journal', 'genereux'].includes(s.surprise.en.sorte)) Q.marquer(s, {}); for (const e of s.ev.splice(0)) if (e.type === 'surprise') l.push([i * .05, e.sorte]); }
  for (let i = 1; i < l.length; i++) { assert.ok(l[i][0] - l[i - 1][0] >= 31); assert.notEqual(l[i][1], l[i - 1][1]); } assert.equal(new Set(l.map((x) => x[1])).size, 5); assert.ok(l.length > 60 && l.length < 115, String(l.length));
});
test('surprises : rien ne démarre pendant une table de trois ou un pigeon', () => { for (const x of [{ tablee: { recette: 'reine', reste: 3 } }, { pigeon: { reste: 2 } }]) { const s = Object.assign(R.creerPartie(), { servis: 9 }, x); s.surprise.prochaine = 0; Q.avancerSurprises(s, .05); assert.equal(s.surprise.en, null); } });
test('surprises : le pas pressé patiente cinq fois plus, le généreux paie double', () => {
  const s = Object.assign(R.creerPartie(), { prochaine: 99, clients: [c(1, 0, { journal: true }), c(2, 1)] }); for (let i = 0; i < 20; i++) R.avancer(s, .05); assert.ok(Math.abs(s.clients[0].attente - 5.2) < .01); assert.ok(Math.abs(s.clients[1].attente - 6) < .01);
  const p = (x) => R.sortir(four(Object.assign(R.creerPartie(), { clients: [c(1, 0, x)] })), 0).points; assert.equal(p({ genereux: true }), 2 * p({}));
});
test('surprises : Doudou nourrie fait patienter, la photo récompense un « Pile ! »', () => {
  const s = Object.assign(R.creerPartie(), { clients: [c(1, 0)] }); assert.ok(!Q.caresser(s)); Q.declencher(s, 'doudou'); assert.ok(Q.caresser(s)); assert.ok(s.clients[0].attente < 5); Q.declencher(s, 'photo'); assert.equal(R.sortir(four(s), 0).photo, Q.PHOTO); assert.equal(s.surprise.en, null);
});
test('bonus : un par nouveau rang, jamais deux fois pour le même, gardé si on quitte avant', () => {
  const s = Object.assign(R.creerPartie(), { points: 750, clients: [c(1, 0), c(2, 1)] }); R.sortir(four(s), 0); assert.deepEqual(s.bonus, { sorte: 'mozza', vif: false }); s.t = 1; assert.deepEqual(lu(s).bonus, s.bonus);
  const b = Q.creerBonus(s.bonus), avant = s.points; assert.equal(Q.reussir(b), 15); assert.equal(Q.reussir(b, 3), 45); Q.encaisser(s, b); assert.equal(s.points, avant + 60); assert.equal(s.bonus, null); R.sortir(four(s), 0); assert.equal(s.bonus, null);
  assert.deepEqual([1, 2, 3].map((r) => Q.bonusDe(r).sorte), ['mozza', 'fournee', 'decoupe']); assert.ok(Q.bonusDe(4).vif && Q.bonusDe(6).vif);
});
test('bonus : une partie commencée avant les surprises se reprend sans bonus en retard', () => { const { surprise, bonus, palier, ...vieux } = { ...R.creerPartie(), t: 9, servis: 14, points: 2500 }, s = lu(vieux); assert.equal(s.palier, 2); assert.equal(s.bonus, null); assert.ok(s.surprise.prochaine > 0); });
test('découpe : au centre c’est « Pile ! », de travers ça compte, un frôlement non', () => { const n = (a, b) => { const q = Q.coupe(a, b); return Q.juger(q.dist, q.corde); }; assert.equal(n([-1, 0], [1, .1]), 'pile'); assert.equal(n([-.8, .6], [.8, .6]), 'bien'); assert.equal(n([-.3, .95], [.3, .95]), null); });
