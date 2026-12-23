import test from 'node:test'; import assert from 'node:assert/strict';
import { chemin, libre, faceA, tientLa } from '../js/regles/ronde.js';
import { TABLES } from '../js/regles/lancer.js';
const PTS = []; for (let x = -3.6; x <= 3.6; x += .8) for (let z = -.4; z <= 7.4; z += .8) PTS.push([x, z]);
test('aucun trajet ne traverse une table, un client ou un parasol', () => { for (const a of PTS) for (const b of PTS) { const c = chemin(...a, ...b); let p = c[0]; assert.ok(libre(...p, .48), `${a} vers ${b}`); for (const q of c.slice(1)) { for (let k = 0; k <= 20; k++) assert.ok(libre(p[0] + (q[0] - p[0]) * k / 20, p[1] + (q[1] - p[1]) * k / 20, .46), `${a} vers ${b}`); p = q; } } });
test('elle va au point voulu quand il est dégagé, à côté quand une table l\'occupe', () => { const f = chemin(0, 6.8, 3, 6.6).at(-1); assert.ok(Math.hypot(f[0] - 3, f[1] - 6.6) < .2); for (const t of TABLES) { const e = chemin(0, 6.8, t.x, t.z).at(-1); assert.ok(libre(...e, .48) && Math.hypot(e[0] - t.x, e[1] - t.z) < 2.2); } });
test('le museau ne finit jamais dans une table quand elle mange', () => { for (const c of PTS) { const [x, z] = chemin(0, 6.8, ...c).at(-1); assert.ok(tientLa(x, z, faceA(x, z, ...c)), `${c}`); } });
