import test from 'node:test'; import assert from 'node:assert/strict';
import * as V from '../js/regles/vehicules.js'; import * as Z from '../js/regles/reservation.js'; import * as G from '../js/regles/signature.js'; import * as S from '../js/regles/service.js';
import { etatNeuf, sauver, charger, exporter, importer } from '../js/regles/etat.js'; import { preparerMatin, cloturer, figerJournee, lireJournee } from '../js/regles/journee.js'; import { RECETTES, DE_BASE, connue, basculer } from '../js/regles/recettes.js'; import { composerAvis } from '../js/regles/avis.js'; import { TROPHEES, secret } from '../js/regles/succes.js';
const graine = (g) => () => (g = (g * 16807) % 2147483647) / 2147483647, coffre = () => ({ o: {}, getItem(k) { return this.o[k] ?? null; }, setItem(k, v) { this.o[k] = String(v); }, removeItem(k) { delete this.o[k]; } });
const gros = (v = 'gros') => { const e = etatNeuf(); e.jour = 30; e.vehicule = v; e.associe = null; return e; };
const avecResa = (lots, fin = 95, v) => { const e = gros(v); e.matin = { jour: 30, imprevu: null, defi: { id: 'ventes', but: 5, gain: 10, r: null }, resa: { qui: 0, lots, fin, etat: 'oui' } }; const s = S.creerService(e, { pates: 30 }, graine(4)); s.prochaine = s.prochainAppel = 9999; return s; };
const aller = (s, t) => { while (s.t < t && !s.fini) S.avancer(s, .05); };
const cuire = (s, id, ing) => { const c = S.trouver(s, id), i = S.enfourner(s, id, ing ?? RECETTES[c.recette].ingredients); assert.ok(i >= 0); aller(s, s.t + 7.3); return S.sortir(s, i); };

test('le but : ce qui manque est dit en clair, et avance', () => {
  const e = etatNeuf(), a = V.avancee(e); assert.equal(a.nom, 'Petit camion'); assert.equal(a.manque.length, 3); assert.ok(a.u < .1);
  e.argent = 1460; e.totaux.avis = 40; e.avis = Array.from({ length: 10 }, () => ({ note: 4, texte: '' })); e.avis[0].note = 3; const b = V.avancee(e); assert.deepEqual(b.manque, ['340 €', '0,1 étoile de moyenne']); assert.ok(b.u > a.u && b.u < 1);
  e.argent = 5000; e.avis[0].note = 4; assert.deepEqual([V.avancee(e).manque, V.avancee(e).u], [[], 1]); assert.ok(V.changerVehicule(e)); e.vehicule = 'luxe'; assert.equal(V.avancee(e), null);
});
test('réservation : jamais avant le gros camion, toujours la première fois, sinon parfois', () => {
  const e = etatNeuf(); for (let i = 1; i < 60; i++) assert.equal(Z.tirerReservation(e, {}, graine(i)), null);
  const g = gros(); for (let i = 1; i < 40; i++) { const q = Z.tirerReservation(g, {}, graine(i * 977)); assert.ok(q.lots.length >= 4 && q.lots.length <= 5); assert.equal(new Set(q.lots).size, 2); assert.ok(q.lots.every((r) => g.carte.includes(r))); }
  g.totaux.reservations = 1; const n = Array.from({ length: 400 }, (_, i) => Z.tirerReservation(g, {}, graine(i * 977 + 3))).filter(Boolean).length; assert.ok(n > 140 && n < 260, String(n)); assert.equal(Z.tirerReservation(g, { special: 'noce' }, graine(1)), null);
});
test('réservation honorée : ventes, prime, avis 5 étoiles et trophée qui avance', () => {
  const s = avecResa(['reine', 'reine', 'margherita', 'margherita']); aller(s, 50); for (const id of [-1, -2, -3, -4]) assert.ok(cuire(s, id).bonne); assert.equal(Z.comptees(s), 4); assert.equal(s.recette, 0); aller(s, 96);
  assert.equal(s.reserve.resultat, 'bien'); assert.equal(s.recette, 2 * 14 + 2 * 11 + Z.prime(4, 4)); assert.equal(s.ventes, 4); assert.equal(s.avis.at(-1).note, 5); assert.equal(s.evenements.at(-1).type, 'reservation');
  aller(s, 151); assert.ok(s.fini); const b = cloturer(s.etat, s, 1); assert.equal(b.resa.resultat, 'bien'); assert.equal(s.etat.totaux.reservations, 1);
});
test('réservation : trop tôt c’est tiède, incomplète c’est raté, ratée au four c’est à refaire', () => {
  const t = avecResa(['reine', 'reine']); cuire(t, -1); cuire(t, -2); aller(t, 96); assert.equal(t.reserve.resultat, 'tiede'); assert.equal(t.recette, 28 + Z.prime(2, 4) / 2);
  const m = avecResa(['reine', 'reine'], 70); aller(m, 40); assert.equal(cuire(m, -1, ['tomate']).bonne, false); assert.equal(Z.enAttente(m).length, 2); assert.ok(cuire(m, -1).bonne); aller(m, 71); assert.equal(m.reserve.resultat, 'mal'); assert.equal(m.recette, 14); assert.equal(S.enfourner(m, -2, ['tomate']), -1);
  const e = gros(); e.matin = { jour: 30, resa: { qui: 0, lots: ['reine'], fin: 70, etat: 'non' } }; assert.equal(S.creerService(e).reserve, null);
});
test('réservation : gardée avec la journée en cours et dans la sauvegarde', () => {
  const s = avecResa(['reine', 'reine']); aller(s, 50); cuire(s, -1); const c = coffre(); sauver(c, s.etat); const e = charger(c); assert.deepEqual(e.matin.resa, s.etat.matin.resa); figerJournee(c, s.etat, { phase: 'service', matin: {}, service: s }); assert.equal(Z.comptees(lireJournee(c, e).service), 1);
  assert.equal(Z.lireReservation({ qui: 99, lots: ['reine'], fin: 70 }), null); assert.equal(Z.lireReservation({ qui: 0, lots: ['pneu'], fin: 70 }), null);
});
test('signature : réservée au camion de luxe, 3 à 6 ingrédients, nom sans danger', () => {
  const x = { nom: "<b>L'Orage</b>", ingredients: ['chevre', 'miel', 'mozza'] }, e = gros(); assert.equal(G.creerSignature(e, x), false); e.vehicule = 'luxe'; assert.equal(G.creerSignature(e, { nom: 'A', ingredients: ['miel', 'miel', 'mozza'] }), false); assert.ok(G.creerSignature(e, x));
  assert.equal(RECETTES.signature.nom, 'bL’Orageb'); assert.equal(RECETTES.signature.prix, 10 + 6 + 2); assert.ok(e.carte.includes('signature') && connue(e, 'signature')); assert.ok(basculer(e, 'signature'));
  e.carte = [...DE_BASE, 'signature']; const c = coffre(); sauver(c, e); assert.deepEqual(charger(c).signature, e.signature); assert.ok(charger(c).carte.includes('signature')); assert.ok(importer(exporter({ ...e, avis: [], signature: null })).carte.length >= 3);
  e.signature = null; G.installerSignature(e); assert.ok(!('signature' in RECETTES));
});
test('signature : les avis citent son nom, sans doubler l’article', () => {
  const e = gros('luxe'); G.creerSignature(e, { nom: 'La Vésuve', ingredients: ['tomate', 'chorizo', 'poivron'] }); const a = graine(8), t = Array.from({ length: 400 }, () => composerAvis({ recette: 'signature' }, a).texte); assert.ok(t.filter((x) => x.includes('Vésuve')).length > 90); assert.ok(!t.some((x) => /la la|\{|undefined/i.test(x)));
  for (let i = 1; i < 60; i++) assert.ok(!/undefined/.test(JSON.stringify(preparerMatin({ ...e, matin: null }, graine(i))))); e.signature = null; G.installerSignature(e);
});
test('signature : la plus chère reste plafonnée, et chaque accord connaît ses ingrédients', () => { assert.equal(G.prixSignature(['truffe', 'saumon', 'chevre', 'bleu', 'miel', 'champignon']), G.PRIX_MAX); for (const p of G.ACCORDS) for (const i of p) assert.ok(G.TOUS.includes(i)); assert.equal(new Set(Object.values(RECETTES).flatMap((r) => r.ingredients).filter((i) => !G.TOUS.includes(i))).size, 0); for (const n of G.IDEES) assert.equal(G.nettoyerNom(n), n); });
test('les nouveautés des camions ne sont pas dévoilées trop tôt', () => { const e = etatNeuf(); assert.ok(secret(e, 'traiteur') && secret(e, 'createur')); assert.ok(TROPHEES.traiteur); e.vehicule = 'luxe'; assert.ok(!secret(e, 'traiteur') && !secret(e, 'createur')); });
test('le vendeur devient plus arrangeant avec les avis, jusqu’à un plancher', () => { const e = etatNeuf(); assert.equal(V.noteDemandee(e), 4); e.totaux.avis = 180; assert.equal(V.noteDemandee(e), 4); e.totaux.avis = 230; assert.equal(V.noteDemandee(e), 3.7); e.totaux.avis = 9999; assert.equal(V.noteDemandee(e), 3.4); e.vehicule = 'camion'; assert.equal(V.noteDemandee(e), 4); assert.ok(V.conditions(e)[0].texte.includes('vendeur')); });
