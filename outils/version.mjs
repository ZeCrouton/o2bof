// Calcule l'empreinte des fichiers du jeu et l'écrit dans sw.js : c'est elle qui déclenche la mise à jour sur les téléphones.
import { readFileSync, writeFileSync } from 'node:fs'; import { createHash } from 'node:crypto'; import { pathToFileURL } from 'node:url';
const racine = new URL('../', import.meta.url), lire = (f) => readFileSync(new URL(f, racine));
export const source = () => lire('sw.js').toString();
export const fichiers = () => [...source().match(/FICHIERS = \[([\s\S]*?)\]/)[1].matchAll(/'([^']+)'/g)].map((m) => m[1]);
export function empreinte() { const h = createHash('sha256'); for (const f of fichiers()) h.update(f).update(lire(f)); h.update(source().replace(/EMPREINTE = '[^']*'/, '')); return h.digest('hex').slice(0, 12); }
export const inscrite = () => source().match(/EMPREINTE = '([^']*)'/)[1];
if (import.meta.url === pathToFileURL(process.argv[1]).href) { const e = empreinte(); writeFileSync(new URL('sw.js', racine), source().replace(/EMPREINTE = '[^']*'/, `EMPREINTE = '${e}'`)); console.log('Empreinte', e); }
