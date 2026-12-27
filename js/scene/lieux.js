// Les trois lieux. Chacun est construit à la première visite, puis simplement montré ou caché.
import { THREE, piece, boite, boule, cylindre, tore, groupe, fondre } from './base.js';
const sol = (g, c) => { const s = piece(new THREE.PlaneGeometry(160, 160), c, 0, 0, 0, g); s.rotation.x = -Math.PI / 2; };
const semer = (g, n, r0, C, h = .08) => { for (let i = 0; i < n; i++) { const a = i * 2.4, r = r0 * Math.sqrt((i + .5) / n); cylindre(.33, .33, .02, C[i % C.length], Math.cos(a) * r, h, 1 + Math.sin(a) * r, g, 7); } };
const lampadaire = (g, x, z, c = '#33304a') => { cylindre(.07, .11, 3.4, c, x, 1.7, z, g, 10); boule(.26, '#fff2b8', x, 3.55, z, g); cylindre(.05, .3, .18, c, x, 3.8, z, g, 10); };
const palmier = (g, x, z, s = 1, pli = 1) => { const p = groupe(x, 0, z, g); p.scale.setScalar(s); for (let i = 0; i < 8; i++) cylindre(.19 - i * .009, .23 - i * .009, .62, i % 2 ? '#b0824a' : '#9c7038', pli * Math.sin(i * .17) * .7, .3 + i * .55, 0, p, 9); const X = pli * Math.sin(1.25) * .7; for (let i = 0; i < 7; i++) { const f = groupe(X, 4.7, 0, p); f.rotation.y = i * .9; for (let k = 0; k < 4; k++) boite(.72, .06, .42 - k * .08, k % 2 ? '#3f9f52' : '#54b862', .35 + k * .5, .12 - k * k * .13, 0, f, .02).rotation.z = .1 - k * .28; } };

const LIEUX3D = {
  village(g) {
    sol(g, '#7fc450');
    cylindre(10, 10, .1, '#e9d3a8', 0, .02, 1, g, 48);
    for (let i = 0; i < 120; i++) { const a = i * 2.4, r = 9.4 * Math.sqrt((i + .5) / 120); cylindre(.33, .33, .02, i % 3 ? '#dcc291' : '#f3e3c2', Math.cos(a) * r, .08, 1 + Math.sin(a) * r, g, 7); }
    const T = ['#c8503a', '#b8432f', '#d0603f'];
    [['#ffb35c', -12.5, -7, .7], ['#ffb35c', -9, -10, .25], ['#f27d8c', -4.4, -11.5, 0], ['#7ec8e3', .6, -12, 0], ['#f5e3b8', 5.4, -11.5, -.1], ['#c79bf2', 10, -9.5, -.35], ['#8fd18a', 13, -5.5, -.8]].forEach(([c, x, z, ry], i) => {
      const m = groupe(x, 0, z, g), h = 3.6 + (i * 7 % 4) * .55; m.rotation.y = ry;
      boite(4.6, h, 3.4, c, 0, h / 2, 0, m, .1); const t = cylindre(.3, 3.6, 1.9, T[i % 3], 0, h + .9, 0, m, 4); t.rotation.y = Math.PI / 4;
      for (const q of [-1, 1]) { boite(.85, 1.05, .1, '#dff4ff', q * 1.25, h * .68, 1.71, m, .04); for (const s of [-1, 1]) boite(.24, 1.1, .1, '#2f6b5a', q * 1.25 + s * .56, h * .68, 1.74, m, .04);
        boite(1.1, .2, .3, '#8a5a3b', q * 1.25, h * .68 - .65, 1.84, m, .05); for (let k = 0; k < 4; k++) boule(.11, k % 2 ? '#e8343f' : '#ffc93a', q * 1.25 - .4 + k * .27, h * .68 - .5, 1.9, m); }
      boite(.9, 1.6, .12, '#8a5a3b', 0, .8, 1.72, m, .08); boule(.06, '#ffc93a', .28, .8, 1.8, m);
    });
    [[-7.6, -4.5, 1], [7.6, -5, 1.1], [-8.4, 4.5, .9], [8.6, 3.6, 1]].forEach(([x, z, s]) => { const a = groupe(x, 0, z, g); a.scale.setScalar(s); cylindre(.24, .36, 1.9, '#8a5a3b', 0, .95, 0, a, 10);
      for (const [bx, by, bz, r, c] of [[0, 2.6, 0, 1.25, '#4fa83d'], [.65, 3.25, .3, .85, '#63bd4a'], [-.7, 3, .1, .75, '#58b344'], [.1, 3.7, -.2, .7, '#72c957']]) boule(r, c, bx, by, bz, a); });
    // Fontaine et lampadaires
    const f = groupe(-7.35, 0, -1.8, g); cylindre(1.05, 1.15, .5, '#c9c4bb', 0, .3, 0, f); cylindre(.9, .9, .06, '#5fc4ea', 0, .54, 0, f); cylindre(.14, .2, 1.2, '#c9c4bb', 0, .9, 0, f, 12); cylindre(.5, .18, .2, '#c9c4bb', 0, 1.5, 0, f); boule(.2, '#8fdcf5', 0, 1.68, 0, f);
    for (const [x, z] of [[-5.2, -5.6], [6.3, -3.8]]) { cylindre(.07, .11, 3.4, '#33304a', x, 1.7, z, g, 10); boule(.26, '#fff2b8', x, 3.55, z, g); cylindre(.05, .3, .18, '#33304a', x, 3.8, z, g, 10); }
  },
  plage(g) {
    sol(g, '#f2dca6'); cylindre(10, 10, .1, '#d8b27a', 0, .02, 1, g, 48); for (let i = -9; i <= 9; i++) { const l = Math.sqrt(96 - i * i) * 2; boite(.92, .03, l, i % 2 ? '#c99a62' : '#d6a970', i, .075, 1, g, .01); }
    // La mer, l'écume, et l'horizon
    boite(150, .06, 60, '#39b6d8', 0, .06, -40, g, .01); boite(150, .07, 26, '#2a93c4', 0, .07, -57, g, .01); boite(150, .09, .7, '#ffffff', 0, .07, -10.2, g, .03); boite(150, .08, .4, '#dff6fb', 0, .07, -11.6, g, .03);
    for (const [x, z, s, p] of [[-8.6, -5.4, 1.1, -1], [-6.6, -7.2, .9, 1], [8.8, -5.6, 1.15, 1], [6.9, -8, .85, -1]]) palmier(g, x, z, s, p);
    for (const [x, z, a, b] of [[-11, -2, '#e8343f', '#fff6ea'], [11.5, -2.5, '#2f86e0', '#fff6ea'], [-3.6, -9, '#ffc93a', '#fff6ea'], [3.8, -9.2, '#f57fae', '#fff6ea'], [10, 3.4, '#5fae2e', '#fff6ea']]) { cylindre(.05, .05, 2.5, '#fff6ea', x, 1.25, z, g, 8); for (let i = 0; i < 8; i++) piece(new THREE.ConeGeometry(1.35, .55, 2, 1, true, i * Math.PI / 4, Math.PI / 4), i % 2 ? a : b, x, 2.6, z, g); boite(.8, .06, 1.9, a, x + 1.1, .13, z + .3, g, .02); }
    // Cabines, phare, château de sable, voiliers
    [['#e8343f', -13], ['#2f86e0', -11.3], ['#ffc93a', -9.6]].forEach(([c, x]) => { for (let i = 0; i < 6; i++) boite(.26, 2.1, 1.4, i % 2 ? '#fff6ea' : c, x - .65 + i * .26, 1.05, -8.4, g, .02); const t = cylindre(.05, 1.25, .8, c, x, 2.5, -8.4, g, 4); t.rotation.y = Math.PI / 4; });
    boule(2.2, '#8a8f9a', 13, .2, -16, g).scale.y = 1; for (let i = 0; i < 5; i++) cylindre(1 - i * .1, 1.1 - i * .1, 1.3, i % 2 ? '#e8343f' : '#fff6ea', 13, 1.6 + i * 1.3, -16, g, 20); cylindre(.6, .6, .8, '#fff2b8', 13, 8.5, -16, g, 16); cylindre(.05, .85, .6, '#e8343f', 13, 9.2, -16, g, 16);
    for (const [x, z, c] of [[-12, -30, '#fff6ea'], [4, -36, '#ff9a5c'], [-2, -27, '#fff6ea']]) { boite(3, .6, 1, '#8a4a2a', x, .4, z, g, .2); cylindre(.06, .06, 4.2, '#5a3a24', x, 2.6, z, g, 8); const v = piece(new THREE.ConeGeometry(1.5, 3.4, 2, 1, true, 0, .1), c, x, 2.7, z, g); v.scale.x = 1; boite(1.3, 2.4, .05, c, x + .75, 2.3, z, g, .02); }
    boite(1.1, .35, 1.1, '#e0c07c', -7.6, .2, 3.8, g, .05); for (const [x, z] of [[-.5, -.5], [.5, -.5], [-.5, .5], [.5, .5]]) { cylindre(.18, .2, .7, '#e8cc8c', -7.6 + x, .45, 3.8 + z, g, 10); cylindre(0, .22, .3, '#d6b26c', -7.6 + x, .95, 3.8 + z, g, 10); }
    for (let i = 0; i < 14; i++) boule(.09, ['#fff6ea', '#f7b8a8', '#e8c98a'][i % 3], Math.cos(i * 1.7) * 11, .05, 1 + Math.sin(i * 1.7) * 11, g).scale.y = .04;
  },
  ville(g) {
    sol(g, '#4a4d5c'); cylindre(10, 10, .12, '#b9bcc9', 0, .02, 1, g, 48); semer(g, 120, 9.4, ['#a9adbc', '#c8cbd6', '#b2b6c4'], .085);
    boite(150, .05, 5, '#33353f', 0, .03, -11.4, g, .01); for (let i = -14; i < 15; i++) boite(1.6, .06, .16, '#ffe08a', i * 3.4, .04, -11.4, g, .01); for (let i = 0; i < 7; i++) boite(.55, .06, 4.2, '#f4f4f8', -9.4 + i * .95, .045, -11.4, g, .01);
    const F = ['#fff2b8', '#cfe6ff', '#2c3350']; [[-17, -19, 5, 15, '#6a7fa8'], [-11.4, -18, 4.6, 10.5, '#c8745c'], [-6.2, -19, 4.6, 17, '#59607a'], [-1.2, -18, 4.4, 12, '#d9c2a0'], [3.6, -19.5, 4.6, 19, '#7a86b8'], [8.6, -18, 4.4, 11, '#a85c5c'], [13.4, -19, 4.8, 16, '#4f6a7a'], [18.6, -18, 4.6, 12, '#c9a46a']].forEach(([x, z, l, h, c], n) => {
      boite(l, h, 4, c, x, h / 2, z, g, .1); boite(l + .2, .3, 4.2, '#2c2f3c', x, h, z, g, .05); const k = Math.floor(h / 1.35); for (let i = 1; i < k; i++) for (let q = 0; q < 4; q++) boite(.62, .8, .06, F[(i * 7 + q * 3 + n) % 3], x - l / 2 + .7 + q * (l - 1.4) / 3, i * 1.35, z + 2.02, g, .01);
      if (n % 3 === 0) { cylindre(.05, .05, 2.4, '#2c2f3c', x, h + 1.3, z, g, 6); boule(.16, '#ff5a4a', x, h + 2.5, z, g); } if (n % 3 === 1) { cylindre(.8, .8, 1.2, '#8a5a3b', x + .6, h + 1, z, g, 14); cylindre(0, .95, .6, '#6a4028', x + .6, h + 1.9, z, g, 14); }
    });
    for (const [x, z] of [[-5.6, -6.4], [6.6, -5.4], [-9.4, 1.5], [9.2, 1]]) lampadaire(g, x, z, '#22242e');
    for (const [x, z] of [[-7.8, -5], [8.2, -7.2]]) { boite(1.5, .55, 1.5, '#7a7f92', x, .3, z, g, .08); cylindre(.16, .22, 1.4, '#6a4a34', x, 1, z, g, 9); for (const [a, b, r] of [[0, 2.2, .95], [.5, 2.7, .6], [-.5, 2.6, .55]]) boule(r, '#4f9a5a', x + a, b, z, g); }
    // Feu tricolore, bouche d'incendie, kiosque, panneau
    cylindre(.06, .08, 3, '#22242e', 7.4, 1.5, -8.4, g, 8); boite(.36, 1, .3, '#22242e', 7.4, 3.2, -8.3, g, .06); ['#ff5a4a', '#ffc93a', '#5fe08a'].forEach((c, i) => boule(.12, c, 7.4, 3.52 - i * .31, -8.14, g));
    cylindre(.17, .2, .6, '#e8343f', -6.4, .35, 4.4, g, 12); boule(.18, '#e8343f', -6.4, .68, 4.4, g); boite(.62, .13, .13, '#ffc93a', -6.4, .48, 4.4, g, .04);
    cylindre(1, 1, 2.2, '#2f6b5a', -9.2, 1.1, -4.6, g, 8); cylindre(.1, 1.35, .7, '#24544a', -9.2, 2.5, -4.6, g, 8); boite(1, .8, .1, '#fff6ea', -9, 1.4, -3.62, g, .03);
  },
};
const faits = {}; let taxis = null, mouettes = null, actuel;
export function poserLieu(id) {
  actuel = id; if (!faits[id]) { const g = groupe(); LIEUX3D[id](g); faits[id] = fondre(g); }
  for (const [k, g] of Object.entries(faits)) g.visible = k === id;
  if (id === 'ville' && !taxis) taxis = [['#ffc21f', 7, -10.4, 1], ['#d9dbe4', 5.5, -12.4, -1], ['#ffc21f', 6.2, -12.4, -1]].map(([c, v, z, q], i) => { const t = groupe(i * 14 - 14, 0, z); boite(2.7, .62, 1.3, c, 0, .55, 0, t, .18); boite(1.5, .55, 1.16, '#2c3350', -.1, 1.02, 0, t, .16); boite(1.3, .1, 1.1, c, -.1, 1.32, 0, t, .04); if (c === '#ffc21f') boite(.5, .2, .24, '#fff6ea', -.1, 1.45, 0, t, .05); for (const x of [-.85, .85]) for (const y of [-.6, .6]) { const w = cylindre(.28, .28, .2, '#1c1d26', x, .28, y, t, 14); w.rotation.x = Math.PI / 2; } fondre(t); t.rotation.y = q < 0 ? Math.PI : 0; t.userData.v = v * q; return t; });
  if (id === 'plage' && !mouettes) mouettes = [0, 1, 2].map((i) => { const m = groupe(0, 7 + i, -9 - i * 3), ailes = [-1, 1].map((q) => { const a = groupe(0, 0, 0, m); boite(.8, .05, .26, '#ffffff', q * .42, 0, 0, a, .02); boite(.22, .055, .2, '#5a6070', q * .82, 0, 0, a, .02); return a; }); boule(.16, '#ffffff', 0, 0, 0, m).scale.set(.13, .13, .34); m.userData = { i, ailes }; return m; });
  taxis?.forEach((t) => { t.visible = id === 'ville'; }); mouettes?.forEach((m) => { m.visible = id === 'plage'; });
}
export function animerLieu(s, dt) {
  if (actuel === 'ville') taxis?.forEach((t) => { t.position.x += t.userData.v * dt; if (Math.abs(t.position.x) > 26) t.position.x = -Math.sign(t.userData.v) * 26; });
  if (actuel === 'plage') mouettes?.forEach((m) => { const a = s * .35 + m.userData.i * 2.1; m.position.x = Math.cos(a) * 9; m.position.z = -11 + Math.sin(a) * 4; m.rotation.y = -a; m.userData.ailes.forEach((l, i) => { l.rotation.z = (i ? 1 : -1) * Math.sin(s * 5 + m.userData.i) * .45; }); });
}

// La descente se joue ailleurs : la place s'efface.
export function montrerLieu(vu) { faits[actuel].visible = vu; taxis?.forEach((t) => { t.visible = vu && actuel === 'ville'; }); mouettes?.forEach((m) => { m.visible = vu && actuel === 'plage'; }); }
