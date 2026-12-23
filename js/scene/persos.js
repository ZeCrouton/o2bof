import { boite, boule, gelule, cylindre, tore, groupe, fondre } from './base.js';
import { CLIENTS } from '../regles/textes.js';
import { RUBRIQUES } from '../regles/deco.js';

export function corps(c, peau, p) {
  const g = groupe(0, 0, 0, p);
  gelule(.42, .55, c, 0, .95, 0, g);
  boule(.38, peau, 0, 1.85, 0, g);
  for (const q of [-1, 1]) {
    boule(.08, '#ffffff', q * .13, 1.92, .325, g); boule(.045, '#241a4d', q * .13, 1.92, .385, g);
    const pied = groupe(q * .2, .03, -.12, g); pied.userData.libre = true; boite(.28, .2, .42, '#241a4d', 0, .08, .17, pied); (g.userData.pieds ??= []).push(pied);
    boule(.07, peau, q * .37, 1.84, 0, g);
    const b = groupe(q * .4, 1.3, 0, g); b.userData.libre = true;
    gelule(.11, .4, c, 0, -.26, 0, b); boule(.12, peau, 0, -.55, 0, b); b.rotation.z = q * .35;
    (g.userData.bras ??= []).push(b);
  }
  boule(.085, '#f29b7a', 0, 1.81, .38, g);
  return g;
}

// Grand, brun, barbu, en tablier.
export const pizzaiolo = (choix, p) => barbu('#2f6b5a', false, choix, p);
// Plus petit, brun, barbe courte, en tablier.
export const associe = (choix, p) => barbu('#8a3b4a', true, { tablier: choix?.tablier }, p);
// Tabliers : couleur unie, ou [fond, motif].
function tablier(g, id = 'lin') {
  const m = RUBRIQUES.tablier.modeles[id].c, [f, x] = Array.isArray(m) ? m : [m, null], bord = id === 'lin' ? '#d9bd8a' : id === 'or' ? '#c98a12' : x ?? '#e9e2d3';
  for (const q of [-1, 1]) boite(.07, .45, .06, f, q * .2, 1.33, .39, g, .02).rotation.z = q * .25;
  boite(.66, .9, .1, f, 0, .82, .42, g, .05); boite(.36, .22, .05, bord, 0, .7, .48, g, .02); boite(.86, .09, .86, bord, 0, 1.05, 0, g, .04);
  if (id === 'pois') for (let i = 0; i < 11; i++) { const y = .47 + Math.floor(i / 3) * .23, k = (i % 3 - 1) * .22 + (Math.floor(i / 3) % 2 ? .1 : 0); if (Math.abs(k) < .3 && !(y > .58 && y < .82 && Math.abs(k) < .2)) cylindre(.045, .045, .02, x, k, y, .475, g, 12).rotation.x = Math.PI / 2; }
  if (id === 'etoiles') for (const [k, y, t] of [[0, 1.08, .13], [-.2, .92, .07], [.2, .95, .07], [-.22, .5, .07], [.22, .48, .07]]) for (const u of [0, .785]) boite(t, t, .02, x, k, y, .475, g, .005).rotation.z = u;
  if (id === 'champion') { for (const q of [-1, 1]) boite(.08, .55, .02, x, q * .1, 1.02, .475, g, .005).rotation.z = q * .3; cylindre(.13, .13, .04, x, 0, .92, .485, g, 18).rotation.x = Math.PI / 2; }
  if (id === 'arlequin') for (let i = 0; i < 12; i++) { const l = boite(.135, .135, .02, i % 3 === 2 ? '#e8343f' : x, (i % 3 - 1) * .21, .46 + Math.floor(i / 3) * .24, .475, g, .005); l.rotation.z = .785; }
  if (id === 'raye') for (let i = 0; i < 4; i++) boite(.05, .86, .02, x, -.255 + i * .17, .82, .465, g, .005);
}
const COIFFES = {
  casquette(g) { boule(.45, '#2f86e0', 0, 2.1, -.06, g).scale.y *= .84; boite(.5, .06, .36, '#1f5fae', 0, 2.17, .42, g, .03); boule(.05, '#ffffff', 0, 2.42, -.05, g); },
  bandana(g) { boule(.45, '#e8343f', 0, 2.12, -.07, g).scale.y *= .8; for (const [x, z] of [[-.2, .3], [.05, .36], [.26, .24], [-.32, .06], [.34, -.02]]) boule(.035, '#ffffff', x, 2.2, z, g); boite(.1, .3, .05, '#e8343f', .12, 1.95, -.46, g, .02).rotation.z = .4; boite(.1, .26, .05, '#c92832', -.02, 1.95, -.47, g, .02).rotation.z = -.3; },
  beret(g) { const b = boule(.5, '#2b2833', .08, 2.33, -.04, g); b.scale.y *= .3; b.rotation.z = -.15; cylindre(.02, .02, .12, '#2b2833', .1, 2.52, -.04, g, 6); },
  paille(g) { cylindre(.74, .78, .05, '#e8c46a', 0, 2.24, -.03, g); boule(.4, '#efcf7c', 0, 2.27, -.04, g).scale.y *= .72; cylindre(.415, .42, .09, '#c8432f', 0, 2.3, -.04, g); },
  lunettes(g) { for (const q of [-1, 1]) { cylindre(.145, .145, .05, '#17131f', q * .15, 1.93, .41, g, 18).rotation.x = Math.PI / 2; boite(.03, .04, .42, '#17131f', q * .34, 1.96, .2, g, .01); } boite(.12, .035, .04, '#17131f', 0, 1.96, .43, g, .01); },
  fleurs(g) { const C = ['#f57fae', '#ffd23f', '#ffffff', '#b07cff', '#ff7a5a']; for (let i = 0; i < 11; i++) { const a = i / 11 * 6.283; boule(.085, '#4fae3f', Math.sin(a) * .42, 2.16, Math.cos(a) * .4 - .05, g); boule(.095, C[i % 5], Math.sin(a) * .45, 2.21, Math.cos(a) * .43 - .05, g); } },
  plongee(g) { boite(.62, .32, .1, '#27b3a7', 0, 1.94, .4, g, .1); boite(.52, .22, .06, '#a9ecf5', 0, 1.94, .45, g, .08); cylindre(.05, .05, .95, '#ff7a1f', .47, 2.12, .12, g, 10); boule(.075, '#ff7a1f', .47, 2.6, .12, g); boite(.9, .06, .9, '#17131f', 0, 1.99, 0, g, .03).scale.set(.9, 1, .9); },
  viking(g) { boule(.46, '#9aa3b5', 0, 2.14, -.06, g).scale.y *= .82; cylindre(.45, .46, .1, '#c98a2a', 0, 2.1, -.05, g); for (const q of [-1, 1]) for (let i = 0; i < 4; i++) cylindre(.1 - i * .025, .125 - i * .025, .17, '#fff3d8', q * (.48 + i * .07 - i * i * .012), 2.22 + i * .13, -.05, g, 10).rotation.z = -q * (.95 - i * .28); },
  laurier(g) { for (const q of [-1, 1]) for (let i = 0; i < 7; i++) { const a = .35 + i * .37, b = boule(.1, i % 2 ? '#6fbf3a' : '#4f9a2c', q * Math.sin(a) * .44, 2.13 + i * .012, Math.cos(a) * .43 - .05, g); b.scale.set(.05, .13, .07); b.rotation.set(.3, a * q, q * -.5); } boule(.05, '#ffc93a', 0, 2.14, .4, g); },
  detective(g) { boule(.46, '#8a6a45', 0, 2.13, -.06, g).scale.y *= .84; for (const q of [-1, 1]) { boite(.42, .05, .3, '#755636', 0, 2.1, -.06 + q * .47, g, .02).rotation.x = q * .25; boule(.13, '#8a6a45', q * .4, 2.2, -.06, g).scale.set(.05, .17, .13); } boule(.06, '#5a3f26', 0, 2.52, -.06, g); },
  antenne(g) { boite(.86, .06, .1, '#241a4d', 0, 2.36, -.05, g, .03); for (const q of [-1, 1]) { const t = cylindre(.02, .02, .5, '#241a4d', q * .2, 2.62, -.05, g, 6); t.rotation.z = -q * .3; boule(.11, '#8fe06a', q * .28, 2.9, -.05, g); } },
  couronne(g) { cylindre(.4, .37, .16, '#ffc93a', 0, 2.36, -.05, g, 24); for (let i = 0; i < 7; i++) { const a = i / 7 * 6.283; cylindre(0, .1, .24, '#ffc93a', Math.sin(a) * .36, 2.54, Math.cos(a) * .36 - .05, g, 6); boule(.05, i % 2 ? '#e8343f' : '#2f86e0', Math.sin(a) * .4, 2.37, Math.cos(a) * .4 - .05, g); } },
};
function barbu(c, court, choix, p) {
  const br = court ? '#3b2213' : '#4a2a17', g = corps(c, '#ffcfa3', p);
  boule(.41, br, 0, 2.02, -.08, g).scale.y *= .88;
  if (!['casquette', 'bandana', 'beret', 'paille', 'viking', 'detective'].includes(choix?.tete)) for (const [x, y, z, r] of [[-.22, 2.19, .18, .15], [0, 2.24, .21, .17], [.22, 2.18, .17, .15], [-.08, 2.33, .02, .16], [.13, 2.32, -.02, .15]]) boule(r, br, x, y, z, g).scale.y *= .7;
  if (court) boule(.29, br, 0, 1.7, .115, g).scale.set(.315, .16, .275); else boule(.29, br, 0, 1.66, .14, g).scale.set(.325, .235, .29);
  for (const q of [-1, 1]) {
    boule(court ? .08 : .12, br, q * .31, 1.8, .11, g).scale.y = .17; boule(.1, br, q * .09, 1.735, .39, g).scale.set(.13, .055, .06);
    boite(.2, .05, .06, br, q * .13, 2.04, .36, g, .02);
  }
  tablier(g, choix?.tablier); COIFFES[choix?.tete]?.(g);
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
const INVITES = {
  'Un inconnu très discret': { c: '#b59a6a', ch: '#2b2833', feutre: 1, lunettes: 1, mou: '#2b2833' },
  'Lila': { c: '#ff5fb0', ch: '#f7e08a', long: 1, tel: 1, lunettes: 1 },
};
export function client(nom, p) {
  const o = INVITES[nom] ?? LOOKS[Math.max(0, CLIENTS.indexOf(nom)) % LOOKS.length], g = corps(o.c, o.peau ?? '#ffcfa3', p), ch = o.ch ?? '#5a3320';
  if (o.casq) { boule(.4, o.casq, 0, 2, -.03, g).scale.y *= .8; boite(.44, .06, .32, o.casq, 0, 2.05, .38, g, .03); }
  else if (o.chauve) { for (const q of [-1, 1]) boule(.15, ch, q * .32, 1.88, -.1, g); }
  else { boule(.4, ch, 0, 2, -.09, g).scale.y *= .87; if (o.chignon) boule(.18, ch, 0, 2.38, -.12, g); if (o.long) boule(.36, ch, 0, 1.68, -.2, g).scale.y *= 1.35; }
  if (o.mou) for (const q of [-1, 1]) boule(.1, o.mou, q * .09, 1.72, .36, g).scale.set(.12, .05, .06);
  if (o.lun) for (const q of [-1, 1]) tore(.1, .018, '#241a4d', q * .13, 1.92, .4, g);
  if (o.feutre) { cylindre(.62, .64, .05, '#4a3f34', 0, 2.22, -.03, g); cylindre(.33, .39, .32, '#4a3f34', 0, 2.39, -.04, g); cylindre(.395, .4, .08, '#241a14', 0, 2.28, -.04, g); boite(.3, .4, .06, '#fff6ea', .12, 1.05, .46, g, .02); }
  if (o.lunettes) for (const q of [-1, 1]) cylindre(.12, .12, .05, '#17131f', q * .14, 1.92, .4, g, 14).rotation.x = Math.PI / 2;
  if (o.tel) { boite(.2, .36, .04, '#241a4d', .42, 1.75, .5, g, .02); boite(.16, .3, .02, '#8fdcf5', .42, 1.75, .475, g, .01); }
  if (o.echarpe) { boite(.13, 1, .05, '#2f86e0', -.1, 1, .43, g, .02).rotation.z = .5; boite(.1, 1, .05, '#e8343f', .03, 1, .44, g, .02).rotation.z = .5; }
  return fondre(g);
}

// Point d'exclamation au-dessus d'un client à bout.
export function alerte(p) {
  const g = groupe(0, 2.95, 0, p); boule(.3, '#241a4d', 0, 0, 0, g).scale.set(.42, .42, .16); boule(.3, '#ffd23f', 0, 0, .06, g).scale.set(.35, .35, .15);
  boite(.12, .3, .06, '#e8343f', 0, .08, .2, g, .03); boule(.075, '#e8343f', 0, -.18, .19, g);
  return fondre(g);
}
