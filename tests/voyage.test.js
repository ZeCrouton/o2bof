import test from 'node:test'; import assert from 'node:assert/strict';
import { etatNeuf, charger } from '../js/regles/etat.js'; import * as S from '../js/regles/service.js';
import { VEHICULES, LIEUX, suivant, conditions, changerVehicule, sInstaller, lieuOuvert } from '../js/regles/vehicules.js';
import { IMPREVUS, tirerImprevu, souffler, signaler } from '../js/regles/imprevus.js';
import { cloturer, preparerMatin, figerJournee, lireJournee } from '../js/regles/journee.js'; import { moyenne } from '../js/regles/avis.js';
import { TROPHEES, DEFIS, decerner, cadeauPret, ouvrirCadeau, tirerDefi, texteDefi, nomDeco } from '../js/regles/succes.js';
import { RUBRIQUES, OBJETS, possede, acheterDeco } from '../js/regles/deco.js';
const e = (o) => ({ ...etatNeuf(), ...o }), bons = (n) => Array.from({ length: n }, () => ({ note: 5, texte: 'x', client: 'L' }));
const graine = (n) => () => (n = (n * 16807) % 2147483647) / 2147483647;
const jour = (etat, imprevu, alea = graine(5)) => { etat.matin = { jour: etat.jour, imprevu, defi: { id: 'ventes', but: 3, r: null, gain: 40 } }; return S.creerService(etat, { pates: 99, chaleur: 1 }, alea); };
// Joue parfaitement tout le service.
const jouer = (s, f) => { for (let i = 0; i < 9000 && !s.fini; i++) { S.avancer(s, .05); S.decrocher(s); for (const c of s.commandes) if (!c.auFour) S.enfourner(s, c.id, S.RECETTES[c.recette].ingredients); s.four.forEach((p, k) => p && p.temps > 7.5 && S.sortir(s, k)); f?.(s); } return s; };

test('quatre véhicules dans l’ordre, trois conditions, lieu ouvert à l’achat', () => {
  const x = e({ argent: 50000, avis: bons(30), totaux: { ...etatNeuf().totaux, avis: 10 } }); assert.equal(suivant(x), 'camion'); assert.equal(changerVehicule(x), true); assert.equal(x.lieu, 'village'); assert.equal(suivant(x), 'gros'); assert.equal(changerVehicule(x), false);
  x.totaux.avis = 150; assert.ok(!lieuOuvert(x, 'plage')); assert.equal(sInstaller(x, 'plage'), false); assert.equal(changerVehicule(x), true); assert.equal(x.lieu, 'plage'); assert.equal(sInstaller(x, 'village'), true); x.totaux.avis = 499; assert.equal(changerVehicule(x), false); x.totaux.avis = 500; assert.equal(changerVehicule(x), true); assert.equal(x.vehicule, 'luxe'); assert.equal(x.argent, 50000 - 1800 - 7000 - 24000); assert.equal(suivant(x), null); assert.equal(changerVehicule(x), false); assert.deepEqual(conditions(x), []);
});
test('prix et loyer selon le véhicule et le lieu', () => {
  const v = (o) => { const s = S.creerService(e(o), { pates: 9, chaleur: 1 }, () => .5); for (let i = 0; i < 60; i++) S.avancer(s, .05); const c = s.commandes[0]; S.enfourner(s, c.id, S.RECETTES[c.recette].ingredients); for (let i = 0; i < 160; i++) S.avancer(s, .05); return [S.sortir(s, 0).vente - 2, S.RECETTES[c.recette].prix]; };
  let [a, p] = v({ vehicule: 'luxe', lieu: 'ville' }); assert.equal(a, Math.round(p * 1.7 * 1.25)); [a, p] = v({ vehicule: 'gros', lieu: 'village' }); assert.equal(a, Math.round(p * 1.4));
  const x = e({ vehicule: 'luxe', lieu: 'ville', argent: 1000 }), b = cloturer(x, { ...S.creerService(x), recette: 500 }, 1); assert.equal(b.emplacement, LIEUX.ville.loyer); assert.ok(VEHICULES.luxe.places <= 4);
});
test('imprévus : jamais avant le jour 4, variés, sans répétition proche', () => {
  const a = graine(3), x = e({ jour: 3, livreurs: ['velo'] }); for (x.jour = 1; x.jour < 4; x.jour++) { preparerMatin(x, a); assert.equal(x.matin.imprevu, null); }
  const vus = new Set(); let rien = 0; for (x.jour = 4; x.jour < 400; x.jour++) { const avant = [...x.derniers]; preparerMatin(x, a); const q = x.matin.imprevu; if (q) { assert.ok(!avant.includes(q)); vus.add(q); } else rien++; } assert.equal(vus.size, Object.keys(IMPREVUS).length); assert.ok(rien > 300 && rien < 370, String(rien)); assert.ok(x.derniers.length <= 3);
});
test('le matin n’est préparé qu’une fois par jour', () => { const x = e({ jour: 9 }); preparerMatin(x); const m = x.matin; assert.equal(preparerMatin(x), false); assert.equal(x.matin, m); x.jour++; assert.equal(preparerMatin(x), true); });
test('critique : une seule fois, avis compté cinq fois', () => {
  const s = jouer(jour(e({ jour: 8 }), 'critique')), c = s.avis.filter((a) => a.poids === 5); assert.equal(c.length, 1); assert.equal(s.avis.filter((a) => a.client === 'Un inconnu très discret').length, 1);
  assert.equal(moyenne([{ note: 1, poids: 5 }, { note: 5 }]), 10 / 6);
});
test('influenceuse : la foule suit son avis', () => { const s = jour(e({ jour: 8 }), 'influenceuse'), f = s.foule; jouer(s); assert.ok(s.imprevu.note >= 4); assert.ok(Math.abs(s.foule - f * .7) < 1e-9); });
test('panne : la cuisson s’arrête jusqu’à huit coups de soufflet', () => {
  const s = jour(e({ jour: 8 }), 'panne'); for (let i = 0; i < 3000 && !s.panne; i++) { S.avancer(s, .05); if (s.commandes[0] && !s.four[0]) S.enfourner(s, s.commandes[0].id, ['tomate']); } assert.equal(s.panne, 8); s.four[0] ??= { id: 0, recette: 'reine', ingredients: [], temps: 1 }; const t = s.four[0].temps; S.avancer(s, .05); assert.equal(s.four[0].temps, t);
  for (let i = 0; i < 7; i++) assert.equal(souffler(s), false); assert.equal(souffler(s), true); assert.equal(souffler(s), false); S.avancer(s, .05); assert.ok(s.four[0].temps > t);
});
test('tablée : trois mêmes pizzas et une prime', () => { const x = e({ jour: 8 }), s = jouer(jour(x, 'tablee')), t = s.imprevu; assert.equal(t.ok, 3); const b = cloturer(x, s, 1); assert.ok(b.extras.some((k) => /tablée/.test(k.nom) && k.montant === 40)); });
test('hygiène : prime ou amende, jamais de caisse négative', () => {
  for (const [sale, m] of [[false, 40], [true, -60]]) { const x = e({ jour: 8, sale: !sale, argent: 0 }), s = jour(x, 'hygiene'); s.fini = true; const b = cloturer(x, s, sale ? .5 : 1); assert.equal(b.sale, sale); assert.equal(b.extras.find((k) => /hygiène/.test(k.nom)).montant, m); assert.ok(x.argent >= 0); }
});
test('faux avis : deux, démasquables, deux essais', () => {
  const x = e({ jour: 8 }), s = jouer(jour(x, 'faux')), n = s.avis.length, b = cloturer(x, s, 1), f = x.avis.filter((a) => a.faux); assert.equal(f.length, 2); assert.equal(s.avis.length, n + 2); assert.equal(b.signalements, 2);
  const vrai = x.avis.find((a) => !a.faux); assert.equal(signaler(x, b, vrai), false); assert.ok(x.avis.includes(vrai)); assert.equal(signaler(x, b, f[0]), true); assert.ok(!x.avis.includes(f[0])); assert.equal(signaler(x, b, f[1]), null); assert.equal(x.totaux.faux, 1);
});
test('luxe : l’associé tient deux postes', () => {
  const x = e({ jour: 12, vehicule: 'luxe', associe: { poste: 'four', second: 'pate', xp: { four: 9, pate: 9, telephone: 0 } } }), s = S.creerService(x, { pates: 0, chaleur: 1 }, () => .5); for (let i = 0; i < 160; i++) S.avancer(s, .05); assert.ok(s.pates >= 1); const c = s.commandes[0]; S.enfourner(s, c.id, S.RECETTES[c.recette].ingredients); for (let i = 0; i < 190; i++) S.avancer(s, .05); assert.ok(s.ventes >= 1);
});
test('défis : textes propres, gain le soir', () => {
  const a = graine(11), x = e({ jour: 9, livreurs: ['velo'], vehicule: 'gros' }), vus = new Set(); for (let i = 0; i < 300; i++) { const d = tirerDefi(x, a); vus.add(d.id); assert.ok(!/undefined|NaN|aviss/.test(texteDefi(d))); } assert.equal(vus.size, Object.keys(DEFIS).length);
  const y = e({ jour: 8 }), s = jouer(jour(y, null)), b = cloturer(y, s, 1); assert.equal(b.defi.reussi, true); assert.ok(b.extras.some((k) => k.montant === 40)); assert.equal(y.totaux.defis, 1); assert.equal(y.totaux.pizzas, s.ventes); assert.equal(y.totaux.jours, 1);
});
test('trophées : 33, chacun une fois, récompenses réelles', () => {
  assert.equal(Object.keys(TROPHEES).length, 33); for (const x of Object.values(TROPHEES)) if (typeof x.gain === 'string') { assert.ok(nomDeco(x.gain)); const [r, id] = x.gain.split('.'); assert.equal((r === 'objets' ? OBJETS : RUBRIQUES[r].modeles)[id].prix, Infinity, x.gain); }
  const x = e({ totaux: { ...etatNeuf().totaux, pizzas: 500 } }); assert.deepEqual(decerner(x), ['premiere', 'cent', 'cinqcents']); assert.deepEqual(decerner(x), []); assert.equal(x.argent, 180); assert.ok(possede(x, 'tete', 'viking')); x.argent = 1e9; assert.equal(acheterDeco(x, 'tete', 'laurier'), false);
});
test('cadeau du jour : un par date, un jour manqué ne coûte rien', () => {
  const x = e({}); assert.ok(cadeauPret(x, '2026-12-23')); assert.equal(ouvrirCadeau(x, '2026-12-23').euros, 40); assert.equal(ouvrirCadeau(x, '2026-12-23'), null); assert.equal(ouvrirCadeau(x, '2027-01-15').euros, 60); for (let i = 1; i < 5; i++) ouvrirCadeau(x, `2027-02-0${i}`); const c = ouvrirCadeau(x, '2027-03-01'); assert.equal(c.palier, 7); assert.ok(c.deco && nomDeco(c.deco)); assert.equal(ouvrirCadeau(x, '2027-03-02').palier, 1);
});
test('anciennes parties reprises, nouvelle partie sauvegardée', () => {
  const l = (o) => charger({ getItem: () => JSON.stringify({ v: 1, ...o }) }), a = l({ jour: 14, vehicule: 'camion', avis: bons(40), associe: { poste: 'pate', xp: {} } }); assert.equal(a.totaux.avis, 40); assert.equal(a.totaux.jours, 13); assert.equal(a.lieu, 'village'); assert.deepEqual(a.trophees, []);
  const x = e({ vehicule: 'gros', lieu: 'plage', trophees: ['premiere'], cadeau: { date: '2026-12-23', n: 3 }, derniers: ['pluie'], matin: { jour: 1, imprevu: 'match', defi: { id: 'ventes', but: 9, r: null, gain: 40 } } }); assert.deepEqual(l(x), x); assert.equal(l({ vehicule: 'roulotte', lieu: 'ville' }).lieu, 'village'); assert.equal(l({ vehicule: 'fusee', trophees: ['x', 3], cadeau: 4, matin: 'z' }).vehicule, 'roulotte');
});
test('reprise en pleine panne', () => { const x = e({ jour: 8 }), s = jour(x, 'panne'); for (let i = 0; i < 3000 && !s.panne; i++) { S.avancer(s, .05); s.commandes = []; } souffler(s); const b = { o: {}, getItem(k) { return this.o[k]; }, setItem(k, v) { this.o[k] = v; } }; figerJournee(b, x, { phase: 'service', matin: {}, service: s }); assert.equal(lireJournee(b, x).service.panne, 7); });
test('journée commencée en 1.5 et finie en 1.6', () => {
  const x = e({ jour: 8, vehicule: 'camion' }), s = S.creerService(x, { pates: 9, chaleur: 1 }, graine(4)); for (let i = 0; i < 200; i++) S.avancer(s, .05);
  const f = S.figer(s); for (const k of ['prix', 'calme', 'appels', 'panne', 'stats', 'imprevu']) delete f[k];
  const r = jouer(S.reprendre(x, JSON.parse(JSON.stringify(f)), graine(6))), b = cloturer(x, r, 1); assert.ok(r.ventes > 5); assert.ok(Number.isFinite(b.net) && Number.isFinite(x.argent)); assert.equal(b.defi, undefined);
});
