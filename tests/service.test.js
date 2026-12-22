import test from 'node:test'; import assert from 'node:assert/strict';
import { etatNeuf } from '../js/regles/etat.js';
import * as S from '../js/regles/service.js';
const milieu = () => .5;
const pates = 15;
const neuf = (e = {}, opt = {}) => S.creerService({ ...etatNeuf(), ...e }, { pates, chaleur: 1, ...opt }, milieu);
const passer = (s, sec, chaque) => { for (let i = 0; i < Math.round(sec * 20); i++) { S.avancer(s, .05); chaque?.(s); } };
const bonne = (s, c) => S.RECETTES[c.recette].ingredients;

test('intervalle : 16 s au début, 6,5 s au pic', () => {
  assert.equal(S.intervalle(0, 1), 16); assert.equal(S.intervalle(.65, 1), 6.5); assert.ok(S.intervalle(1, 1) > 6.5);
  assert.ok(S.intervalle(0, 6) < 16); assert.equal(S.intervalle(.65, 50), 6.5 * .6);
});
test('jamais plus de 4 commandes, 5 avec le camion', () => {
  for (const [vehicule, max] of [['roulotte', 4], ['camion', 5]]) {
    const s = neuf({ vehicule, jour: 12 }); let haut = 0;
    passer(s, 150, () => { haut = Math.max(haut, s.commandes.length); });
    assert.ok(haut <= max && haut >= 2, `${vehicule} ${haut}`);
  }
});
test('un client part quand sa patience est finie et laisse un avis', () => {
  const s = neuf(); passer(s, 3); const c = s.commandes[0]; assert.ok(c);
  passer(s, 46); assert.ok(!s.commandes.includes(c)); assert.equal(s.partis, 1); assert.equal(s.avis[0].note, 1);
});
test('pizza parfaite : vendue une seule fois', () => {
  const s = neuf(); passer(s, 3); const c = s.commandes[0];
  assert.equal(S.enfourner(s, c.id, [...bonne(s, c)].reverse()), 0);
  assert.equal(S.enfourner(s, c.id, bonne(s, c)), -1, 'déjà au four');
  assert.equal(s.pates, pates - 1);
  passer(s, 8); const r = S.sortir(s, 0);
  assert.equal(r.cuisson, 'parfaite'); assert.equal(r.avis.note, 5); assert.equal(r.vente, S.RECETTES[c.recette].prix + 2);
  assert.equal(S.sortir(s, 0), null); assert.equal(s.ventes, 1); assert.equal(s.recette, r.vente);
});
test('sortie crue, cramée, mal garnie', () => {
  const essai = (sec, ing) => { const s = neuf(); passer(s, 3); const c = s.commandes[0]; S.enfourner(s, c.id, ing ?? bonne(s, c)); passer(s, sec); return S.sortir(s, 0); };
  assert.equal(essai(3).cuisson, 'crue'); assert.equal(essai(14).cuisson, 'cramee'); assert.equal(essai(14).avis.note, 3);
  const r = essai(9, ['tomate']); assert.ok(r.erreurs >= 1); assert.ok(r.avis.note < 5);
});
test('client parti pendant la cuisson : pizza perdue, sans vente', () => {
  const s = neuf(); passer(s, 3); const c = s.commandes[0]; passer(s, 40); S.enfourner(s, c.id, bonne(s, c)); passer(s, 8);
  const r = S.sortir(s, 0); assert.equal(r.vente, 0); assert.equal(r.perdue, true); assert.equal(s.ventes, 0);
});
test('places au four : 2 puis 3', () => { assert.equal(neuf().four.length, 2); assert.equal(neuf({ vehicule: 'camion' }).four.length, 3);
  assert.equal(neuf({ ameliorations: ['grandfour'] }).four.length, 3); assert.equal(neuf({ vehicule: 'camion', ameliorations: ['grandfour'] }).four.length, 4); });
test('un grand saut de temps est borné', () => { const s = neuf(); S.avancer(s, 600); assert.ok(s.t <= .1); S.avancer(s, -5); S.avancer(s, NaN); assert.ok(s.t <= .1 && s.t >= 0); });
test('plus de pâte : refaire prend 8 s et rend 3', () => {
  const s = neuf({}, { pates: 0 }); passer(s, 3); const c = s.commandes[0];
  assert.equal(S.enfourner(s, c.id, bonne(s, c)), -1); assert.equal(S.refairePate(s), true); assert.equal(S.refairePate(s), false);
  passer(s, 7.5); assert.equal(s.pates, 0); passer(s, 1); assert.equal(s.pates, 3);
});
test('téléphone : dès le jour 2, 10 s pour décrocher', () => {
  const j1 = neuf(); passer(j1, 150, () => assert.ok(!j1.appel));
  const s = neuf({ jour: 2 }); passer(s, 39); assert.ok(!s.appel); let vu = false;
  for (let i = 0; i < 400 && !s.appel; i++) S.avancer(s, .05); assert.ok(s.appel);
  const c = S.decrocher(s); assert.equal(c.canal, 'telephone'); assert.equal(c.patience, 66); assert.ok(!s.appel); assert.equal(S.decrocher(s), null);
  const s2 = neuf({ jour: 2 }); for (let i = 0; i < 1200 && !s2.appel; i++) S.avancer(s2, .05);
  const n = s2.avis.length; passer(s2, 10.2); assert.ok(!s2.appel); assert.ok(s2.avis.length > n);
});
test('4 fromages seulement si achetée', () => {
  assert.ok(!S.carte(etatNeuf()).includes('fromages')); assert.ok(S.carte({ ...etatNeuf(), ameliorations: ['fromages'] }).includes('fromages'));
});
test('le service se termine toujours', () => {
  const s = neuf({ jour: 5 }); for (let i = 0; i < 20000 && !s.fini; i++) S.avancer(s, .05); assert.ok(s.fini); assert.equal(s.commandes.length, 0);
});
test('améliorations : patience, pourboire, prix du camion', () => {
  const c1 = neuf({ ameliorations: ['parasol'] }); passer(c1, 3); assert.equal(c1.commandes[0].patience, 54);
  const s = neuf({ ameliorations: ['enseigne'], vehicule: 'camion' }); passer(s, 3); const c = s.commandes[0]; S.enfourner(s, c.id, bonne(s, c)); passer(s, 8);
  assert.equal(S.sortir(s, 0).vente, Math.round(S.RECETTES[c.recette].prix * 1.2) + 4);
});
test('pas de texte en double le même jour tant qu’il en reste', () => {
  const s = S.creerService(etatNeuf(), { pates: 99, chaleur: 1 }); s.etat.jour = 9;
  while (!s.fini) { S.avancer(s, .05); for (const c of s.commandes) if (!c.auFour) S.enfourner(s, c.id, bonne(s, c)); s.four.forEach((p, i) => p && p.temps > 8 && S.sortir(s, i)); }
  const sup = s.avis.filter((a) => a.note === 5).map((a) => a.texte); assert.ok(sup.length > 8); assert.equal(new Set(sup.slice(0, 15)).size, Math.min(15, sup.length));
});
test('la réputation attire la foule', () => {
  const avec = (note) => S.affluence(Array(10).fill({ note }));
  assert.equal(S.affluence([]), 1); assert.ok(Math.abs(avec(5) - .7) < 1e-9); assert.ok(avec(3) > 1.9); assert.equal(avec(1), 2.4); assert.ok(avec(4) < avec(3));
  assert.equal(neuf({ avis: Array(10).fill({ note: 5 }) }).max, 5); assert.equal(neuf().max, 4);
});
test('grand four : 2 € de plus par pizza', () => {
  const vendre = (ameliorations) => { const s = neuf({ ameliorations }); passer(s, 3); const c = s.commandes[0]; S.enfourner(s, c.id, bonne(s, c)); passer(s, 8); return S.sortir(s, 0).vente; };
  assert.equal(vendre(['grandfour']), vendre([]) + 2);
});
test('impatience : nulle au début, monte dans le dernier tiers, 1 à la fin', () => {
  const c = (r) => S.impatience({ attente: r * 45, patience: 45 }); assert.equal(c(.2), 0); assert.equal(c(.6), 0); assert.ok(c(.8) > .3 && c(.8) < .7); assert.equal(c(1), 1);
});
