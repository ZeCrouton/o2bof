import test from 'node:test'; import assert from 'node:assert/strict';
import { etatNeuf, charger } from '../js/regles/etat.js'; import * as S from '../js/regles/service.js'; import { cloturer, figerJournee, lireJournee } from '../js/regles/journee.js'; import { envoyer } from '../js/regles/livraison.js';
import { ARTICLES, visible } from '../js/regles/boutique.js'; import { decerner, secret } from '../js/regles/succes.js'; import { tirerLot, ouvrirEnveloppe, GARANTIE, COUPS } from '../js/regles/tombola.js';
const e = (a, o) => ({ ...etatNeuf(), jour: 5, vehicule: 'luxe', ameliorations: a, ...o }), service = (a, o, alea = () => .9) => { const s = S.creerService(e(a, o), { pates: 9 }, alea); s.prochaine = s.prochainAppel = Infinity; return s; };
let n = 0; const servir = (s, { temps = 8, ...o } = {}) => { const c = { id: 1000 + ++n, recette: 'reine', client: 'Léa', canal: 'comptoir', livraison: false, attente: 0, auFour: false, patience: 60, ...o }; s.commandes.push(c); const i = S.enfourner(s, c.id, S.RECETTES.reine.ingredients); s.four[i].temps = temps; return S.sortir(s, i); };
const ecart = (a, o, q) => servir(service(a, o), q).vente - servir(service([], o), q).vente;
const graine = (g) => () => (g = (g * 16807) % 2147483647) / 2147483647;
test('glaces : 3 €, 6 € à la plage, au comptoir et si le client est content', () => { assert.equal(ecart(['glaces'], {}), 3); assert.equal(ecart(['glaces'], { lieu: 'plage' }), 6); assert.equal(ecart(['glaces'], {}, { canal: 'telephone' }), 0); assert.equal(ecart(['glaces'], {}, { temps: 20 }), 0); });
test('cave, pétrin de chef et cuivre', () => { assert.equal(ecart(['cave'], {}), 8); assert.equal(ecart(['chefpetrin'], {}), 5); assert.equal(service(['chefpetrin']).pates, 19); assert.equal(ecart(['cuivre'], {}), 12); assert.equal(ecart(['cuivre'], {}, { temps: 20 }), 0); });
test('four à deux étages et borne : une place de plus chacun', () => { assert.equal(service(['etages']).four.length, 5); assert.equal(service(['etages', 'grandfour']).four.length, 6); assert.equal(service(['etages']).cramee, 12.5); assert.equal(service(['borne']).max, service([]).max + 1); });
test('GPS : trajets un quart plus courts', () => { for (const [a, t] of [[[], 28], [['gps'], 21]]) { const s = service(a, { livreurs: ['velo'] }); s.boites = [{ id: 1 }]; envoyer(s, 'velo'); assert.equal(s.livreurs.velo.course.fin, t); } });
test('tombola : proportions annoncées, doublée en luxe, jamais vide', () => {
  const g = graine(5), x = e([], { vehicule: 'gros' }), c = { petit: 0, beau: 0, coup: 0, gros: 0 }; let total = 0; for (let i = 0; i < 20000; i++) { const l = tirerLot(x, g); c[l.sorte]++; total += l.montant; assert.ok(l.montant >= 30 || COUPS[l.coup]); }
  for (const [k, p] of Object.entries({ petit: .5, beau: .3, coup: .15, gros: .05 })) assert.ok(Math.abs(c[k] / 20000 - p) < .015, k); assert.ok(total / 20000 > 78 && total / 20000 < 92); assert.equal(tirerLot(e([]), () => .99).montant, 1000); assert.equal(tirerLot(x, () => .99).montant, 500);
});
test('tombola : une enveloppe par soir, lot fixé avant le choix, gros lot garanti', () => {
  const x = e(['tombola']), s = S.creerService(x, { pates: 9 }, () => .1), b = cloturer(x, s, 1), avant = x.argent, l = { ...b.tombola }, coffre = { o: {}, getItem(k) { return this.o[k] ?? null; }, setItem(k, v) { this.o[k] = v; } };
  figerJournee(coffre, x, { phase: 'bilan', matin: null, soir: { jour: 5, b, ventes: 0, avis: 0 } }); assert.deepEqual(lireJournee(coffre, x).soir.b.tombola, l);
  assert.equal(ouvrirEnveloppe(x, b).montant, l.montant); assert.equal(x.argent, avant + l.montant); assert.equal(ouvrirEnveloppe(x, b), null); assert.equal(x.argent, avant + l.montant); assert.equal(x.tombola.sans, 1);
  x.tombola.sans = GARANTIE; assert.equal(tirerLot(x, () => .1).sorte, 'gros'); ouvrirEnveloppe(x, { extras: [], net: 0, tombola: tirerLot(x, () => .1) }); assert.equal(x.tombola.sans, 0);
  const y = e([]); assert.equal(cloturer(y, S.creerService(y, {}, () => .1), 1).tombola, undefined);
});
test('coup de pouce : demain seulement, et gardé dans la sauvegarde', () => {
  const x = e([]), avec = (id) => { const y = e([]); ouvrirEnveloppe(y, { extras: [], net: 0, tombola: { sorte: 'coup', coup: id, montant: 0 } }); return y; };
  assert.equal(S.creerService(avec('patons'), { pates: 9 }).pates, 13); assert.ok(Math.abs(S.creerService(avec('patience'), {}).calme / S.creerService(x, {}).calme - 1.2) < 1e-9);
  const z = charger({ getItem: () => JSON.stringify(avec('patons')) }); assert.deepEqual(z.tombola, { sans: 1, coup: { jour: 5, id: 'patons' } }); z.jour++; assert.equal(S.creerService(z, { pates: 9 }).pates, 9);
  assert.deepEqual(charger({ getItem: () => '{"v":1,"tombola":{"sans":"x","coup":{"jour":1,"id":"zz"}}}' }).tombola, { sans: 0, coup: null });
});
test('collections du gros camion et du luxe, sans rien dévoiler avant', () => {
  const x = e([], { vehicule: 'camion' }); for (const i of ['glaces', 'tombola', 'borne', 'gps', 'cave', 'cuivre']) assert.ok(!visible(x, i)); assert.ok(secret(x, 'complet')); assert.ok(secret(x, 'palace')); x.vehicule = 'gros'; assert.ok(!secret(x, 'complet')); assert.ok(secret(x, 'palace'));
  x.ameliorations = Object.keys(ARTICLES).filter((i) => ARTICLES[i].rang === 4); assert.ok(decerner(x).includes('complet')); x.ameliorations = Object.keys(ARTICLES).filter((i) => ARTICLES[i].rang === 7); assert.ok(decerner(x).includes('palace'));
});
