import test from 'node:test'; import assert from 'node:assert/strict'; import * as R from '../js/regles/rapide.js'; import { RECETTES } from '../js/regles/recettes.js';
const graine = (g) => () => (g = (g * 16807) % 2147483647) / 2147483647;
const coffre = () => ({ o: {}, getItem(k) { return this.o[k] ?? null; }, setItem(k, v) { this.o[k] = String(v); }, removeItem(k) { delete this.o[k]; } });
const jusqua = (s, f, a = graine(5)) => { for (let i = 0; i < 6000 && !f(s); i++) R.avancer(s, .05, a); return s; };
const faire = (s, r, four = 1) => { s.pizza = []; for (const i of RECETTES[r].ingredients) R.poser(s, i); return R.enfourner(s, four); };
// Un joueur simulé : reflexe entre deux gestes, retard avant de sortir une pizza dorée.
export function jouer(g, geste, retard, erreur = 0) {
  const a = graine(g), h = graine(g + 99), s = R.creerPartie(); let dans = 0;
  while (!s.fini && s.t < 1200) {
    R.avancer(s, .05, a); s.ev = []; if ((dans -= .05) > 0) continue;
    if (s.pigeon && h() < .5) { R.chasser(s); dans = geste; continue; }
    const cuite = s.fours.findIndex((f) => f && f.t >= f.or + retard); if (cuite >= 0) { R.sortir(s, cuite); dans = geste; continue; }
    const c = R.aFaire(s).find((x) => R.convient(s, x)) ?? R.aFaire(s)[0]; if (!c) continue;
    const r = RECETTES[c.recette].ingredients, trop = s.pizza.find((i) => !r.includes(i)), manque = r.find((i) => !s.pizza.includes(i));
    if (trop) R.poser(s, trop); else if (manque) R.poser(s, h() < erreur ? R.bacsA(s.servis)[Math.floor(h() * R.bacsA(s.servis).length)] : manque); else R.enfourner(s, c.place); dans = geste * (manque ? 1 : 1.5);
  }
  return s;
}
test('partie rapide : le premier client arrive tout de suite et veut une margherita', () => { const s = jusqua(R.creerPartie(), (x) => x.clients.length); assert.ok(s.t < 1); assert.equal(s.clients[0].recette, 'margherita'); });
test('partie rapide : une pizza complète s’enfourne, dore, et sert le client', () => {
  const s = jusqua(R.creerPartie(), (x) => x.clients.length); R.poser(s, 'tomate'); assert.equal(R.enfourner(s), 'garniture'); assert.equal(faire(s, 'margherita', 2), 2); assert.deepEqual(s.pizza, []); assert.ok(R.sortir(s, 2).crue);
  jusqua(s, (x) => x.fours[2].t >= x.fours[2].or); const r = R.sortir(s, 2); assert.ok(r.pile); assert.equal(s.servis, 1); assert.equal(s.fours[2], null);
});
test('partie rapide : un ingrédient touché deux fois s’enlève', () => { const s = R.creerPartie(); assert.equal(R.poser(s, 'tomate'), 'mis'); assert.equal(R.poser(s, 'tomate'), 'ote'); assert.equal(R.poser(s, 'anchois'), null); });
test('partie rapide : le four visé est pris, sinon le plus proche', () => { const s = R.creerPartie(); assert.equal(faire(s, 'reine', 0), 0); assert.equal(faire(s, 'reine', 0), 1); assert.equal(faire(s, 'reine', 0), 2); assert.equal(faire(s, 'reine', 0), 'plein'); assert.equal(s.pizza.length, 4); });
test('partie rapide : oubliée au four, la pizza est perdue sans coûter de vie', () => { const s = jusqua(R.creerPartie(), (x) => x.clients.length); faire(s, 'margherita'); jusqua(s, (x) => x.cramees); assert.equal(s.vies, 3); assert.equal(s.fours[1], null); });
test('partie rapide : trois clients partis et c’est fini', () => { const s = jusqua(R.creerPartie(), (x) => x.fini); assert.equal(s.vies, 0); assert.equal(s.servis, 0); assert.ok(s.dernier.nom); });
test('partie rapide : cinq pizzas pile dorées rendent une vie, ou font patienter tout le monde', () => {
  for (const vies of [2, 3]) { const s = R.creerPartie(); s.vies = vies; s.serie = 4; s.clients = [{ id: 1, nom: 'Léa', place: 0, recette: 'reine', attente: 5, patience: 30 }, { id: 2, nom: 'Kevin', place: 1, recette: 'margherita', attente: 10, patience: 30 }]; s.fours[0] = { recette: 'reine', t: 4, or: 4, brule: 7 }; const r = R.sortir(s, 0); assert.equal(r.cadeau, vies < 3 ? 'vie' : 'cafe'); assert.equal(s.vies, 3); assert.equal(s.clients[0].attente, vies < 3 ? 10 : 3); assert.equal(s.serie, 0); }
});
test('partie rapide : aucune recette n’est commandée avant l’arrivée de ses ingrédients', () => { for (let n = 0; n < 40; n++) for (const r of R.carteA(n)) for (const i of RECETTES[r].ingredients) assert.ok(R.bacsA(n).includes(i)); assert.deepEqual(R.carteA(0), ['margherita', 'reine']); assert.equal(R.carteA(20).length, R.CARTE.length); });
test('partie rapide : le pigeon chipe un ingrédient si on le laisse faire', () => { const s = R.creerPartie(); s.servis = 8; s.prochainPigeon = 0; s.pizza = ['tomate', 'mozza']; R.avancer(s, .05, graine(2)); assert.ok(s.pigeon); const t = structuredClone(s); assert.ok(R.chasser(t)); assert.equal(t.pizza.length, 2); for (let i = 0; i < 60; i++) R.avancer(s, .05, graine(2)); assert.equal(s.pizza.length, 1); });
test('partie rapide : quittée, elle reprend ; abîmée, elle est ignorée ; l’Histoire n’est jamais touchée', () => {
  const c = coffre(), s = jusqua(R.creerPartie(), (x) => x.clients.length); s.servis = 4; R.garderPartie(c, s); const t = R.lirePartie(c); assert.equal(t.servis, 4); assert.equal(t.clients[0].recette, 'margherita');
  c.setItem(R.CLE_PARTIE, '{"v":1,"vies":2}'); assert.equal(R.lirePartie(c), null); s.fini = true; R.garderPartie(c, s); assert.equal(R.lirePartie(c), null);
  assert.ok(R.retenirRecord(c, 7)); assert.ok(!R.retenirRecord(c, 5)); assert.equal(R.lireRecord(c), 7); assert.ok(Object.keys(c.o).every((k) => k.startsWith('o2bof.rapide')));
});
test('partie rapide : débutant, moyen et bon joueur tiennent de plus en plus longtemps', () => {
  const m = (...a) => { const l = Array.from({ length: 24 }, (_, i) => jouer(i * 7 + 3, ...a)).sort((x, y) => x.servis - y.servis); return [l[12].servis, Math.round(l[12].t), ...[4, 12, 20].map((i) => l.map((x) => x.points).sort((x, y) => x - y)[i])]; }, d = m(1.2, 1.2, .08), n = m(.65, .7, .04), b = m(.38, .3, .01);
  if (process.env.VOIR) console.log({ debutant: d, moyen: n, bon: b }); assert.ok(d[0] >= 6 && d[1] >= 60, String(d)); assert.ok(n[0] > d[0] && n[1] < 300, String(n)); assert.ok(b[0] > n[0] && b[1] < 420, String(b));
});
test('points : recette, vitesse et « Pile ! », multipliés', () => { assert.equal(R.gain('margherita', 0, true, 1), 180); assert.equal(R.gain('margherita', 1, false, 1), 80); assert.equal(R.gain('napolitaine', .5, true, 3), (110 + 25 + 50) * 3); });
test('points : cinq « Pile ! » montent le multiplicateur, une perte le baisse d’un cran', () => {
  const s = R.creerPartie(); s.serie = 4; s.clients = [{ id: 1, nom: 'Léa', place: 0, recette: 'reine', attente: 0, patience: 30 }]; s.fours[0] = { recette: 'reine', t: 4, or: 4, brule: 7 }; const r = R.sortir(s, 0); assert.ok(r.monte); assert.equal(r.points, 200); assert.equal(s.points, 200); assert.equal(s.multi, 2);
  s.multi = 3; faire(s, 'margherita'); jusqua(s, (x) => x.cramees); assert.equal(s.multi, 2); s.multi = 1; s.clients = [{ id: 9, nom: 'Léa', place: 0, recette: 'reine', attente: 99, patience: 30 }]; R.avancer(s, .05); assert.equal(s.multi, 1);
});
test('points : il y a toujours un but devant soi, rang ou record', () => { assert.deepEqual(R.but(0, 0), { points: R.RANGS[1][0], nom: R.RANGS[1][1] }); assert.ok(R.but(0, 400).record); assert.equal(R.but(500, 400).points, R.RANGS[1][0]); assert.equal(R.but(1e6, 5), null); });
test('points : une partie commencée avant les points se reprend, le record de clients reste', () => { const c = coffre(), s = jusqua(R.creerPartie(), (x) => x.clients.length); for (const k of ['points', 'multi', 'multiMax']) delete s[k]; R.garderPartie(c, s); assert.equal(R.lirePartie(c).multi, 1); c.setItem(R.CLE_RECORD, '23'); R.retenirRecord(c, 900); assert.equal(R.lireRecord(c, R.CLE_RECORD), 23); assert.equal(R.lireRecord(c), 900); });
test('une place reste vide le temps que l’ancien client s’écarte', async () => {
  const Q = await import('../js/regles/rapide.js'); const s = { ...Q.creerPartie(), t: 50, servis: 21, id: 3, prochaine: 0, prochainPigeon: 999, clients: [0, 1, 2].map((place) => ({ id: place + 1, nom: ['Josette', 'Fatou', 'Marcel'][place], place, recette: 'reine', attente: 1, patience: 99 })), fours: [{ recette: 'reine', t: 4, or: 4, brule: 9 }, null, null] };
  const { client } = Q.sortir(s, 0); for (let i = 0; i < 20; i++) Q.avancer(s, .05, () => .5); assert.equal(s.clients.length, 2); for (let i = 0; i < 5; i++) Q.avancer(s, .05, () => .5); assert.equal(s.clients.length, 3); assert.equal(s.clients.at(-1).place, client.place);
});
test('une partie gardée avant la 1.26 se reprend', async () => {
  const Q = await import('../js/regles/rapide.js'); const { quitte, ...vieux } = { ...Q.creerPartie(), t: 9, servis: 4 }, lu = (o) => Q.lirePartie({ getItem: () => JSON.stringify(o) }); assert.deepEqual(lu(vieux).quitte, [-9, -9, -9]); assert.equal(lu({ ...vieux, quitte: [1] }), null);
});
