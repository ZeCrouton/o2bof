import { THREE, scene, hemi, soleil, piece, boite, boule, cylindre, tore, gelule, groupe, fondre, detruire } from './base.js';
import { RUBRIQUES } from '../regles/deco.js';
import { OBJETS3D } from './objets.js';

const C = (h) => new THREE.Color(h), cielU = { bas: { value: C('#d0ecf9') }, milieu: { value: C('#8ed0f7') }, haut: { value: C('#4089dc') }, etoiles: { value: 0 }, sombre: { value: 1 } };
// Ciel, lumière et flocons selon l'ambiance choisie.
const AMBIANCES = {
  jour: { ciel: ['#cdedfa', '#8ed0f7', '#4089dc'], brume: '#cfeefb', hemi: ['#ffffff', '#9ab07a', 1.9], soleil: ['#fff3dc', 2.4] },
  couchant: { ciel: ['#ffc27a', '#ff8f6b', '#6a4aa8'], brume: '#ffc79a', hemi: ['#ffd9c2', '#8a6a6a', 1.7], soleil: ['#ff9a4d', 2.7], sombre: .72 },
  nuit: { ciel: ['#43569f', '#22307a', '#0b1138'], brume: '#35468c', hemi: ['#90a4ee', '#3a3f6a', 1.35], soleil: ['#b9c8ff', 1.05], etoiles: 1, sombre: .34, lampes: 1 },
  neige: { ciel: ['#eef4fa', '#cfdeeb', '#9fb6cd'], brume: '#e6eff7', hemi: ['#ffffff', '#c3d0de', 2.2], soleil: ['#f4f8ff', 1.6], sombre: 1.25, flocons: 1 },
};
let flocons, lampes, solM;
function flocon() { const v = document.createElement('canvas'); v.width = v.height = 32; const c = v.getContext('2d'); c.fillStyle = '#ffffff'; c.beginPath(); c.arc(16, 16, 13, 0, 7); c.fill(); return new THREE.CanvasTexture(v); }
export function ambiance(nom) {
  const a = AMBIANCES[nom] ?? AMBIANCES.jour; ['bas', 'milieu', 'haut'].forEach((k, i) => cielU[k].value.set(a.ciel[i])); cielU.etoiles.value = a.etoiles ?? 0; cielU.sombre.value = a.sombre ?? 1;
  scene.fog.color.set(a.brume); hemi.color.set(a.hemi[0]); hemi.groundColor.set(a.hemi[1]); hemi.intensity = a.hemi[2]; soleil.color.set(a.soleil[0]); soleil.intensity = a.soleil[1];
  if (!lampes) { lampes = [[-.9, 3, .6, 14], [3.75, 2, 1, 12], [-4, 3.6, 2.6, 12]].map(([x, y, z, f]) => { const l = new THREE.PointLight('#ffb765', f, 9, 1.4); l.position.set(x, y, z); scene.add(l); return l; }); }
  lampes.forEach((l) => { l.visible = !!a.lampes; }); solM.visible = !!a.flocons;
  if (a.flocons && !flocons) { const n = 420, p = new Float32Array(n * 3); for (let i = 0; i < n; i++) { p[i * 3] = (Math.random() - .5) * 26; p[i * 3 + 1] = Math.random() * 13; p[i * 3 + 2] = Math.random() * 20 - 9; } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(p, 3)); flocons = new THREE.Points(g, new THREE.PointsMaterial({ map: flocon(), alphaTest: .2, color: '#ffffff', size: .17, transparent: true, opacity: .9 })); flocons.frustumCulled = false; scene.add(flocons); }
  if (flocons) flocons.visible = !!a.flocons;
}

export function construireDecor() {
  const ciel = new THREE.Mesh(new THREE.SphereGeometry(200, 24, 16), new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, fog: false,
    vertexShader: 'varying vec3 d; void main(){ d=position; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }',
    uniforms: cielU, fragmentShader: `varying vec3 d; uniform vec3 bas,milieu,haut; uniform float etoiles,sombre; float h(vec2 p){ return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5); }
    void main(){ vec3 n=normalize(d); float e=n.y,a=atan(n.x,-n.z);
      vec3 c=mix(bas,milieu,smoothstep(0.,.22,e)); c=mix(c,haut,smoothstep(.2,.9,e));
      vec2 g=vec2(a*42.,e*42.), id=floor(g), q=fract(g)-.5-(vec2(h(id+3.),h(id+7.))-.5)*.6; c+=etoiles*step(.78,h(id))*smoothstep(.09,.0,length(q))*smoothstep(.08,.25,e);
      float h1=.09+.04*sin(a*5.+1.)+.02*sin(a*11.); float h2=.04+.03*sin(a*7.+4.)+.015*sin(a*17.);
      c=mix(c,vec3(.36,.62,.58)*sombre,smoothstep(.003,-.003,e-h1)); c=mix(c,vec3(.24,.52,.3)*sombre,smoothstep(.003,-.003,e-h2)); gl_FragColor=vec4(c,1.);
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
  // Couche de neige : un tapis blanc sur la place et l'herbe.
  solM = groupe(); const tapis = piece(new THREE.CircleGeometry(60, 40), '#d5dfea', 0, .092, 0, solM); tapis.rotation.x = -Math.PI / 2; tapis.castShadow = false; solM.visible = false;
  return (dt, s = 0) => {
    nuages.forEach((n) => { n.position.x += dt * .5; if (n.position.x > 55) n.position.x = -55; });
    if (flocons?.visible) { const p = flocons.geometry.attributes.position; for (let i = 0; i < p.count; i++) { let y = p.getY(i) - dt * (1 + (i % 5) * .16); if (y < 0) y += 13; p.setY(i, y); p.setX(i, p.getX(i) + Math.sin(s + i) * dt * .25); } p.needsUpdate = true; }
    objets.forEach((o) => o.userData.anime?.(s, dt));
  };
}

function enseigne(p, x, y, z, l, style) {
  const [fond, lettres] = RUBRIQUES.enseigne.modeles[style].c, neon = style === 'rose' || style === 'vert' || style === 'disco';
  const cv = document.createElement('canvas'); cv.width = 512; cv.height = 144; const c = cv.getContext('2d'), t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4;
  const peindre = () => {
    c.shadowBlur = 0; c.fillStyle = fond; c.fillRect(0, 0, 512, 144);
    if (style === 'bois') { c.strokeStyle = 'rgba(58,33,24,.28)'; c.lineWidth = 3; for (let i = 0; i < 9; i++) { c.beginPath(); c.moveTo(0, 8 + i * 17); c.bezierCurveTo(160, i * 17, 330, 20 + i * 16, 512, 8 + i * 17); c.stroke(); } }
    c.strokeStyle = lettres; c.lineWidth = style === 'ardoise' ? 4 : 8; c.strokeRect(10, 10, 492, 124); c.font = '96px "Lilita One"'; c.textAlign = 'center'; c.textBaseline = 'middle';
    if (style === 'disco') ['#ff5f8a', '#ffe45c', '#5dffa0', '#5cc8ff', '#ff9a3c'].forEach((k, i) => { c.fillStyle = c.shadowColor = k; c.shadowBlur = 14; c.fillText('O2bof'[i], 122 + i * 66, 78); });
    else { c.fillStyle = lettres; if (neon) { c.shadowColor = lettres; c.shadowBlur = 26; c.fillText('O2bof', 256, 78); } c.fillText('O2bof', 256, 78); }
    t.needsUpdate = true;
  };
  document.fonts.load('96px "Lilita One"').then(peindre, peindre);
  boite(l + .16, l * .28 + .16, .12, style === 'or' || neon ? lettres : '#7a4a28', x, y, z - .08, p, .05);
  const m = piece(new THREE.PlaneGeometry(l, l * .28), new THREE.MeshBasicMaterial({ map: t }), x, y, z, p); m.userData.libre = true; m.castShadow = false; m.userData.texture = t;
}
function store(p, n, y, z, T) {
  const l = .5; for (let i = 0; i < n; i++) { const c = T[i % T.length], x = (i - (n - 1) / 2) * l; boite(l, .08, 1.15, c, x, y, z, p, .04).rotation.x = .35; boule(.25, c, x, y - .24, z + .52, p).scale.set(.25, .2, .08); }
}
const roue = (p, x, z, r) => { const w = cylindre(r, r, .4, '#2b2640', x, r, z, p); w.rotation.x = Math.PI / 2; const e = cylindre(r * .45, r * .45, .46, '#ffc93a', x, r, z, p); e.rotation.x = Math.PI / 2; };

let vehicule;
let objets = [];
export function poserVehicule(etat, deco = etat.deco) {
  if (vehicule) { vehicule.traverse((o) => o.userData.texture?.dispose()); detruire(vehicule); }
  const g = vehicule = groupe(-.9, 0, -2.8), a = etat.ameliorations, camion = etat.vehicule === 'camion';
  const T = RUBRIQUES.store.modeles[deco.choix.store].c, peint = deco.choix.peinture, V = peint === 'origine' ? (camion ? '#2f6b5a' : '#e8343f') : RUBRIQUES.peinture.modeles[peint].c;
  if (!camion) {
    boite(5, 1.4, 2.2, V, 0, 1.35, 0, g, .4); boite(5.06, .16, 2.26, '#fff6ea', 0, 1.35, 0, g, .08);
    boite(5, .35, 2.2, V, 0, 3.6, 0, g, .17); boite(4.4, .3, 1.9, '#fff6ea', 0, 3.85, 0, g, .15);
    boite(4.6, 1.6, .2, '#7a4030', 0, 2.75, -.95, g); for (const x of [-2.3, 2.3]) boite(.4, 1.6, 2.2, '#fff6ea', x, 2.75, 0, g);
    boite(3.6, .1, .4, '#c98d4e', 0, 2.95, -.7, g, .04); for (let i = 0; i < 6; i++) cylindre(.15, .15, .34, ['#d23a28', '#3f8f2f', '#ffc93a'][i % 3], -1.4 + i * .56, 3.16, -.7, g, 14);
    store(g, 10, 3.36, 1.55, T); boite(5.1, .15, .6, '#c98d4e', 0, 2.12, 1.2, g, .06);
    for (const x of [-1.6, 1.6]) roue(g, x, 1.05, .55); boite(1.3, .14, .14, '#33304a', -3.1, .8, 0, g, .06); enseigne(g, 0, 4.5, .4, 3, deco.choix.enseigne);
  } else {
    boite(5.2, 2.9, 2.5, V, .2, 2.25, 0, g, .3); boite(5.26, .5, 2.56, '#fff6ea', .2, 1.2, 0, g, .12); boite(4.9, .22, 2.3, '#fff6ea', .2, 3.78, 0, g, .1);
    boite(1.9, 2, 2.3, V, -3.1, 1.75, 0, g, .35); boite(.9, .8, 2.34, '#bfe9fa', -3.3, 2.2, 0, g, .12); boite(.1, .85, 1.9, '#bfe9fa', -4.03, 2.2, 0, g, .04);
    for (const z of [-.75, .75]) boule(.2, '#fff2b8', -4.03, 1.2, z, g); boite(.25, .3, 2.4, '#d9dbe4', -4.05, .72, 0, g, .1);
    boite(3.9, 1.45, .12, '#3a2118', .5, 2.65, 1.23, g, .05); boite(3.5, .08, .1, '#c98d4e', .5, 2.85, 1.3, g, .03); for (let i = 0; i < 6; i++) cylindre(.14, .14, .32, ['#d23a28', '#3f8f2f', '#ffc93a'][i % 3], -.9 + i * .56, 3.05, 1.32, g, 14);
    store(g, 9, 3.5, 1.75, T); boite(4.3, .15, .6, '#c98d4e', .4, 1.92, 1.5, g, .06);
    for (const x of [-3, 1.8]) roue(g, x, 1.15, .6); cylindre(.2, .24, .8, '#9a9aae', 2, 4.2, -.5, g, 14); enseigne(g, .2, 4.45, .5, 3.2, deco.choix.enseigne);
  }
  if (a.includes('enseigne')) { const n = 13, l = 5; for (let i = 0; i < n; i++) boule(.1, ['#ffc93a', '#ff6a5a', '#8fdcf5', '#d9f23c'][i % 4], -l / 2 + i * l / (n - 1), 4.02 - Math.sin((i % 4) / 4 * Math.PI) * .16, 1.2, g); }
  if (etat.recettes.includes('fromages')) { cylindre(.32, .32, .22, '#ffd45c', 1.9, camion ? 2.1 : 2.3, 1.25, g); cylindre(.24, .24, .18, '#fff6ea', 1.9, camion ? 2.3 : 2.5, 1.25, g); }
  if (a.includes('parasol')) { const p = groupe(3.1, 0, 4, g); cylindre(.05, .05, 2.8, '#fff6ea', 0, 1.4, 0, p, 10); for (let i = 0; i < 8; i++) { const m = piece(new THREE.ConeGeometry(1.15, .5, 2, 1, true, i * Math.PI / 4, Math.PI / 4), i % 2 ? '#fff6ea' : '#ffb02e', 0, 2.85, 0, p); } boule(.08, '#ffb02e', 0, 3.14, 0, p); }
  fondre(g);
  objets.forEach(detruire); objets = deco.objets.map((id) => OBJETS3D[id]?.({ camion })).filter(Boolean);
  ambiance(deco.choix.ambiance);
}
