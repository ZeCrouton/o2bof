import test from 'node:test'; import assert from 'node:assert/strict';
import { TABLES, lancer, avancer, aider, gain, profondeur, forceDoigt } from '../js/regles/lancer.js';
const vol = (p, o) => { for (let i = 0; i < 2000; i++) { const e = avancer(p, .004, o); if (e && e.quoi !== 'parasol' && e.quoi !== 'bord') return e; } };
test('un lancer visé au centre atterrit sur chaque table, sans toucher d\'obstacle', () => { TABLES.forEach((t, i) => { const p = lancer(t.x, t.z), e = vol(p, { clients: [0, 1, 2, 3, 4, 5] }); assert.deepEqual([e.quoi, e.table, p.rebonds], ['table', i, 0], `table ${i} ${JSON.stringify(e)}`); }); });
test('toute la terrasse est à portée du geste', () => { assert.ok(profondeur(0) > TABLES[0].z && profondeur(1) < -2.8); assert.equal(forceDoigt(.3), 0); assert.equal(forceDoigt(9), 1); });
test('l\'aide rapproche de la table la plus proche, sans aller chercher trop loin', () => { const [x] = aider(TABLES[0].x + .8, TABLES[0].z, TABLES); assert.ok(x < TABLES[0].x + .5); assert.deepEqual(aider(-3.9, 7, TABLES), [-3.9, 7]); });
test('un parasol fait rebondir, et le ricochet double le gain', () => { const p = lancer(-3.3, 4); let vu = false; for (let i = 0; i < 900 && !vu; i++) vu = avancer(p, .004)?.quoi === 'parasol'; assert.ok(vu); assert.equal(gain({ quoi: 'table', table: 0, r: .6 }, 0, 1), 10); });
test('une pizza qui touche le bord bascule et finit par terre, jamais à travers la table', () => { TABLES.forEach((t) => { for (const s of [-1, 1]) { const p = lancer(t.x + s * .98, t.z); let bord = false; for (let i = 0; i < 2000; i++) { const e = avancer(p, .004); if (e?.quoi === 'bord') bord = true; if (e?.quoi === 'sol') { if (bord) assert.ok(Math.hypot(p.x - t.x, p.z - t.z) > .9); break; } if (e?.quoi === 'table') break; } } }); });
import { TOITS, terrasseOuverte, encaisserTerrasse, pourboires, lireTerrasse, terrasseNeuve } from '../js/regles/lancer.js';
import { etatNeuf, charger } from '../js/regles/etat.js';
const soir = () => ({ extras: [], net: 100 });
test('une terrasse par soir, seulement les soirs prévus', () => {
  const e = { ...etatNeuf(), argent: 50 }, b = soir(); assert.equal(terrasseOuverte(e, 2), false); e.matin = { jour: 2, soir: 'terrasse' }; assert.equal(terrasseOuverte(e, 1), false); assert.equal(terrasseOuverte(e, 2), true);
  assert.deepEqual(encaisserTerrasse(e, b, 2, 400), { montant: 40, record: true }); assert.equal(e.argent, 90); assert.equal(b.net, 140); assert.equal(b.extras.length, 1);
  assert.equal(encaisserTerrasse(e, b, 2, 800), null); assert.equal(e.argent, 90); e.matin = { jour: 3, soir: 'terrasse' }; assert.equal(encaisserTerrasse(e, soir(), 3, 300).record, false); assert.equal(e.terrasse.record, 400);
});
test('les pourboires suivent le véhicule et restent plafonnés', () => { assert.equal(pourboires(0, 7), 0); assert.equal(pourboires(400, 7), 280); assert.equal(pourboires(99999, 1), 200); });
test('les parties d’avant la terrasse restent lisibles, une valeur abîmée est réparée', () => {
  const v = { ...etatNeuf(), jour: 40, argent: 900 }; delete v.terrasse; const e = charger({ getItem: () => JSON.stringify(v) }); assert.equal(e.argent, 900); assert.deepEqual(e.terrasse, terrasseNeuve());
  assert.deepEqual(lireTerrasse({ jour: 'x', record: -4, geste: 'pied' }), terrasseNeuve()); assert.deepEqual(lireTerrasse({ jour: 4, record: 90, geste: 'fronde' }), { jour: 4, record: 90, geste: 'fronde' });
});
test('le client du toit est servi sur chaque véhicule', () => { for (const [v, t] of Object.entries(TOITS)) assert.equal(vol(lancer(t.x, t.z), { toit: t }).quoi, 'toit', v); });
