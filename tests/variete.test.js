import test from 'node:test'; import assert from 'node:assert/strict';
import { composerAvis } from '../js/regles/avis.js'; import { CLIENTS, VOIX } from '../js/regles/textes.js'; import { RECETTES } from '../js/regles/recettes.js';
const graine = (n) => () => (n = (n * 16807) % 2147483647) / 2147483647;
const tirer = (c, n = 4000) => { const a = graine(42), t = new Set(); for (let i = 0; i < n; i++) t.add(composerAvis({ recette: Object.keys(RECETTES)[i % 15], secondes: 20 + i % 40, ...c }, a).texte); return t; };
test('très grande variété : des centaines de textes par situation', () => {
  assert.ok(tirer({}).size > 700, `super ${tirer({}).size}`);
  for (const [k, c] of Object.entries({ attente: { attenteRatio: .9 }, crue: { cuisson: 'crue' }, cramee: { cuisson: 'cramee' }, erreur: { erreurs: 1, manque: ['mozza'], trop: [] }, parti: { parti: true }, telephone: { telephone: true } })) assert.ok(tirer(c).size > 120, `${k} ${tirer(c).size}`);
});
test('aucun trou ni mot technique dans les textes', () => {
  for (const c of [{}, { attenteRatio: .9 }, { cuisson: 'cramee' }, { erreurs: 1, manque: ['oeuf'], trop: ['ananas'] }, { erreurs: 1, manque: [], trop: ['ananas'] }, { sale: true }, { secouee: true }, { livreur: 'pied' }, { associe: true }, { parti: true }]) for (const t of tirer(c, 800)) assert.ok(!/[{}]|undefined|null|NaN/.test(t) && t.length > 15 && t.length < 230, t);
});
test('chaque client a sa voix, contente et mécontente', () => { for (const n of CLIENTS) { assert.ok(VOIX[n]?.bon.length >= 3 && VOIX[n]?.mauvais.length >= 2, n); } });
test('pas deux fois le même avis sur 60 clients', () => {
  const a = graine(7), l = []; for (let i = 0; i < 60; i++) l.push(composerAvis({ recette: 'reine', secondes: 30 }, a, undefined, l)); assert.equal(new Set(l.map((x) => x.texte)).size, 60); assert.equal(new Set(l.map((x) => x.cle)).size, 60);
});
