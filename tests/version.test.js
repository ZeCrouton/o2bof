import test from 'node:test'; import assert from 'node:assert/strict'; import { readdirSync } from 'node:fs';
import { empreinte, inscrite, fichiers } from '../outils/version.mjs';
test('empreinte à jour : sinon les téléphones ne verraient pas la mise à jour (npm run version)', () => assert.equal(inscrite(), empreinte()));
test('tous les fichiers du jeu sont prévus hors ligne', () => {
  const l = fichiers(); for (const d of ['js', 'css', 'vendor']) for (const f of readdirSync(new URL(`../${d}`, import.meta.url), { recursive: true })) if (/\.(js|css)$/.test(f)) assert.ok(l.includes(`${d}/${f}`.replaceAll('\\', '/')), f);
});
