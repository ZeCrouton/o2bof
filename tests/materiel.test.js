import test from 'node:test'; import assert from 'node:assert/strict';
import { ARTICLES, acheter, ouvert } from '../js/regles/boutique.js';
import { etatNeuf, charger } from '../js/regles/etat.js'; import * as S from '../js/regles/service.js';
import { cloturer, phaseSuivante, premierePhase } from '../js/regles/journee.js'; import { creerPate, tirer, relacher, resultatPate } from '../js/regles/pate.js';
import { envoyer } from '../js/regles/livraison.js'; import { etatCuisson } from '../js/regles/cuisson.js'; import { RUBRIQUES, OBJETS } from '../js/regles/deco.js'; import { NOMS } from '../js/regles/voix.js';
const e = (a = [], o) => ({ ...etatNeuf(), ameliorations: a, ...o }), graine = (n) => () => (n = (n * 16807) % 2147483647) / 2147483647, service = (a, o, alea = () => .5) => S.creerService(e(a, o), { pates: 9, chaleur: 1 }, alea);
const passer = (s, t) => { for (let i = 0; i < t * 20; i++) S.avancer(s, .05); };
test('30 équipements, du moins cher au plus cher, chacun expliqué', () => { const l = Object.values(ARTICLES); assert.equal(l.length, 30); l.forEach((a, i) => { assert.ok(a.nom && a.effet.length > 15); if (i) assert.ok(a.prix >= l[i - 1].prix, a.nom); }); });
test('certains attendent le bon camion ou la bonne équipe', () => {
  const x = e([], { argent: 1e5 }); assert.equal(ouvert(x, 'cafe'), false); assert.equal(acheter(x, 'cafe'), false); assert.equal(acheter(x, 'petrin'), true); x.vehicule = 'camion'; assert.equal(acheter(x, 'cafe'), true);
  assert.equal(acheter(x, 'sacs'), false); x.livreurs = ['velo']; assert.equal(acheter(x, 'sacs'), true); assert.equal(acheter(x, 'oreillette'), false); x.associe = { poste: 'four', xp: {} }; assert.equal(acheter(x, 'oreillette'), true); assert.equal(acheter(x, 'rotatif'), false); x.vehicule = 'luxe'; assert.equal(acheter(x, 'rotatif'), true);
});
test('pétrin : plus vite et un pâton de plus', () => { for (const [a, t, n] of [[[], 8, 3], [['petrin'], 5, 4]]) { const s = service(a); s.pates = 0; S.refairePate(s); passer(s, t - .3); assert.equal(s.pates, 0); passer(s, .5); assert.equal(s.pates, n); } });
test('téléphone sans fil : cinq secondes de plus', () => { for (const [a, t] of [[[], 10], [['combine'], 15]]) { const s = service(a, { jour: 5 }); s.prochaine = Infinity; while (!s.appel && !s.fini) S.avancer(s, .05); passer(s, t - .3); assert.ok(s.appel); passer(s, .5); assert.equal(s.appel, null); } });
test('four isolé : le vert dure plus longtemps', () => { const s = service(['isolation']); assert.equal(s.cramee, 11); assert.equal(etatCuisson(10.5, s.cramee), 'parfaite'); assert.equal(etatCuisson(10.5), 'cramee'); assert.equal(service([]).cramee, 9.5); });
test('four rotatif : cuit un cinquième plus vite', () => { const s = service(['rotatif']); s.four[0] = { id: 0, recette: 'reine', ingredients: [], temps: 0 }; passer(s, 5); assert.ok(Math.abs(s.four[0].temps - 6) < .01); });
test('rouleau : la pâte tolère mieux la vitesse, un pâton de plus', () => { const f = (m) => { const p = creerPate(m); while (p.r < 1 && !p.dechiree) { tirer(p, .4 / 60); relacher(p, 1 / 60); } return p; }; assert.ok(f(false).dechiree); assert.ok(!f(true).dechiree); assert.equal(resultatPate(f(true)).nb, 6); });
test('frigo : ingrédients moins chers', () => { const x = e(['frigo'], { argent: 1000 }), s = service(['frigo']); s.enfournees = 20; assert.equal(cloturer(x, s, 1).ingredients, 30); });
test('grands sacs : trois boîtes par course', () => { const s = service(['sacs'], { livreurs: ['velo'], jour: 5 }); s.boites = [1, 2, 3, 4].map((id) => ({ id })); assert.equal(envoyer(s, 'velo'), 3); });
test('brûleur : le four est déjà prêt le matin', () => { assert.equal(premierePhase([]), 'four'); assert.equal(premierePhase(['bruleur']), 'pate'); assert.equal(phaseSuivante('four', ['bruleur']), 'pate'); });
test('café : un répit, une seule fois, au comptoir', () => { const s = service(['cafe'], { jour: 2 }); while (!s.commandes.length) S.avancer(s, .05); const c = s.commandes[0], p = c.patience; while (!c.cafe) S.avancer(s, .05); assert.equal(c.patience, p + 8); assert.ok(s.evenements.some((x) => x.type === 'cafe')); while (s.commandes.includes(c)) S.avancer(s, .05); assert.ok(c.attente > p + 7.9); });
test('oreillette : moitié moins de gaffes', () => {
  const compte = (a) => { let n = 0; const alea = graine(8); for (let j = 0; j < 40; j++) { const s = S.creerService(e(a, { associe: { poste: 'pate', xp: { four: 0, pate: 0, telephone: 0 } }, vehicule: 'camion' }), { pates: 0 }, alea); for (let i = 0; i < 2000; i++) { S.avancer(s, .05); s.pates = 0; } n += s.evenements.filter((x) => x.type === 'pate' && x.gaffe).length; } return n; }; const r = compte(['oreillette']) / compte([]); assert.ok(r > .3 && r < .7, String(r));
});
test('vitrine : des desserts pour les clients contents du comptoir', () => { const s = service(['vitrine'], { jour: 3 }, () => .1); while (!s.commandes.length) S.avancer(s, .05); const c = s.commandes[0]; S.enfourner(s, c.id, S.RECETTES[c.recette].ingredients); passer(s, 7.5); const r = S.sortir(s, 0); assert.equal(r.dessert, true); assert.equal(r.vente, S.RECETTES[c.recette].prix + 2 + 6); });
test('la forestière remplace la pizza du jardin partout', () => { assert.equal(S.RECETTES.jardin.nom, 'Forestière'); assert.equal(NOMS.jardin, 'Forestière'); });
test('musique : réglage gardé, activée par défaut', () => { const l = (o) => charger({ getItem: () => JSON.stringify({ v: 1, ...o }) }); assert.equal(l({}).musique, true); assert.equal(l({ musique: false }).musique, false); });
test('au moins 90 cosmétiques à acheter', () => { const n = [...Object.values(RUBRIQUES).flatMap((r) => Object.values(r.modeles)), ...Object.values(OBJETS)].filter((x) => x.prix && x.prix < Infinity).length; assert.ok(n >= 90, String(n)); });
test('rien ne dévoile la suite : matériel, livreurs, trophées', async () => {
  const { visible } = await import('../js/regles/boutique.js'), { secret, TROPHEES } = await import('../js/regles/succes.js');
  const x = e([]), vus = Object.keys(ARTICLES).filter((i) => visible(x, i)); assert.ok(vus.length === 11); for (const i of vus) assert.ok(!/associé|Mr\.N|livreur|camion/i.test(ARTICLES[i].effet), i);
  for (const t of ['livreur', 'facteur', 'luxe', 'critique', 'detective']) assert.equal(secret(x, t), true, t); for (const [i, t] of Object.entries(TROPHEES)) if (!secret(x, i)) assert.ok(!/associé|Mr\.N|livre |camion|critique|faux/i.test(t.texte), i);
  x.trophees = ['luxe']; assert.equal(secret(x, 'luxe'), false); x.vehicule = 'camion'; x.ameliorations = ['oreillette']; assert.equal(visible(x, 'oreillette'), true); assert.equal(visible(x, 'sacs'), false); assert.equal(visible(x, 'vitrine'), false);
});

test('on abaisse des pâtons, on ne pétrit plus', async () => {
  const { readFile } = await import('node:fs/promises');
  for (const f of ['js/jeu.js', 'js/regles/boutique.js']) assert.doesNotMatch((await readFile(new URL(`../${f}`, import.meta.url), 'utf8')).replace('Pétrin de chef', ''), /pétri[rst]|Pétri[rns]|refaire de la pâte|Étale/i, f);
  const { ARTICLES } = await import('../js/regles/boutique.js'); assert.equal(ARTICLES.petrin.nom, 'Presse à pâtons');
});
