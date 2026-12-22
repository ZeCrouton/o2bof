import { THREE, scene, piece, boite, boule, cylindre, tore, groupe, fondre, detruire } from './base.js';

export function construireDecor() {
  const ciel = new THREE.Mesh(new THREE.SphereGeometry(200, 24, 16), new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, fog: false,
    vertexShader: 'varying vec3 d; void main(){ d=position; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }',
    fragmentShader: `varying vec3 d; void main(){ vec3 n=normalize(d); float e=n.y,a=atan(n.x,-n.z);
      vec3 bas=vec3(.62,.86,.96), haut=vec3(.05,.25,.72); vec3 c=mix(bas,vec3(.27,.63,.92),smoothstep(0.,.22,e)); c=mix(c,haut,smoothstep(.2,.9,e));
      float h1=.09+.04*sin(a*5.+1.)+.02*sin(a*11.); float h2=.04+.03*sin(a*7.+4.)+.015*sin(a*17.);
      c=mix(c,vec3(.36,.62,.58),smoothstep(.003,-.003,e-h1)); c=mix(c,vec3(.24,.52,.3),smoothstep(.003,-.003,e-h2)); gl_FragColor=vec4(c,1.);
      #include <colorspace_fragment>
    }` }));
  scene.add(ciel);
  const g = groupe();
  const sol = piece(new THREE.PlaneGeometry(160, 160), '#7fc450', 0, 0, 0, g); sol.rotation.x = -Math.PI / 2;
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
  const f = groupe(-6.3, 0, -1.8, g); cylindre(1.05, 1.15, .5, '#c9c4bb', 0, .3, 0, f); cylindre(.9, .9, .06, '#5fc4ea', 0, .54, 0, f); cylindre(.14, .2, 1.2, '#c9c4bb', 0, .9, 0, f, 12); cylindre(.5, .18, .2, '#c9c4bb', 0, 1.5, 0, f); boule(.2, '#8fdcf5', 0, 1.68, 0, f);
  for (const [x, z] of [[-5.2, -5.6], [6.3, -3.8]]) { cylindre(.07, .11, 3.4, '#33304a', x, 1.7, z, g, 10); boule(.26, '#fff2b8', x, 3.55, z, g); cylindre(.05, .3, .18, '#33304a', x, 3.8, z, g, 10); }
  fondre(g);
  const nuages = [[-16, 21, -50], [10, 25, -58], [30, 20, -46]].map(([x, y, z]) => { const n = groupe(x, y, z); for (const [a, b, r] of [[0, 0, 3], [3, -.4, 2.2], [-3, -.5, 2], [1.2, 1.2, 2.2]]) boule(r, '#ffffff', a, b, 0, n); return fondre(n); });
  nuages.forEach((n) => { n.children[0].castShadow = false; });
  return (dt) => nuages.forEach((n) => { n.position.x += dt * .5; if (n.position.x > 55) n.position.x = -55; });
}

function enseigne(p, x, y, z, l) {
  const cv = document.createElement('canvas'); cv.width = 512; cv.height = 144; const c = cv.getContext('2d'), t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4;
  const peindre = () => { c.fillStyle = '#241a4d'; c.fillRect(0, 0, 512, 144); c.strokeStyle = '#ffc93a'; c.lineWidth = 8; c.strokeRect(10, 10, 492, 124); c.fillStyle = '#ffc93a'; c.font = '96px "Lilita One"'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('O2bof', 256, 78); t.needsUpdate = true; };
  document.fonts.load('96px "Lilita One"').then(peindre, peindre);
  boite(l + .16, l * .28 + .16, .12, '#ffc93a', x, y, z - .08, p, .05);
  const m = piece(new THREE.PlaneGeometry(l, l * .28), new THREE.MeshBasicMaterial({ map: t }), x, y, z, p); m.userData.libre = true; m.castShadow = false;
}
function store(p, n, y, z) {
  const l = .5; for (let i = 0; i < n; i++) { const c = i % 2 ? '#fff6ea' : '#e8343f', x = (i - (n - 1) / 2) * l; boite(l, .08, 1.15, c, x, y, z, p, .04).rotation.x = .35; boule(.25, c, x, y - .24, z + .52, p).scale.set(.25, .2, .08); }
}
const roue = (p, x, z, r) => { const w = cylindre(r, r, .4, '#2b2640', x, r, z, p); w.rotation.x = Math.PI / 2; const e = cylindre(r * .45, r * .45, .46, '#ffc93a', x, r, z, p); e.rotation.x = Math.PI / 2; };

let vehicule;
export function poserVehicule(etat) {
  if (vehicule) detruire(vehicule);
  const g = vehicule = groupe(-.9, 0, -2.8), a = etat.ameliorations, camion = etat.vehicule === 'camion';
  if (!camion) {
    boite(5, 1.4, 2.2, '#e8343f', 0, 1.35, 0, g, .4); boite(5.06, .16, 2.26, '#fff6ea', 0, 1.35, 0, g, .08);
    boite(5, .35, 2.2, '#e8343f', 0, 3.6, 0, g, .17); boite(4.4, .3, 1.9, '#fff6ea', 0, 3.85, 0, g, .15);
    boite(4.6, 1.6, .2, '#7a4030', 0, 2.75, -.95, g); for (const x of [-2.3, 2.3]) boite(.4, 1.6, 2.2, '#fff6ea', x, 2.75, 0, g);
    boite(3.6, .1, .4, '#c98d4e', 0, 2.95, -.7, g, .04); for (let i = 0; i < 6; i++) cylindre(.15, .15, .34, ['#d23a28', '#3f8f2f', '#ffc93a'][i % 3], -1.4 + i * .56, 3.16, -.7, g, 14);
    store(g, 10, 3.36, 1.55); boite(5.1, .15, .6, '#c98d4e', 0, 2.12, 1.2, g, .06);
    for (const x of [-1.6, 1.6]) roue(g, x, 1.05, .55); boite(1.3, .14, .14, '#33304a', -3.1, .8, 0, g, .06); enseigne(g, 0, 4.5, .4, 3);
  } else {
    boite(5.2, 2.9, 2.5, '#2f6b5a', .2, 2.25, 0, g, .3); boite(5.26, .5, 2.56, '#fff6ea', .2, 1.2, 0, g, .12); boite(4.9, .22, 2.3, '#fff6ea', .2, 3.78, 0, g, .1);
    boite(1.9, 2, 2.3, '#2f6b5a', -3.1, 1.75, 0, g, .35); boite(.9, .8, 2.34, '#bfe9fa', -3.3, 2.2, 0, g, .12); boite(.1, .85, 1.9, '#bfe9fa', -4.03, 2.2, 0, g, .04);
    for (const z of [-.75, .75]) boule(.2, '#fff2b8', -4.03, 1.2, z, g); boite(.25, .3, 2.4, '#d9dbe4', -4.05, .72, 0, g, .1);
    boite(3.9, 1.45, .12, '#3a2118', .5, 2.65, 1.23, g, .05); boite(3.5, .08, .1, '#c98d4e', .5, 2.85, 1.3, g, .03); for (let i = 0; i < 6; i++) cylindre(.14, .14, .32, ['#d23a28', '#3f8f2f', '#ffc93a'][i % 3], -.9 + i * .56, 3.05, 1.32, g, 14);
    store(g, 9, 3.5, 1.75); boite(4.3, .15, .6, '#c98d4e', .4, 1.92, 1.5, g, .06);
    for (const x of [-3, 1.8]) roue(g, x, 1.15, .6); cylindre(.2, .24, .8, '#9a9aae', 2, 4.2, -.5, g, 14); enseigne(g, .2, 4.45, .5, 3.2);
  }
  if (a.includes('enseigne')) { const n = 13, l = 5; for (let i = 0; i < n; i++) boule(.1, ['#ffc93a', '#ff6a5a', '#8fdcf5', '#d9f23c'][i % 4], -l / 2 + i * l / (n - 1), 4.02 - Math.sin((i % 4) / 4 * Math.PI) * .16, 1.2, g); }
  if (a.includes('fromages')) { cylindre(.32, .32, .22, '#ffd45c', 1.9, camion ? 2.1 : 2.3, 1.25, g); cylindre(.24, .24, .18, '#fff6ea', 1.9, camion ? 2.3 : 2.5, 1.25, g); }
  if (a.includes('parasol')) { const p = groupe(3.1, 0, 4, g); cylindre(.05, .05, 2.8, '#fff6ea', 0, 1.4, 0, p, 10); for (let i = 0; i < 8; i++) { const m = piece(new THREE.ConeGeometry(1.15, .5, 2, 1, true, i * Math.PI / 4, Math.PI / 4), i % 2 ? '#fff6ea' : '#ffb02e', 0, 2.85, 0, p); } boule(.08, '#ffb02e', 0, 3.14, 0, p); }
  if (a.includes('balai')) { const b = groupe(-3.1, 0, 1.6, g); b.rotation.z = .16; cylindre(.05, .05, 2, '#c98d4e', 0, 1.3, 0, b, 8); boite(.6, .35, .2, '#ffc93a', 0, .25, 0, b, .06); }
  fondre(g);
}
