// Le décor des journées pas comme les autres : on doit voir tout de suite que ce n'est pas un jour ordinaire.
import { THREE, groupe, boite, boule, cylindre, tore, piece, fondre, detruire } from './base.js';
import { corps } from './persos.js';
import { reculer } from './livreurs.js';

let decor = null, pose = null, bougent = [];
function pancarte(texte, fond, encre, l, x, y, z, p) {
  const v = document.createElement('canvas'); v.width = 512; v.height = 128; const c = v.getContext('2d');
  c.fillStyle = fond; c.fillRect(0, 0, 512, 128); c.strokeStyle = encre; c.lineWidth = 8; c.strokeRect(10, 10, 492, 108); c.fillStyle = encre; c.font = '80px "Lilita One", sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(texte, 256, 68);
  const t = new THREE.CanvasTexture(v); t.colorSpace = THREE.SRGBColorSpace;
  const m = piece(new THREE.PlaneGeometry(l, l / 4), new THREE.MeshBasicMaterial({ map: t }), x, y, z, p); m.userData.libre = true; m.castShadow = false; return m;
}
const fanions = (g, couleurs, y, z) => { for (let i = 0; i < 17; i++) { const x = -4 + i * .5, creux = Math.sin((i % 8.5) / 8.5 * Math.PI) * .25, f = piece(new THREE.ConeGeometry(.17, .36, 3), couleurs[i % couleurs.length], x, y - creux, z, g); f.rotation.x = Math.PI; boite(.52, .025, .025, '#fff6ea', x, y + .19 - creux, z, g, .01); } };
const ballons = (g, x, y, z) => ['#e8343f', '#ffc93a', '#2f86e0'].forEach((c, i) => { const b = groupe(x + (i - 1) * .34, y + (i === 1 ? .3 : 0), z, g); boule(.24, c, 0, 0, 0, b).scale.y *= 1.2; cylindre(.008, .008, .9, '#fff6ea', 0, -.7, 0, b, 6); bougent.push(b); });

const DECORS = {
  noce(g) {
    fanions(g, ['#ffffff', '#f7c3da'], 5.9, 1.2);
    for (let i = 0; i <= 10; i++) { const a = Math.PI * i / 10; boule(.2, i % 2 ? '#ffffff' : '#f57fae', 1.9 + Math.cos(a) * .9, 1.7 + Math.sin(a) * 1.1, 4.9, g); } for (const q of [-1, 1]) cylindre(.07, .07, 1.7, '#4fa84a', 1.9 + q * .9, .85, 4.9, g);
    for (const [x, robe, voile] of [[1.6, '#ffffff', true], [2.2, '#2b2640', false]]) { const p = groupe(x, 0, 4.9, g); p.scale.setScalar(.72); cylindre(.28, voile ? .55 : .3, 1, robe, 0, .5, 0, p); boule(.34, '#f2c29a', 0, 1.35, 0, p); if (voile) boule(.38, '#ffffff', 0, 1.5, -.1, p); else cylindre(.22, .22, .34, '#1d1a26', 0, 1.78, 0, p); for (const q of [-1, 1]) boule(.04, '#241a4d', q * .12, 1.38, .31, p); }
  },
  fete(g) {
    fanions(g, ['#e8343f', '#ffc93a', '#2f86e0', '#5fae2e'], 5.9, 1.2); ballons(g, -2.6, 4.9, 1); ballons(g, 2.6, 4.9, 1);
    const r = groupe(-2.6, 4.2, -6, g); tore(1.7, .08, '#f57fae', 0, 0, 0, r); for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4; boite(.05, 1.7, .05, '#fff6ea', Math.sin(a) * .85, Math.cos(a) * .85, 0, r, .01).rotation.z = -a; boule(.24, ['#ffc93a', '#2f86e0'][i % 2], Math.sin(a) * 1.7, Math.cos(a) * 1.7, .1, r); } r.userData.roue = true; bougent.push(r);
    boite(.18, 4.4, .18, '#9a9aae', -2.6, 2, -6.1, g, .02);
  },
  concours(g) {
    fanions(g, ['#e0b04a', '#3b1470'], 5.9, 1.2);
    const t = groupe(1.9, 0, 5, g); boite(1.7, .12, .7, '#3b1470', 0, .9, 0, t, .03); boite(1.6, .8, .06, '#5a2a9a', 0, .46, .32, t, .02); pancarte('JURY', '#e0b04a', '#3b1470', 1.1, 0, .55, .37, t);
    for (const x of [-.5, .1, .6]) { const p = groupe(x, 0, -.35, t); cylindre(.2, .26, 1, '#2b2640', 0, .6, 0, p); boule(.24, '#f2c29a', 0, 1.32, 0, p); for (const q of [-1, 1]) boule(.03, '#241a4d', q * .09, 1.36, .22, p); }
    cylindre(.06, .14, .28, '#e0b04a', .25, 1.1, .05, t); boule(.17, '#ffc93a', .25, 1.34, .05, t);
  },
  tonio(g) {
    const c = groupe(2.05, 0, 5, g); c.rotation.y = -.12;
    boite(1.9, 1.05, .9, '#0f7a3f', 0, .85, 0, c, .12); boite(1.3, .5, .05, '#173d2a', -.1, .98, .46, c, .03); boite(1.5, .08, .35, '#f4f4ec', -.1, .7, .55, c, .03);
    for (let i = 0; i < 6; i++) boite(.25, .06, .45, i % 2 ? '#ffffff' : '#0f7a3f', -.73 + i * .25, 1.36, .62, c, .02).rotation.x = .35;
    for (const x of [-.6, .6]) { const r = cylindre(.26, .26, .16, '#241a4d', x, .28, .42, c, 20); r.rotation.x = Math.PI / 2; }
    pancarte('TONIO', '#ffd23f', '#0f7a3f', 1.6, 0, 1.75, .3, c);
    const p = corps('#e8e4f0', '#e8b48a', c); p.position.set(-1.35, 0, .2); p.scale.setScalar(.62); boule(.4, '#1d1a26', 0, 2.2, -.05, p).scale.y *= .5; boite(.46, .1, .1, '#1d1a26', 0, 1.72, .4, p, .04);
    p.userData.tonio = true; bougent.push(p);
  },
};
export function decorer(id) {
  if (id === pose) return; pose = id; reculer(DECORS[id] && id !== 'fete' ? .8 : 0); bougent = []; if (decor) { decor.traverse((o) => { if (o.material?.map) { o.material.map.dispose(); o.material.dispose(); o.geometry.dispose(); } }); detruire(decor); decor = null; }
  if (DECORS[id]) { decor = groupe(); DECORS[id](decor); }
}
export function animerSpeciale(s) {
  for (const [i, o] of bougent.entries()) { if (o.userData.roue) o.rotation.z = s * .5; else if (o.userData.tonio) { o.rotation.y = Math.sin(s * .9) * .4; o.userData.bras?.forEach((b, k) => { b.rotation.x = k ? Math.sin(s * 3) * .3 - 2 : 0; }); } else o.position.y += Math.sin(s * 1.6 + i) * .0015; }
}
