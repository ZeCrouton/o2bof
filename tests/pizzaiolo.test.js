import test from 'node:test'; import assert from 'node:assert/strict';
import { etatNeuf, charger } from '../js/regles/etat.js'; import * as S from '../js/regles/service.js'; import { cloturer } from '../js/regles/journee.js';
import { ARTICLES, visible, auComplet } from '../js/regles/boutique.js'; import { decerner, secret } from '../js/regles/succes.js'; import { possede } from '../js/regles/deco.js';
const service = (a, o, alea = () => .9) => { const s = S.creerService({ ...etatNeuf(), jour: 5, ameliorations: a, ...o }, { pates: 99 }, alea); s.prochaine = s.prochainAppel = Infinity; return s; };
let n = 0; const client = (s, o) => { const c = { id: 1000 + ++n, recette: 'reine', client: 'Léa', canal: 'comptoir', livraison: false, attente: 0, auFour: false, patience: 60, ...o }; s.commandes.push(c); return c; };
const servir = (s, { ing = S.RECETTES.reine.ingredients, temps = 8, ...o } = {}) => { const c = client(s, o), i = S.enfourner(s, c.id, ing); s.four[i].temps = temps; return S.sortir(s, i); };
test('bocal : 10 € tous les 5 avis parfaits, un raté ne remet pas à zéro', () => {
  const s = service(['bocal']), t = service([]); for (let i = 0; i < 4; i++) { servir(s); servir(t); } assert.equal(s.recette, t.recette); servir(s); servir(t); assert.equal(s.recette - t.recette, 10); assert.equal(s.evenements.filter((e) => e.type === 'bocal').length, 1);
  servir(s, { temps: 20 }); for (let i = 0; i < 4; i++) servir(s); assert.equal(s.evenements.filter((e) => e.type === 'bocal').length, 1); servir(s, { temps: 20 }); servir(s); assert.equal(s.evenements.filter((e) => e.type === 'bocal').length, 2);
});
test('grande pelle : une seule pizza cramée rattrapée par jour', () => { const s = service(['pelle']), a = servir(s, { temps: 20 }), b = servir(s, { temps: 20 }); assert.equal(a.cuisson, 'parfaite'); assert.equal(a.pelle, true); assert.equal(a.avis.note, 5); assert.equal(b.cuisson, 'cramee'); assert.ok(!b.pelle); });
test('grande pelle : pas gâchée si le client est déjà parti', () => { const s = service(['pelle']), c = client(s), i = S.enfourner(s, c.id, []); s.four[i].temps = 20; s.commandes = []; assert.ok(S.sortir(s, i).perdue); assert.equal(s.pelle, true); });
test('bacs : un seul oubli pardonné par jour, un ingrédient en trop reste une erreur', () => {
  const s = service(['bacs']), [x, ...reste] = S.RECETTES.reine.ingredients, a = servir(s, { ing: reste }), b = servir(s, { ing: reste }); assert.equal(a.oubli, x); assert.equal(a.erreurs, 0); assert.equal(b.erreurs, 1);
  const t = service(['bacs']); assert.equal(servir(t, { ing: [...S.RECETTES.reine.ingredients, 'olive'] }).erreurs, 1); assert.equal(t.bacs, true);
});
test('boissons : un client du comptoir sur deux, jamais au téléphone', () => { const s = service(['boissons'], {}, () => .2), t = service([], {}, () => .2); assert.equal(servir(s).vente - servir(t).vente, 2); assert.equal(servir(s, { canal: 'telephone' }).soda, false); assert.equal(servir(service(['boissons'])).soda, false); });
test('radio et chauffe-boîtes : chacun ses clients', () => {
  const p = (a, livraison) => { const s = service(a, { livreurs: ['velo'] }); if (livraison) { s.appel = { reste: 9, livraison: true }; return S.decrocher(s).patience; } s.prochaine = 0; S.avancer(s, .05); return s.commandes[0].patience; };
  assert.ok(Math.abs(p(['radio']) / p([]) - 1.15) < 1e-9); assert.equal(p(['chauffe']), p([])); assert.ok(Math.abs(p(['chauffe'], true) / p([], true) - 1.5) < 1e-9); assert.equal(p(['radio'], true), p([], true));
});
test('fidélité : 15 € à la dixième pizza, le compte passe la nuit', () => {
  const s = service(['fidelite'], { tampons: 8 }), t = service([]); servir(s); servir(t); assert.equal(s.recette, t.recette); servir(s); servir(t); assert.equal(s.recette - t.recette, 15); for (let i = 0; i < 3; i++) servir(s);
  assert.equal(s.etat.tampons, 8); assert.equal(S.reprendre(s.etat, JSON.parse(JSON.stringify(S.figer(s)))).tampons, 3); assert.equal(cloturer(s.etat, s, 1).tampons, 3); assert.equal(s.etat.tampons, 3); assert.equal(charger({ getItem: () => JSON.stringify(s.etat) }).tampons, 3); assert.equal(charger({ getItem: () => '{"v":1}' }).tampons, 0);
});
test('tout acheter donne un trophée et un objet, sans dévoiler le camion', () => {
  const e = { ...etatNeuf(), ameliorations: Object.keys(ARTICLES).filter((i) => !ARTICLES[i].rang) }; assert.ok(auComplet(e, 1)); assert.ok(!auComplet(e, 2)); assert.ok(secret(e, 'equipe')); for (const i of ['radio', 'boissons', 'fidelite', 'chauffe']) assert.ok(!visible(e, i));
  assert.ok(decerner(e).includes('outille')); assert.ok(possede(e, 'objets', 'moulin')); assert.ok(!possede(e, 'objets', 'pise'));
});
