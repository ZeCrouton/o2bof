import test from 'node:test'; import assert from 'node:assert/strict';
import { etatNeuf, charger } from '../js/regles/etat.js';
import * as S from '../js/regles/service.js';
import { LIVREURS, envoyer, livreurOuvert, embaucher } from '../js/regles/livraison.js';
import { figerJournee, lireJournee } from '../js/regles/journee.js';
import { noter } from '../js/regles/avis.js';
import { TEXTES } from '../js/regles/textes.js';
const etat = (livreurs = ['velo']) => ({ ...etatNeuf(), jour: 12, vehicule: 'camion', livreurs, associe: { poste: 'pate', xp: { four: 0, pate: 0, telephone: 0 } } });
const passer = (s, sec, f) => { for (let i = 0; i < sec * 20; i++) { S.avancer(s, .05); f?.(s); } };
// Met n commandes à livrer en boîte.
function avecBoites(n, livreurs, alea = () => .5) {
  const s = S.creerService(etat(livreurs), { pates: 9, chaleur: 1 }, alea); s.prochaine = s.prochainAppel = 1e9; s.etat.associe.poste = 'telephone';
  for (let i = 0; i < n; i++) { s.appel = { reste: 9, livraison: true }; const c = S.decrocher(s); assert.ok(c.livraison); S.enfourner(s, c.id, S.RECETTES[c.recette].ingredients); }
  passer(s, 8); for (let i = 0; i < n; i++) { const r = S.sortir(s, i); assert.equal(r.prete, true); assert.equal(r.vente, 0); }
  return s;
}
test('sans livreur, aucune livraison', () => { const s = S.creerService(etat([]), { pates: 9 }); passer(s, 200, () => { S.decrocher(s); assert.ok(!s.commandes.some((c) => c.livraison)); }); });
test('avec un livreur, des appels à livrer arrivent', () => { const s = S.creerService(etat(), { pates: 9 }); let n = 0; passer(s, 149, () => { const c = S.decrocher(s); if (c?.livraison) n++; if (c) s.commandes = []; else if (s.commandes.length > 2) s.commandes = []; }); assert.ok(n >= 1, String(n)); });
test('à vélo : livrée à 14 s, vendue une fois, de retour à 28 s', () => {
  const s = avecBoites(1), prix = S.RECETTES[s.commandes[0].recette].prix; assert.equal(s.boites.length, 1); assert.equal(envoyer(s, 'velo'), 1); assert.equal(s.boites.length, 0); assert.equal(s.recette, -2); assert.equal(envoyer(s, 'velo'), 0);
  passer(s, 13.5); assert.equal(s.ventes, 0); passer(s, 1); assert.equal(s.ventes, 1); assert.equal(s.recette, -2 + Math.round(prix * 1.2) + 12 + 2); assert.equal(s.avis.at(-1).note, 5); assert.equal(s.commandes.length, 0);
  assert.ok(s.livreurs.velo.course); passer(s, 14); assert.equal(s.livreurs.velo.course, null); assert.deepEqual(s.evenements.filter((e) => /livree|retour/.test(e.type)).map((e) => e.type), ['livree', 'retour']);
});
test('deux boîtes au plus par course, les plus urgentes d’abord', () => {
  const s = avecBoites(3, ['velo', 'scooter']); s.commandes[2].attente = 50; const urgente = s.commandes[2].id;
  assert.equal(envoyer(s, 'velo'), 2); assert.ok(s.livreurs.velo.course.boites.some((b) => b.id === urgente)); assert.equal(s.boites.length, 1); assert.equal(envoyer(s, 'scooter'), 1); assert.equal(envoyer(s, 'pied'), 0);
});
test('grouper est plus rapide que deux courses', () => { const s = avecBoites(2); envoyer(s, 'velo'); passer(s, 20); assert.equal(s.ventes, 2); assert.ok(s.livreurs.velo.course); passer(s, 14); assert.equal(s.livreurs.velo.course, null); });
test('scooter : rapide mais secoue ; à pied : pourboire', () => {
  const a = avecBoites(1, ['scooter'], () => .1); envoyer(a, 'scooter'); passer(a, 7.5); assert.equal(a.ventes, 1); assert.equal(a.avis.at(-1).note, 4); assert.ok(TEXTES.secouee.includes(a.avis.at(-1).texte));
  const v = avecBoites(1, ['velo']), p = avecBoites(1, ['pied']); envoyer(v, 'velo'); envoyer(p, 'pied'); passer(v, 25); passer(p, 25); assert.equal(p.recette - v.recette, 6);
});
test('client parti pendant la route : pas de vente, un seul avis', () => {
  const s = avecBoites(1), c = s.commandes[0]; c.attente = c.patience - 3; envoyer(s, 'velo'); passer(s, 30); assert.equal(s.ventes, 0); assert.equal(s.partis, 1); assert.equal(s.avis.length, 1); assert.equal(s.livreurs.velo.course, null);
  const t = avecBoites(1); t.commandes[0].attente = t.commandes[0].patience; passer(t, 1); assert.equal(t.boites.length, 0);
});
test('embauche : associé d’abord, vélo d’abord, prix exact', () => {
  const e = { ...etatNeuf(), argent: 5000 }; assert.equal(embaucher(e, 'velo'), false); e.associe = etat().associe; assert.equal(livreurOuvert(e, 'scooter'), false); assert.equal(embaucher(e, 'scooter'), false);
  assert.equal(embaucher(e, 'velo'), true); assert.equal(e.argent, 5000 - LIVREURS.velo.prix); assert.equal(embaucher(e, 'velo'), false); assert.equal(embaucher(e, 'scooter'), true); assert.equal(embaucher({ ...e, argent: 10, livreurs: ['velo'] }, 'pied'), false);
});
test('sauvegarde et reprise en pleine course', () => {
  const l = charger({ getItem: () => JSON.stringify({ v: 1, livreurs: ['velo', 'fusee', 'velo'] }) }).livreurs; assert.deepEqual(l, ['velo']);
  const b = { o: {}, getItem(k) { return this.o[k] ?? null; }, setItem(k, v) { this.o[k] = v; } }, s = avecBoites(2); envoyer(s, 'velo'); passer(s, 5); figerJournee(b, s.etat, { phase: 'service', matin: {}, service: s });
  const r = lireJournee(b, s.etat).service; passer(r, 40); assert.equal(r.ventes, 2); assert.equal(r.livreurs.velo.course, null);
});
test('textes et barème', () => { assert.equal(noter({ secouee: true }), 4); for (const k of ['secouee', 'velo', 'scooter', 'pied']) assert.ok(TEXTES[k].length >= 4, k); });
