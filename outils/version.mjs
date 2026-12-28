// Écrit dans sw.js l'empreinte de chaque fichier du jeu, et dans les pages celle de la version : c'est ce qui déclenche la mise à jour sur les téléphones.
import { readFileSync, writeFileSync } from 'node:fs'; import { createHash } from 'node:crypto'; import { pathToFileURL } from 'node:url';
const racine = new URL('../', import.meta.url), reel = (f) => (f === './' ? 'index.html' : f), META = /(name="empreinte" content=")[^"]*/, page = (f) => reel(f).endsWith('.html');
// Mêmes fins de ligne que sur GitHub, même si le fichier vient de Windows : sinon le téléphone refuserait le fichier.
const lire = (f) => { const o = readFileSync(new URL(reel(f), racine)); return /\.(html|js|css|svg|webmanifest)$/.test(reel(f)) ? Buffer.from(o.toString('utf8').replaceAll('\r\n', '\n')) : o; };
const hache = (...l) => { const h = createHash('sha256'); for (const x of l) h.update(x); return h.digest('hex').slice(0, 12); };
export const source = () => lire('sw.js').toString();
const MOTIF = /const FICHIERS = (\{[^}]*\});/;
export const inscrits = () => JSON.parse(source().match(MOTIF)[1]);
export const inscrite = () => source().match(/EMPREINTE = '([^']*)'/)[1];
export const pages = () => Object.keys(inscrits()).filter(page).map((f) => [f, lire(f).toString().match(META)?.[0].split('content="')[1]]);
export function calculer() {
  const l = Object.keys(inscrits()), h = Object.fromEntries(l.map((f) => [f, hache(page(f) ? lire(f).toString().replace(META, '$1') : lire(f))]));
  const e = hache(JSON.stringify(h), source().replace(/EMPREINTE = '[^']*'/, '').replace(MOTIF, '')); for (const f of l) if (page(f)) h[f] = e;
  return { empreinte: e, fichiers: h };
}
if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  const { empreinte, fichiers } = calculer();
  writeFileSync(new URL('sw.js', racine), source().replace(/EMPREINTE = '[^']*'/, `EMPREINTE = '${empreinte}'`).replace(MOTIF, `const FICHIERS = ${JSON.stringify(fichiers, null, 1)};`));
  for (const [f] of pages()) writeFileSync(new URL(reel(f), racine), lire(f).toString().replace(META, `$1${empreinte}`));
  console.log('Empreinte', empreinte);
}
