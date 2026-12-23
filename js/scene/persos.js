import { boite, boule, gelule, cylindre, tore, groupe, fondre } from './base.js';
import { CLIENTS } from '../regles/textes.js';

export function corps(c, peau, p) {
  const g = groupe(0, 0, 0, p);
  gelule(.42, .55, c, 0, .95, 0, g);
  boule(.38, peau, 0, 1.85, 0, g);
  for (const q of [-1, 1]) {
    boule(.08, '#ffffff', q * .13, 1.92, .325, g); boule(.045, '#241a4d', q * .13, 1.92, .385, g);
    boite(.28, .2, .42, '#241a4d', q * .2, .11, .05, g);
    boule(.07, peau, q * .37, 1.84, 0, g);
    const b = groupe(q * .4, 1.3, 0, g); b.userData.libre = true;
    gelule(.11, .4, c, 0, -.26, 0, b); boule(.12, peau, 0, -.55, 0, b); b.rotation.z = q * .35;
    (g.userData.bras ??= []).push(b);
  }
  boule(.085, '#f29b7a', 0, 1.81, .38, g);
  return g;
}

// Grand, brun, barbu, en tablier.
export const pizzaiolo = (p) => barbu('#2f6b5a', false, p);
// Plus petit, brun, barbe courte, en tablier.
export const associe = (p) => barbu('#8a3b4a', true, p);
function barbu(c, court, p) {
  const br = court ? '#3b2213' : '#4a2a17', lin = '#f1dfba', g = corps(c, '#ffcfa3', p);
  boule(.41, br, 0, 2.02, -.08, g).scale.y *= .88;
  for (const [x, y, z, r] of [[-.22, 2.19, .18, .15], [0, 2.24, .21, .17], [.22, 2.18, .17, .15], [-.08, 2.33, .02, .16], [.13, 2.32, -.02, .15]]) boule(r, br, x, y, z, g).scale.y *= .7;
  if (court) boule(.29, br, 0, 1.7, .115, g).scale.set(.315, .16, .275); else boule(.29, br, 0, 1.66, .14, g).scale.set(.325, .235, .29);
  for (const q of [-1, 1]) {
    boule(court ? .08 : .12, br, q * .31, 1.8, .11, g).scale.y = .17; boule(.1, br, q * .09, 1.735, .39, g).scale.set(.13, .055, .06);
    boite(.2, .05, .06, br, q * .13, 2.04, .36, g, .02);
    boite(.07, .45, .06, lin, q * .2, 1.33, .39, g, .02).rotation.z = q * .25;
  }
  boite(.66, .9, .1, lin, 0, .82, .42, g, .05); boite(.36, .22, .05, '#d9bd8a', 0, .7, .48, g, .02); boite(.86, .09, .86, '#d9bd8a', 0, 1.05, 0, g, .04);
  g.scale.set(...(court ? [1.1, 1.08, 1.1] : [1.2, 1.36, 1.2]));
  return fondre(g);
}

// Un look par client, dans l'ordre de la liste des noms.
const LOOKS = [
  { c: '#c779c9', ch: '#eeeeee', chignon: 1, lun: 1 }, { c: '#7a6a55', ch: '#9a9a9a', chauve: 1, mou: '#9a9a9a' }, { c: '#e8343f', casq: '#241a4d' }, { c: '#8fb7e8', ch: '#ffffff', chignon: 1, lun: 1 },
  { c: '#ffc93a', casq: '#2f86e0' }, { c: '#e8662f', ch: '#8a3b1c', long: 1 }, { c: '#4a5578', ch: '#3a2a20', lun: 1, mou: '#3a2a20' }, { c: '#7ed0b0', ch: '#f0c25a', long: 1 },
  { c: '#5fae2e', ch: '#6b4426' }, { c: '#e88fb0', ch: '#c9c9d6', chignon: 1 }, { c: '#2f8fe0', casq: '#e8343f' }, { c: '#f2a21f', peau: '#8a5636', ch: '#1f1512', chignon: 1 },
  { c: '#8a8f5a', ch: '#d8d8d8', chauve: 1, lun: 1 }, { c: '#9a7ae0', ch: '#d2502f', long: 1 }, { c: '#2b3352', ch: '#7a7a85', chauve: 1, echarpe: 1 }, { c: '#3a3a4a', peau: '#c98a5e', ch: '#1f1512' },
];
export function client(nom, p) {
  const o = LOOKS[Math.max(0, CLIENTS.indexOf(nom)) % LOOKS.length], g = corps(o.c, o.peau ?? '#ffcfa3', p), ch = o.ch ?? '#5a3320';
  if (o.casq) { boule(.4, o.casq, 0, 2, -.03, g).scale.y *= .8; boite(.44, .06, .32, o.casq, 0, 2.05, .38, g, .03); }
  else if (o.chauve) { for (const q of [-1, 1]) boule(.15, ch, q * .32, 1.88, -.1, g); }
  else { boule(.4, ch, 0, 2, -.09, g).scale.y *= .87; if (o.chignon) boule(.18, ch, 0, 2.38, -.12, g); if (o.long) boule(.36, ch, 0, 1.68, -.2, g).scale.y *= 1.35; }
  if (o.mou) for (const q of [-1, 1]) boule(.1, o.mou, q * .09, 1.72, .36, g).scale.set(.12, .05, .06);
  if (o.lun) for (const q of [-1, 1]) tore(.1, .018, '#241a4d', q * .13, 1.92, .4, g);
  if (o.echarpe) { boite(.13, 1, .05, '#2f86e0', -.1, 1, .43, g, .02).rotation.z = .5; boite(.1, 1, .05, '#e8343f', .03, 1, .44, g, .02).rotation.z = .5; }
  return fondre(g);
}

// Point d'exclamation au-dessus d'un client à bout.
export function alerte(p) {
  const g = groupe(0, 2.95, 0, p); boule(.3, '#241a4d', 0, 0, 0, g).scale.set(.42, .42, .16); boule(.3, '#ffd23f', 0, 0, .06, g).scale.set(.35, .35, .15);
  boite(.12, .3, .06, '#e8343f', 0, .08, .2, g, .03); boule(.075, '#e8343f', 0, -.18, .19, g);
  return fondre(g);
}
