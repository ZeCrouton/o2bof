import { test } from 'node:test'; import assert from 'node:assert/strict';
import { RAYON, place, arriver, partir, avancer, sorti } from '../js/regles/foule.js';
const ronds = [{ x: 2.35, z: 2.5, r: .3 }, { x: 2.2, z: .75, r: .4 }];
const alea = (g) => () => (g = (g * 16807) % 2147483647) / 2147483647;
test('les places de la file ne se touchent pas', () => { for (let i = 0; i < 9; i++) for (let j = 0; j < i; j++) assert.ok(Math.hypot(place(i)[0] - place(j)[0], place(i)[1] - place(j)[1]) > 2 * RAYON + .2); });
test('une file entière arrivée d’un coup se range sans se marcher dessus', () => {
  const gens = []; for (let i = 0; i < 8; i++) gens.push(Object.assign(arriver(gens), { but: place(i) }));
  for (let t = 0; t < 900; t++) avancer(gens, 1 / 60, ronds); gens.forEach((g, i) => assert.ok(Math.hypot(g.x - place(i)[0], g.z - place(i)[1]) < .1, `${i} ${g.x} ${g.z}`));
});
test('arrivées et départs mêlés : jamais plus de vingt centimètres l’un dans l’autre, et tout le monde finit par sortir', () => {
  let pire = 0, table = 0, bloque = 0;
  for (let n = 1; n < 40; n++) {
    const r = alea(n * 7919), gens = [], file = [];
    for (let t = 0; t < 3600; t++) {
      if (t < 2700 && file.length < 7 && r() < .02) { const g = arriver(gens); gens.push(g); file.push(g); }
      if (file.length && r() < (t < 2700 ? .008 : .05)) { const [g] = file.splice(Math.floor(r() * file.length), 1); partir(g, r() < .7); g.fige = 42; }
      file.forEach((g, i) => { g.but = place(i); }); for (const g of gens) if (g.fige) g.fige--;
      avancer(gens, 1 / 60, ronds); for (let i = gens.length; i--;) if (sorti(gens[i])) gens.splice(i, 1);
      for (let i = 0; i < gens.length; i++) { const a = gens[i]; for (let j = 0; j < i; j++) pire = Math.max(pire, 2 * RAYON - Math.hypot(a.x - gens[j].x, a.z - gens[j].z)); for (const o of ronds) pire = Math.max(pire, o.r + RAYON - Math.hypot(a.x - o.x, a.z - o.z)); if (a.x < -2.4 && a.x > -5.6 && a.z > .9 && a.z < 3.3) table++; }
    }
    bloque += gens.length;
  }
  assert.equal(table, 0); assert.equal(bloque, 0); assert.ok(pire < .2, `${pire}`);
});
