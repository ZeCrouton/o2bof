import test from 'node:test'; import assert from 'node:assert/strict';
import { etatNeuf, charger } from '../js/regles/etat.js';
import * as S from '../js/regles/service.js';
import { niveau, doitArriver, engager, changerPoste, POSTES } from '../js/regles/associe.js';
import { cloturer } from '../js/regles/journee.js';
import { TEXTES, PHRASES } from '../js/regles/textes.js';
import { composerAvis } from '../js/regles/avis.js';
const etat = (poste = 'four', xp = 0) => ({ ...etatNeuf(), jour: 12, vehicule: 'camion', associe: { poste, xp: { four: xp, pate: xp, telephone: xp } } });
const ouvrir = (e, alea = () => .5, pates = 9) => S.creerService(e, { pates, chaleur: 1 }, alea);
const passer = (s, sec, f) => { for (let i = 0; i < sec * 20; i++) { S.avancer(s, .05); f?.(s); } };
const bonne = (c) => S.RECETTES[c.recette].ingredients;

test('arrive une seule fois, avec le camion', () => {
  const e = etatNeuf(); assert.equal(doitArriver(e), false); e.vehicule = 'camion'; assert.equal(doitArriver(e), true);
  engager(e); assert.equal(doitArriver(e), false); assert.equal(e.associe.poste, 'four');
});
test('niveaux : 3 puis 8 journées', () => { assert.deepEqual([0, 2, 3, 7, 8, 50].map(niveau), [1, 1, 2, 2, 3, 3]); });
test('four : sort la pizza parfaite, une seule fois', () => {
  const s = ouvrir(etat('four')); passer(s, 3); const c = s.commandes[0]; S.enfourner(s, c.id, bonne(c)); passer(s, 9.4);
  const ev = s.evenements.filter((x) => x.type === 'sortie'); assert.equal(ev.length, 1); assert.equal(ev[0].resultat.cuisson, 'parfaite'); assert.equal(s.ventes, 1); assert.equal(ev[0].client, c.id);
});
test('four : gaffe possible, crue ou cramée', () => {
  const s = ouvrir(etat('four'), () => .01); passer(s, 3); const c = s.commandes[0]; S.enfourner(s, c.id, bonne(c)); passer(s, 13);
  const ev = s.evenements.find((x) => x.type === 'sortie'); assert.notEqual(ev.resultat.cuisson, 'parfaite'); assert.equal(ev.gaffe, true);
});
test('pâte : 9 s au niveau 1, 5 s au niveau 3, jamais plus de 8', () => {
  const a = ouvrir(etat('pate'), undefined, 0); passer(a, 8.5); assert.equal(a.pates, 0); passer(a, 1); assert.equal(a.pates, 1);
  const b = ouvrir(etat('pate', 8), undefined, 0); passer(b, 5.5); assert.equal(b.pates, 1);
  const c = ouvrir(etat('pate', 8), undefined, 7); passer(c, 60); assert.equal(c.pates, 8);
});
test('pâte fraîche : 1 € de plus par pizza', () => {
  const vendre = (poste) => { const s = ouvrir(etat(poste)); passer(s, 3); const c = s.commandes[0]; S.enfourner(s, c.id, bonne(c)); passer(s, 8); return S.sortir(s, 0).vente; };
  assert.equal(vendre('pate'), vendre('telephone') + 1);
});
test('téléphone : décroche seul et ralentit l’attente', () => {
  const s = ouvrir(etat('telephone')); passer(s, 60, () => { s.commandes = s.commandes.filter((c) => c.canal === 'telephone'); }); assert.ok(!s.avis.some((a) => TEXTES.telephone.includes(a.texte))); assert.ok(s.evenements.some((x) => x.type === 'decroche'));
  const t = ouvrir(etat('telephone')), u = ouvrir(etat('pate')); passer(t, 10); passer(u, 10); assert.ok(t.commandes[0].attente < u.commandes[0].attente * .92);
});
test('changer de poste prend 1,5 s', () => {
  const s = ouvrir(etat('pate'), undefined, 0); assert.equal(changerPoste(s, 'four'), true); assert.equal(changerPoste(s, 'four'), false); assert.equal(changerPoste(s, 'sieste'), false);
  passer(s, 20); assert.equal(s.pates, 0); assert.equal(s.etat.associe.poste, 'four'); assert.equal(changerPoste(ouvrir(etatNeuf()), 'four'), false);
});
test('la journée fait progresser le poste le plus tenu', () => {
  const e = etat('pate'), s = ouvrir(e); passer(s, 5); changerPoste(s, 'four'); passer(s, 30); cloturer(e, s, 1); assert.deepEqual(e.associe.xp, { four: 1, pate: 0, telephone: 0 });
});
test('sauvegarde : associé gardé ou réparé', () => {
  const lire = (associe) => charger({ getItem: () => JSON.stringify({ v: 1, vehicule: 'camion', associe }) }).associe;
  assert.deepEqual(lire({ poste: 'pate', xp: { four: 2, pate: 5, telephone: 0 } }), { poste: 'pate', xp: { four: 2, pate: 5, telephone: 0 } });
  assert.deepEqual(lire({ poste: 'zzz', xp: { four: 'a' } }), { poste: 'four', xp: { four: 0, pate: 0, telephone: 0 } }); assert.equal(lire(undefined), null); assert.equal(lire(3), null);
});
test('textes de l’associé', () => {
  assert.ok(TEXTES.associe.length >= 6); for (const k of ['four', 'pate', 'telephone', 'gaffeFour', 'gaffePate', 'gaffeTelephone', 'rush', 'poste']) assert.ok(PHRASES[k].length >= 3, k);
  assert.ok(TEXTES.associe.includes(composerAvis({ associe: true }, () => 0).texte)); assert.ok(!TEXTES.associe.includes(composerAvis({}, () => 0).texte));
  assert.equal(POSTES.length, 3);
});
