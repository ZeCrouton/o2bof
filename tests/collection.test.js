import test from 'node:test'; import assert from 'node:assert/strict';
import { etatNeuf, charger, exporter, importer } from '../js/regles/etat.js';
import { RECETTES, CARTE_MAX, CARTE_MIN, apprendre, basculer } from '../js/regles/recettes.js';
import { RUBRIQUES, OBJETS, acheterDeco, mettre, essayer, possede } from '../js/regles/deco.js';
import { INGREDIENTS } from '../js/ui/icones.js';
import * as S from '../js/regles/service.js';
const lire = (o) => charger({ getItem: () => JSON.stringify({ v: 1, ...o }) });
test('au moins 12 recettes à acheter, plus chères = plus rentables, ingrédients tous dessinés', () => {
  const r = Object.values(RECETTES), a = r.filter((x) => x.achat); assert.ok(a.length >= 12); for (const x of r) for (const i of x.ingredients) assert.ok(INGREDIENTS[i], i);
  for (let i = 1; i < a.length; i++) assert.ok(a[i].achat > a[i - 1].achat && a[i].prix >= a[i - 1].prix, a[i].nom);
  assert.equal(new Set(r.map((x) => [...x.ingredients].sort().join())).size, r.length, 'garnitures toutes différentes');
});
test('apprendre une recette et composer la carte', () => {
  const e = { ...etatNeuf(), argent: 1900 }; assert.equal(apprendre(e, 'truffe'), true); assert.equal(e.argent, 100); assert.ok(e.carte.includes('truffe')); assert.equal(apprendre(e, 'truffe'), false); assert.equal(apprendre(e, 'maison'), false); assert.equal(apprendre(e, 'reine'), false);
  assert.equal(basculer(e, 'reine'), true); assert.equal(e.carte.length, 3); assert.equal(basculer(e, 'truffe'), false, 'jamais moins de 3'); assert.equal(basculer(e, 'maison'), false);
  e.argent = 9999; for (const r of ['napolitaine', 'diavola', 'oceane']) apprendre(e, r); assert.equal(e.carte.length, CARTE_MAX); assert.equal(basculer(e, 'reine'), false); assert.equal(CARTE_MIN, 3);
});
test('le service ne propose que la carte du jour', () => {
  const e = { ...etatNeuf(), jour: 9, recettes: ['truffe'], carte: ['truffe', 'reine', 'margherita'] }, s = S.creerService(e, { pates: 9 }); for (let i = 0; i < 3000; i++) { S.avancer(s, .05); for (const c of s.commandes) assert.ok(e.carte.includes(c.recette)); }
});
test('anciennes parties : 4 fromages conservée, carte réparée', () => {
  const e = lire({ ameliorations: ['fromages', 'parasol'] }); assert.deepEqual(e.recettes, ['fromages']); assert.ok(e.carte.includes('fromages')); assert.deepEqual(e.ameliorations, ['parasol']); assert.equal(e.carte.length, 4);
  assert.deepEqual(lire({ carte: ['truffe', 'zzz'] }).carte, ['margherita', 'reine', 'jardin']); assert.equal(lire({ recettes: ['truffe'], carte: ['truffe', 'truffe'] }).carte.length, 3);
});
test('au moins 45 cosmétiques, un modèle gratuit par rubrique', () => {
  let n = Object.values(OBJETS).filter((x) => x.prix < Infinity).length; for (const r of Object.values(RUBRIQUES)) { const m = Object.values(r.modeles); assert.equal(m.filter((x) => !x.prix).length, 1); n += m.filter((x) => x.prix && x.prix < Infinity).length; } assert.ok(n >= 45, String(n));
});
test('déco : acheter, porter, ranger, essayer sans acheter', () => {
  const e = { ...etatNeuf(), argent: 500 }, avant = e.deco; assert.equal(essayer(e.deco, 'peinture', 'or').choix.peinture, 'or'); assert.equal(e.deco, avant); assert.equal(e.deco.choix.peinture, 'origine');
  assert.equal(acheterDeco(e, 'peinture', 'or'), false); assert.equal(acheterDeco(e, 'peinture', 'nuit'), true); assert.equal(e.argent, 280); assert.equal(e.deco.choix.peinture, 'nuit'); assert.equal(acheterDeco(e, 'peinture', 'nuit'), false);
  assert.equal(mettre(e, 'peinture', 'origine'), true); assert.equal(mettre(e, 'peinture', 'or'), false); assert.equal(e.deco.choix.peinture, 'origine');
  acheterDeco(e, 'objets', 'nain'); assert.deepEqual(e.deco.objets, ['nain']); mettre(e, 'objets', 'nain'); assert.deepEqual(e.deco.objets, []); assert.equal(acheterDeco(e, 'objets', 'constructor'), false); assert.equal(acheterDeco(e, 'zzz', 'nain'), false);
});
test('déco sauvegardée, abîmée ou passée par le code', () => {
  const e = { ...etatNeuf(), argent: 900 }; acheterDeco(e, 'tete', 'beret'); acheterDeco(e, 'objets', 'chien'); assert.deepEqual(lire(e).deco, e.deco); assert.deepEqual(importer(exporter(e)).deco, e.deco);
  const x = lire({ deco: { achats: ['tete.beret', 'x', 3], choix: { tete: 'couronne', store: null }, objets: ['chien'] } }).deco; assert.deepEqual(x.achats, ['tete.beret']); assert.equal(x.choix.tete, 'rien'); assert.deepEqual(x.objets, []); assert.ok(possede({ deco: x }, 'tete', 'beret'));
});
