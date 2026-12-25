import { boite, boule, gelule, cylindre, tore, groupe, fondre, rond } from './base.js';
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
export function associe(choix, p, oreillette = false) {
  const g = barbu('#8a3b4a', true, { tablier: choix?.tablier, tete: choix?.assoc }, p, oreillette), [g0] = g.userData.bras;
  // Ses outils, tenus en main : la pelle à four et le combiné. Le pâton, lui, est posé devant.
  // La pelle a sa propre place : droite à côté de lui au repos, à plat devant la bouche du four quand il s'en sert.
  const pelle = groupe(.62, .95, .4, g); cylindre(.035, .035, 1.75, '#a5763f', 0, .45, 0, pelle, 8); boite(.52, .56, .035, '#c9cdd8', 0, 1.55, 0, pelle, .017); boite(.12, .2, .05, '#a5763f', 0, 1.24, 0, pelle, .02);
  const combine = groupe(.02, -.62, .06, g0); boite(.11, .4, .11, '#d23a28', 0, 0, 0, combine, .05); for (const q of [-1, 1]) boule(.095, '#a81d33', 0, q * .17, .05, combine);
  const paton = groupe(0, 1.28, .62, g); boule(.26, '#f7dca4', 0, 0, 0, paton).scale.y = .19; const f = boule(.3, '#fff6e4', 0, -.1, 0, paton); f.scale.y = .03;
  g.userData.outils = { pelle, combine, paton }; for (const o of [pelle, combine, paton]) o.visible = false;
  return g;
}
// Tabliers : couleur unie, ou [fond, motif].
function tablier(g, id = 'lin') {
  const m = RUBRIQUES.tablier.modeles[id].c, [f, x] = Array.isArray(m) ? m : [m, null], bord = id === 'lin' ? '#d9bd8a' : id === 'or' ? '#c98a12' : x ?? '#e9e2d3';
  for (const q of [-1, 1]) boite(.07, .45, .06, f, q * .2, 1.33, .39, g, .02).rotation.z = q * .25;
  boite(.66, .9, .1, f, 0, .82, .42, g, .05); boite(.36, .22, .05, bord, 0, .7, .48, g, .02); boite(.86, .09, .86, bord, 0, 1.05, 0, g, .04);
  if (id === 'pois') for (let i = 0; i < 11; i++) { const y = .47 + Math.floor(i / 3) * .23, k = (i % 3 - 1) * .22 + (Math.floor(i / 3) % 2 ? .1 : 0); if (Math.abs(k) < .3 && !(y > .58 && y < .82 && Math.abs(k) < .2)) cylindre(.045, .045, .02, x, k, y, .475, g, 12).rotation.x = Math.PI / 2; }
  if (id === 'etoiles') for (const [k, y, t] of [[0, 1.08, .13], [-.2, .92, .07], [.2, .95, .07], [-.22, .5, .07], [.22, .48, .07]]) for (const u of [0, .785]) boite(t, t, .02, x, k, y, .475, g, .005).rotation.z = u;
  if (id === 'champion') { for (const q of [-1, 1]) boite(.08, .55, .02, x, q * .1, 1.02, .475, g, .005).rotation.z = q * .3; cylindre(.13, .13, .04, x, 0, .92, .485, g, 18).rotation.x = Math.PI / 2; }
  if (id === 'arlequin') for (let i = 0; i < 12; i++) { const l = boite(.135, .135, .02, i % 3 === 2 ? '#e8343f' : x, (i % 3 - 1) * .21, .46 + Math.floor(i / 3) * .24, .475, g, .005); l.rotation.z = .785; }
  if (id === 'coeurs') for (const [k, y, t] of [[0, 1.06, 1], [-.21, .9, .6], [.21, .94, .6], [-.22, .5, .6], [.2, .52, .7]]) { for (const q of [-1, 1]) cylindre(.045 * t, .045 * t, .02, x, k + q * .035 * t, y, .475, g, 12).rotation.x = Math.PI / 2; boite(.088 * t, .088 * t, .02, x, k, y - .035 * t, .475, g, .005).rotation.z = .785; }
  if (id === 'cerises') for (const [k, y] of [[-.18, 1.02], [.16, .96], [-.2, .5], [.18, .5]]) { for (const q of [-1, 1]) { cylindre(.045, .045, .02, x, k + q * .05, y, .475, g, 12).rotation.x = Math.PI / 2; boite(.015, .11, .015, '#3f8f2f', k + q * .025, y + .075, .475, g, .005).rotation.z = q * .45; } }
  if (id === 'damier' || id === 'vichy') for (let i = 0; i < 18; i++) if ((i % 3 + Math.floor(i / 3)) % 2) boite(.2, .145, .02, x, (i % 3 - 1) * .21, .45 + Math.floor(i / 3) * .148, .465, g, .005);
  if (id === 'fleurs') for (const [k, y] of [[0, 1.05], [-.2, .88], [.21, .9], [-.18, .5], [.2, .5]]) { for (let i = 0; i < 5; i++) cylindre(.03, .03, .02, x, k + Math.cos(i * 1.257) * .045, y + Math.sin(i * 1.257) * .045, .475, g, 10).rotation.x = Math.PI / 2; cylindre(.025, .025, .03, '#ffc93a', k, y, .478, g, 10).rotation.x = Math.PI / 2; }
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
  bonnet(g) { boule(.46, '#2f8f8a', 0, 2.13, -.06, g).scale.y *= .9; cylindre(.45, .46, .15, '#f4f4ec', 0, 2.08, -.05, g); boule(.12, '#f4f4ec', 0, 2.62, -.06, g); },
  cowboy(g) { const a = cylindre(.72, .74, .05, '#9a6234', 0, 2.2, -.03, g); a.scale.x = 1.12; for (const q of [-1, 1]) boite(.14, .06, .9, '#9a6234', q * .74, 2.29, -.03, g, .03).rotation.z = q * .75; cylindre(.3, .39, .36, '#a86c3a', 0, 2.4, -.04, g); boite(.1, .1, .5, '#8a5429', 0, 2.57, -.04, g, .04); cylindre(.392, .4, .07, '#3a2118', 0, 2.27, -.04, g); boule(.045, '#ffc93a', 0, 2.27, .36, g); },
  hautdeforme(g) { cylindre(.6, .62, .05, '#1d1a26', 0, 2.24, -.04, g); cylindre(.4, .36, .62, '#1d1a26', 0, 2.55, -.04, g); cylindre(.375, .37, .1, '#c0202c', 0, 2.32, -.04, g); },
  chat(g) { boite(.86, .06, .1, '#2b2833', 0, 2.36, -.05, g, .03); for (const q of [-1, 1]) { const o = cylindre(.01, .16, .3, '#2b2833', q * .24, 2.5, -.05, g, 4); o.rotation.z = -q * .2; const i = cylindre(.005, .085, .18, '#f57fae', q * .24, 2.48, .04, g, 4); i.rotation.z = -q * .2; } },
  audio(g) { const t = tore(.43, .045, '#241a4d', 0, 1.98, -.03, g, Math.PI); t.scale.y = 1.12; for (const q of [-1, 1]) { cylindre(.15, .15, .13, '#e8343f', q * .43, 1.92, -.02, g, 18).rotation.z = Math.PI / 2; cylindre(.1, .1, .15, '#241a4d', q * .44, 1.92, -.02, g, 16).rotation.z = Math.PI / 2; } },
  sombrero(g) { cylindre(.95, .82, .09, '#e8b64a', 0, 2.23, -.03, g, 30); tore(.93, .06, '#d9372b', 0, 2.28, -.03, g).rotation.x = Math.PI / 2; cylindre(.17, .39, .48, '#efc65e', 0, 2.48, -.04, g); cylindre(.36, .39, .08, '#2f8f3f', 0, 2.31, -.04, g); for (let i = 0; i < 10; i++) { const a = i / 10 * 6.283; boule(.045, i % 2 ? '#f4f4ec' : '#2f86e0', Math.sin(a) * .78, 2.29, Math.cos(a) * .78 - .03, g); } },
  lutin(g) { cylindre(.45, .47, .15, '#ffffff', 0, 2.1, -.05, g); cylindre(.22, .43, .4, '#d9242f', 0, 2.34, -.06, g); const h = cylindre(.06, .22, .42, '#d9242f', .14, 2.64, -.08, g); h.rotation.z = -.75; boule(.11, '#ffffff', .36, 2.72, -.1, g); },
  pirate(g) { boule(.45, '#c0202c', 0, 2.1, -.06, g).scale.y *= .78; const a = boite(1.15, .34, .12, '#1d1a26', 0, 2.34, .24, g, .06); a.rotation.x = -.18; boite(.86, .2, .1, '#1d1a26', 0, 2.55, .2, g, .05); boule(.085, '#f4f4ec', 0, 2.42, .33, g); for (const q of [-1, 1]) boite(.3, .035, .03, '#f4f4ec', 0, 2.33, .33, g, .01).rotation.z = q * .5; cylindre(.1, .1, .04, '#17131f', .15, 1.93, .41, g, 16).rotation.x = Math.PI / 2; boite(.75, .03, .03, '#17131f', 0, 2, .36, g, .01).rotation.z = -.12; },
  pilote(g) { boule(.5, '#e8343f', 0, 2.02, -.05, g).scale.set(.49, .47, .5); boite(.13, .1, .95, '#fff6ea', 0, 2.44, -.06, g, .04); boite(.13, .5, .1, '#fff6ea', 0, 2.2, -.5, g, .04); boite(.78, .1, .14, '#241a4d', 0, 2.12, .36, g, .05); for (const q of [-1, 1]) { cylindre(.17, .17, .06, '#241a4d', q * .17, 2.2, .43, g, 18).rotation.x = Math.PI / 2; cylindre(.125, .125, .07, '#8fdcf5', q * .17, 2.2, .435, g, 18).rotation.x = Math.PI / 2; cylindre(.12, .12, .08, '#ffc93a', q * .48, 1.95, -.03, g, 14).rotation.z = Math.PI / 2; } },
  couronne(g) { cylindre(.4, .37, .16, '#ffc93a', 0, 2.36, -.05, g, 24); for (let i = 0; i < 7; i++) { const a = i / 7 * 6.283; cylindre(0, .1, .24, '#ffc93a', Math.sin(a) * .36, 2.54, Math.cos(a) * .36 - .05, g, 6); boule(.05, i % 2 ? '#e8343f' : '#2f86e0', Math.sin(a) * .4, 2.37, Math.cos(a) * .4 - .05, g); } },
};
const COUVRE = ['casquette', 'bandana', 'beret', 'paille', 'viking', 'detective', 'bonnet', 'cowboy', 'hautdeforme', 'sombrero', 'lutin', 'pirate', 'pilote'];
function barbu(c, court, choix, p, oreillette = false) {
  const br = court ? '#3b2213' : '#4a2a17', g = corps(c, '#ffcfa3', p);
  boule(.41, br, 0, 2.02, -.08, g).scale.y *= .88;
  if (!COUVRE.includes(choix?.tete)) for (const [x, y, z, r] of [[-.22, 2.19, .18, .15], [0, 2.24, .21, .17], [.22, 2.18, .17, .15], [-.08, 2.33, .02, .16], [.13, 2.32, -.02, .15]]) boule(r, br, x, y, z, g).scale.y *= .7;
  if (court) boule(.29, br, 0, 1.7, .115, g).scale.set(.315, .16, .275); else boule(.29, br, 0, 1.66, .14, g).scale.set(.325, .235, .29);
  for (const q of [-1, 1]) {
    boule(court ? .08 : .12, br, q * .31, 1.8, .11, g).scale.y = .17; boule(.1, br, q * .09, 1.735, .39, g).scale.set(.13, .055, .06);
    boite(.2, .05, .06, br, q * .13, 2.04, .36, g, .02);
  }
  tablier(g, choix?.tablier); COIFFES[choix?.tete]?.(g);
  if (oreillette) { boule(.085, '#17131f', .4, 1.86, .02, g); const m = cylindre(.014, .014, .34, '#17131f', .33, 1.74, .2, g, 6); m.rotation.set(1.2, 0, .5); boule(.035, '#5dffa0', .26, 1.68, .34, g); }
  g.scale.set(...(court ? [1.1, 1.08, 1.1] : [1.2, 1.36, 1.2]));
  fondre(g); rond(g, .62); return g;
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
  fondre(g); rond(g, .62); return g;
}

// Point d'exclamation au-dessus d'un client à bout.
export function alerte(p) {
  const g = groupe(0, 2.95, 0, p); boule(.3, '#241a4d', 0, 0, 0, g).scale.set(.42, .42, .16); boule(.3, '#ffd23f', 0, 0, .06, g).scale.set(.35, .35, .15);
  boite(.12, .3, .06, '#e8343f', 0, .08, .2, g, .03); boule(.075, '#e8343f', 0, -.18, .19, g);
  return fondre(g);
}
