import test from 'node:test'; import assert from 'node:assert/strict'; import { readdirSync } from 'node:fs';
import { calculer, inscrite, inscrits, pages } from '../outils/version.mjs';
test('empreinte à jour : sinon les téléphones ne verraient pas la mise à jour (npm run version)', () => { const { empreinte, fichiers } = calculer(); assert.equal(inscrite(), empreinte); assert.deepEqual(inscrits(), fichiers); for (const [f, e] of pages()) assert.equal(e, empreinte, f); });
test('tous les fichiers du jeu sont prévus hors ligne', () => {
  const l = Object.keys(inscrits()); for (const d of ['js', 'css', 'vendor']) for (const f of readdirSync(new URL(`../${d}`, import.meta.url), { recursive: true })) if (/\.(js|css)$/.test(f)) assert.ok(l.includes(`${d}/${f}`.replaceAll('\\', '/')), f);
});
