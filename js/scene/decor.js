import { THREE, scene, hemi, soleil, piece, boite, boule, cylindre, tore, gelule, groupe, fondre, detruire, rond } from './base.js';
import { RUBRIQUES } from '../regles/deco.js';
import { OBJETS3D } from './objets.js';
import { poserLieu, animerLieu } from './lieux.js';

const C = (h) => new THREE.Color(h), cielU = { bas: { value: C('#d0ecf9') }, milieu: { value: C('#8ed0f7') }, haut: { value: C('#4089dc') }, etoiles: { value: 0 }, sombre: { value: 1 } };
// Ciel, lumière et flocons selon l'ambiance choisie.
const AMBIANCES = {
  jour: { ciel: ['#cdedfa', '#8ed0f7', '#4089dc'], brume: '#cfeefb', hemi: ['#ffffff', '#9ab07a', 1.9], soleil: ['#fff3dc', 2.4] },
  couchant: { ciel: ['#ffc27a', '#ff8f6b', '#6a4aa8'], brume: '#ffc79a', hemi: ['#ffd9c2', '#8a6a6a', 1.7], soleil: ['#ff9a4d', 2.7], sombre: .72 },
  nuit: { ciel: ['#43569f', '#22307a', '#0b1138'], brume: '#35468c', hemi: ['#90a4ee', '#3a3f6a', 1.35], soleil: ['#b9c8ff', 1.05], etoiles: 1, sombre: .34, lampes: 1 },
  aurore: { ciel: ['#ffe2dc', '#f7c6d6', '#8fb4ee'], brume: '#fbe0de', hemi: ['#ffeef0', '#9aa07a', 1.8], soleil: ['#ffd9b8', 2.1], sombre: .92 },
  automne: { ciel: ['#f6e3bd', '#e5cfa8', '#a8b8c4'], brume: '#efdcb6', hemi: ['#fff0d8', '#a5824a', 1.8], soleil: ['#ffd08a', 2.2], sombre: .85, flocons: ['#d9702a', .3] },
  cerisiers: { ciel: ['#ffeaf1', '#cfe6f8', '#86bdea'], brume: '#fdeaf0', hemi: ['#ffffff', '#a8b88a', 1.95], soleil: ['#fff1e6', 2.3], flocons: ['#ffb3cc', .24] },
  pluie: { ciel: ['#b7c4cf', '#8b9cac', '#5d6e82'], brume: '#aebcc8', hemi: ['#dde6f0', '#7f8a8a', 1.7], soleil: ['#d5e0ec', .9], sombre: .7, gouttes: 1 },
  neige: { ciel: ['#eef4fa', '#cfdeeb', '#9fb6cd'], brume: '#e6eff7', hemi: ['#ffffff', '#c3d0de', 2.2], soleil: ['#f4f8ff', 1.6], sombre: 1.25, flocons: ['#ffffff', .17], tapis: 1 },
};
// Vers l'espace, de 0 (la place) à 1 (la Lune).
let duJour = 'jour'; const ESPACE = ['#33407c', '#141d4d', '#050818'].map(C), melange = C('#000');
export function altitudeCiel(u) { const a = AMBIANCES[duJour] ?? AMBIANCES.jour; ['bas', 'milieu', 'haut'].forEach((k, i) => cielU[k].value.copy(melange.set(a.ciel[i])).lerp(ESPACE[i], u)); cielU.etoiles.value = Math.max(a.etoiles ?? 0, u); }
let flocons, gouttes, lampes, solM;
function flocon() { const v = document.createElement('canvas'); v.width = v.height = 32; const c = v.getContext('2d'); c.fillStyle = '#ffffff'; c.beginPath(); c.arc(16, 16, 13, 0, 7); c.fill(); return new THREE.CanvasTexture(v); }
export function ambiance(nom) {
  duJour = nom; const a = AMBIANCES[nom] ?? AMBIANCES.jour; ['bas', 'milieu', 'haut'].forEach((k, i) => cielU[k].value.set(a.ciel[i])); cielU.etoiles.value = a.etoiles ?? 0; cielU.sombre.value = a.sombre ?? 1;
  scene.fog.color.set(a.brume); hemi.color.set(a.hemi[0]); hemi.groundColor.set(a.hemi[1]); hemi.intensity = a.hemi[2]; soleil.color.set(a.soleil[0]); soleil.intensity = a.soleil[1];
  if (!lampes) { lampes = [[-.9, 3, .6, 14], [3.75, 2, 1, 12], [-4, 3.6, 2.6, 12]].map(([x, y, z, f]) => { const l = new THREE.PointLight('#ffb765', f, 9, 1.4); l.position.set(x, y, z); scene.add(l); return l; }); }
  lampes.forEach((l) => { l.visible = !!a.lampes; }); solM.visible = !!a.tapis;
  if (a.flocons && !flocons) { const n = 420, p = new Float32Array(n * 3); for (let i = 0; i < n; i++) { p[i * 3] = (Math.random() - .5) * 26; p[i * 3 + 1] = Math.random() * 13; p[i * 3 + 2] = Math.random() * 20 - 9; } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(p, 3)); flocons = new THREE.Points(g, new THREE.PointsMaterial({ map: flocon(), alphaTest: .2, color: '#ffffff', size: .17, transparent: true, opacity: .9 })); flocons.frustumCulled = false; scene.add(flocons); }
  if (flocons) { flocons.visible = !!a.flocons; if (a.flocons) { flocons.material.color.set(a.flocons[0]); flocons.material.size = a.flocons[1]; } }
  if (a.gouttes && !gouttes) { const n = 260, p = new Float32Array(n * 6); for (let i = 0; i < n; i++) { const x = (Math.random() - .5) * 24, y = Math.random() * 12, z = Math.random() * 18 - 8; p.set([x, y, z, x - .06, y + .55, z], i * 6); } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(p, 3)); gouttes = new THREE.LineSegments(g, new THREE.LineBasicMaterial({ color: '#dbe9f7', transparent: true, opacity: .55 })); gouttes.frustumCulled = false; scene.add(gouttes); }
  if (gouttes) gouttes.visible = !!a.gouttes;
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
  ciel.renderOrder = 1; scene.add(ciel); // après le décor : seul le ciel visible est calculé
  const nuages = [[-16, 21, -50], [10, 25, -58], [30, 20, -46]].map(([x, y, z]) => { const n = groupe(x, y, z); for (const [a, b, r] of [[0, 0, 3], [3, -.4, 2.2], [-3, -.5, 2], [1.2, 1.2, 2.2]]) boule(r, '#ffffff', a, b, 0, n); return fondre(n); });
  nuages.forEach((n) => { n.children[0].castShadow = false; });
  // Couche de neige : un tapis blanc sur la place et l'herbe.
  solM = groupe(); const tapis = piece(new THREE.CircleGeometry(10.5, 40), '#d5dfea', 0, .092, 0, solM); tapis.rotation.x = -Math.PI / 2; tapis.castShadow = false; solM.visible = false;
  return (dt, s = 0) => {
    nuages.forEach((n) => { n.position.x += dt * .5; if (n.position.x > 55) n.position.x = -55; });
    if (flocons?.visible) { const p = flocons.geometry.attributes.position; for (let i = 0; i < p.count; i++) { let y = p.getY(i) - dt * (1 + (i % 5) * .16); if (y < 0) y += 13; p.setY(i, y); p.setX(i, p.getX(i) + Math.sin(s + i) * dt * .25); } p.needsUpdate = true; }
    if (gouttes?.visible) { const p = gouttes.geometry.attributes.position; for (let i = 0; i < p.count; i += 2) { let y = p.getY(i) - dt * 13; if (y < 0) y += 12; p.setY(i, y); p.setY(i + 1, y + .55); } p.needsUpdate = true; }
    animerLieu(s, dt);
    objets.forEach((o) => o.userData.anime?.(s, dt));
  };
}

function enseigne(p, x, y, z, l, style) {
  const [fond, lettres] = RUBRIQUES.enseigne.modeles[style].c, neon = ['rose', 'vert', 'bleu', 'feu', 'disco', 'arcade'].includes(style);
  const cv = document.createElement('canvas'); cv.width = 512; cv.height = 144; const c = cv.getContext('2d'), t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4;
  const peindre = () => {
    c.shadowBlur = 0; c.fillStyle = fond; c.fillRect(0, 0, 512, 144);
    if (style === 'bois') { c.strokeStyle = 'rgba(58,33,24,.28)'; c.lineWidth = 3; for (let i = 0; i < 9; i++) { c.beginPath(); c.moveTo(0, 8 + i * 17); c.bezierCurveTo(160, i * 17, 330, 20 + i * 16, 512, 8 + i * 17); c.stroke(); } }
    if (style === 'marbre') { c.strokeStyle = 'rgba(120,116,135,.35)'; for (let i = 0; i < 7; i++) { c.lineWidth = 1 + i % 3 * 2; c.beginPath(); c.moveTo(i * 90 - 60, 0); c.bezierCurveTo(i * 90 + 20, 50, i * 90 - 50, 90, i * 90 + 60, 144); c.stroke(); } }
    c.strokeStyle = lettres; c.lineWidth = style === 'ardoise' ? 4 : 8; c.strokeRect(10, 10, 492, 124); c.font = '96px "Lilita One"'; c.textAlign = 'center'; c.textBaseline = 'middle';
    if (style === 'disco') ['#ff5f8a', '#ffe45c', '#5dffa0', '#5cc8ff', '#ff9a3c'].forEach((k, i) => { c.fillStyle = c.shadowColor = k; c.shadowBlur = 14; c.fillText('O2bof'[i], 122 + i * 66, 78); });
    else { c.fillStyle = lettres; if (style === 'feu') { const d = c.createLinearGradient(0, 40, 0, 116); d.addColorStop(0, '#ffe45c'); d.addColorStop(.55, '#ff9a1f'); d.addColorStop(1, '#ff4a1f'); c.fillStyle = d; } if (neon) { c.shadowColor = lettres; c.shadowBlur = 26; c.fillText('O2bof', 256, 78); } c.fillText('O2bof', 256, 78); }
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

const PARASOL = [2.35, 0, 2.5];
const forme = (pts) => { const f = new THREE.Shape(); f.moveTo(...pts[0]); pts.slice(1).forEach((p) => p.length > 2 ? f.bezierCurveTo(...p) : f.lineTo(...p)); return new THREE.ShapeGeometry(f, 5); };
const FORMES = {
  etoiles: () => forme(Array.from({ length: 10 }, (_, i) => { const a = i * Math.PI / 5 + Math.PI / 2, r = i % 2 ? .22 : .5; return [Math.cos(a) * r, Math.sin(a) * r]; })),
  coeurs: () => forme([[0, -.48], [-.75, .05, -.45, .62, 0, .25], [.45, .62, .75, .05, 0, -.48]]),
  flammes: () => forme([[-.5, -.5], [-.6, .1, -.2, .1, -.28, .75], [.1, .5, .05, .1, .12, .1], [.2, .3, .16, .4, .22, .5], [.6, .1, .55, -.2, .5, -.5]]),
  brasier: () => forme([[-.5, -.5], [-.6, .1, -.2, .1, -.28, .75], [.1, .5, .05, .1, .12, .1], [.2, .3, .16, .4, .22, .5], [.6, .1, .55, -.2, .5, -.5]]),
};
// Le motif suit une bande sur le flanc, et décore aussi la cabine.
function peindreMotif(g, id, { x: [x0, x1], l, z, cabine }) {
  if (id === 'rien') return; const C = RUBRIQUES.motif.modeles[id].c, plat = (geo, c, x, y, t, dz = 0) => { const m = piece(geo, c, x, y, z + dz, g); m.scale.set(t, t, 1); m.castShadow = false; return m; };
  const poser = (x, y, t, i) => {
    if (id === 'pois') plat(new THREE.CircleGeometry(.4, 20), C[0], x, y, t);
    else if (id === 'rayures') plat(new THREE.PlaneGeometry(.42, 1.15), C[0], x, y, t).rotation.z = -.35;
    else if (id === 'damier') for (const [a, b, c] of [[-.25, .25, 0], [.25, .25, 1], [-.25, -.25, 1], [.25, -.25, 0]]) plat(new THREE.PlaneGeometry(.5, .5), C[c], x + a * t, y + b * t, t);
    else if (id === 'fleurs') { for (let k = 0; k < 5; k++) plat(new THREE.CircleGeometry(.2, 12), C[0], x + Math.cos(k * 1.257 + i) * .27 * t, y + Math.sin(k * 1.257 + i) * .27 * t, t); plat(new THREE.CircleGeometry(.17, 12), C[1], x, y, t, .01); }
    else { const e = id === 'etoiles' && i % 2 ? .7 : 1; plat(FORMES[id](), C[0], x, y, t * e); if (id === 'flammes' || id === 'brasier') plat(FORMES[id](), C[1], x, y - t * .16, t * .6, .01); }
  };
  for (const [y, t] of l) { const n = Math.round((x1 - x0) / (id === 'damier' ? t : t * 1.45)); for (let i = 0; i <= n; i++) poser(x0 + (x1 - x0) * i / n, y, t * 1.02, i); if (cabine) for (const q of [-.45, .1]) poser(cabine + q, y, t, q > 0 ? 1 : 0); }
}
let vehicule;
export const leVehicule = () => vehicule;
export const rangerTapis = () => { solM.visible = false; };
let objets = [];
// Pendant la fête : le véhicule roule, ses accessoires au sol attendent qu'il soit garé.
export function glisser(x, pique = 0) { if (!vehicule) return; vehicule.position.x = -.9 + x; vehicule.rotation.z = pique; objets.forEach((o) => { o.visible = !x; }); }
// meteo : remplace l'ambiance choisie le temps d'une journée (pluie).
export function poserVehicule(etat, deco = etat.deco, meteo = null) {
  if (vehicule) { vehicule.traverse((o) => o.userData.texture?.dispose()); detruire(vehicule); }
  const g = vehicule = groupe(-.9, 0, -2.8), a = etat.ameliorations, camion = etat.vehicule !== 'roulotte', gros = etat.vehicule === 'gros', luxe = etat.vehicule === 'luxe';
  poserLieu(etat.lieu);
  const T = RUBRIQUES.store.modeles[deco.choix.store].c, peint = deco.choix.peinture, V = peint === 'origine' ? (luxe ? '#241f3d' : gros ? '#c8432f' : camion ? '#2f6b5a' : '#e8343f') : RUBRIQUES.peinture.modeles[peint].c;
  if (!camion) {
    boite(5, 1.4, 2.2, V, 0, 1.35, 0, g, .4); boite(5.06, .16, 2.26, '#fff6ea', 0, 1.35, 0, g, .08);
    boite(5, .35, 2.2, V, 0, 3.6, 0, g, .17); boite(4.4, .3, 1.9, '#fff6ea', 0, 3.85, 0, g, .15);
    boite(4.6, 1.6, .2, '#7a4030', 0, 2.75, -.95, g); for (const x of [-2.3, 2.3]) boite(.4, 1.6, 2.2, '#fff6ea', x, 2.75, 0, g);
    boite(3.6, .1, .4, '#c98d4e', 0, 2.95, -.7, g, .04); for (let i = 0; i < 6; i++) cylindre(.15, .15, .34, ['#d23a28', '#3f8f2f', '#ffc93a'][i % 3], -1.4 + i * .56, 3.16, -.7, g, 14);
    store(g, 10, 3.36, 1.55, T); boite(5.1, .15, .6, '#c98d4e', 0, 2.12, 1.2, g, .06);
    for (const x of [-1.6, 1.6]) roue(g, x, 1.05, .55); boite(1.3, .14, .14, '#33304a', -3.1, .8, 0, g, .06); enseigne(g, 0, 4.5, .4, 3, deco.choix.enseigne);
  } else if (gros || luxe) {
    // Deux grands camions sur la même base : le gros a une cheminée et un étal, le luxe une terrasse, des chromes et du néon.
    const or = luxe ? '#e0b04a' : '#fff6ea', W = 6.3;
    boite(W, 3.1, 2.6, V, -.1, 2.35, 0, g, .34); boite(W + .06, .2, 2.66, or, -.1, 1.25, 0, g, .08); boite(W + .06, .14, 2.66, or, -.1, 3.62, 0, g, .06); boite(W - .3, .24, 2.4, '#fff6ea', -.1, 3.98, 0, g, .1);
    boite(1.8, 2.2, 2.4, V, -3.95, 1.85, 0, g, .4); boite(.95, .95, 2.44, luxe ? '#3a4a6a' : '#bfe9fa', -4.12, 2.32, 0, g, .14); boite(.1, 1, 2, luxe ? '#3a4a6a' : '#bfe9fa', -4.84, 2.32, 0, g, .04);
    for (const z of [-.8, .8]) { boule(.22, '#fff2b8', -4.84, 1.3, z, g); if (luxe) tore(.24, .04, or, -4.88, 1.3, z, g).rotation.y = Math.PI / 2; } boite(.28, .32, 2.5, luxe ? or : '#d9dbe4', -4.86, .78, 0, g, .1); if (luxe) for (let i = 0; i < 5; i++) boite(.06, .5, .1, or, -4.9, 1.35, -.42 + i * .21, g, .03);
    boite(4.5, 1.5, .12, '#3a2118', .35, 2.72, 1.28, g, .05); boite(4.1, .08, .1, '#c98d4e', .35, 2.92, 1.35, g, .03); for (let i = 0; i < 7; i++) cylindre(.14, .14, .32, ['#d23a28', '#3f8f2f', '#ffc93a', '#8a5a3b'][i % 4], -1.35 + i * .56, 3.12, 1.37, g, 14);
    store(g, 11, 3.62, 1.85, T); boite(5.3, .16, .62, luxe ? '#f4f1ea' : '#c98d4e', .35, 1.96, 1.55, g, .06); if (luxe) boite(5.34, .05, .66, or, .35, 1.86, 1.55, g, .02);
    for (const x of [-3.7, 1.1, 2.2]) roue(g, x, 1.2, .62); enseigne(g, .1, 4.75, .6, 3.8, deco.choix.enseigne);
    if (gros) { for (const x of [-2.6, 2.4]) { cylindre(.2, .24, .9, '#9a9aae', x, 4.5, -.6, g, 14); cylindre(.3, .22, .14, '#7a7a8e', x, 5, -.6, g, 14); } for (let i = 0; i < 4; i++) { boite(.62, .4, .5, '#c98d4e', 3.2 - (i % 2) * .05, .3 + Math.floor(i / 2) * .44, 1.1 + (i % 2) * .62, g, .04); for (let k = 0; k < 4; k++) boule(.11, ['#d23a28', '#5fae2e', '#ffc93a', '#f0a020'][i], 3 + (k % 2) * .24, .54 + Math.floor(i / 2) * .44, 1 + (i % 2) * .62 + Math.floor(k / 2) * .22, g); } }
    else { // La terrasse
      for (let i = 0; i < 8; i++) cylindre(.03, .03, .55, or, -3 + i * .83, 4.36, -1.1, g, 8); boite(5.95, .06, .06, or, -.1, 4.64, -1.1, g, .02);
      const n = piece(new THREE.PlaneGeometry(W - .2, .1), new THREE.MeshBasicMaterial({ color: RUBRIQUES.enseigne.modeles[deco.choix.enseigne].c[1] }), -.1, .72, 1.34, g); n.userData.libre = true; n.castShadow = false;
      for (const q of [-1, 1]) { cylindre(.05, .05, 1.5, or, q * 2.55, 4.8, -.5, g, 8); for (let i = 0; i < 8; i++) piece(new THREE.ConeGeometry(.85, .4, 2, 1, true, i * Math.PI / 4, Math.PI / 4), T[i % T.length], q * 2.55, 5.6, -.5, g); }
    }  } else {
    boite(5.2, 2.9, 2.5, V, .2, 2.25, 0, g, .3); boite(5.26, .5, 2.56, '#fff6ea', .2, 1.2, 0, g, .12); boite(4.9, .22, 2.3, '#fff6ea', .2, 3.78, 0, g, .1);
    boite(1.9, 2, 2.3, V, -3.1, 1.75, 0, g, .35); boite(.9, .8, 2.34, '#bfe9fa', -3.3, 2.2, 0, g, .12); boite(.1, .85, 1.9, '#bfe9fa', -4.03, 2.2, 0, g, .04);
    for (const z of [-.75, .75]) boule(.2, '#fff2b8', -4.03, 1.2, z, g); boite(.25, .3, 2.4, '#d9dbe4', -4.05, .72, 0, g, .1);
    boite(3.9, 1.45, .12, '#3a2118', .5, 2.65, 1.23, g, .05); boite(3.5, .08, .1, '#c98d4e', .5, 2.85, 1.3, g, .03); for (let i = 0; i < 6; i++) cylindre(.14, .14, .32, ['#d23a28', '#3f8f2f', '#ffc93a'][i % 3], -.9 + i * .56, 3.05, 1.32, g, 14);
    store(g, 9, 3.5, 1.75, T); boite(4.3, .15, .6, '#c98d4e', .4, 1.92, 1.5, g, .06);
    for (const x of [-3, 1.8]) roue(g, x, 1.15, .6); cylindre(.2, .24, .8, '#9a9aae', 2, 4.2, -.5, g, 14); enseigne(g, .2, 4.45, .5, 3.2, deco.choix.enseigne);
  }
  if (a.includes('enseigne')) { const n = 13, l = 5; for (let i = 0; i < n; i++) boule(.1, ['#ffc93a', '#ff6a5a', '#8fdcf5', '#d9f23c'][i % 4], -l / 2 + i * l / (n - 1), 4.02 - Math.sin((i % 4) / 4 * Math.PI) * .16, 1.2, g); }
  if (etat.recettes.includes('fromages')) { cylindre(.32, .32, .22, '#ffd45c', 1.9, camion ? 2.1 : 2.3, 1.25, g); cylindre(.24, .24, .18, '#fff6ea', 1.9, camion ? 2.3 : 2.5, 1.25, g); }
  peindreMotif(g, deco.choix.motif, camion ? (gros || luxe ? { x: [-3, 2.8], l: [[1.52, .4]], z: 1.32, cabine: -4.05 } : { x: [-2.15, 2.6], l: [[1.2, .4]], z: 1.3, cabine: -3.25 }) : { x: [-2.2, 2.2], l: [[1.72, .4], [.98, .34]], z: 1.12 });
  // Derrière la file, entre le comptoir et le four : il abrite les clients sans cacher personne.
  if (a.includes('parasol')) { const p = groupe(...PARASOL, g); cylindre(.05, .05, 3.1, '#fff6ea', 0, 1.55, 0, p, 10); cylindre(.28, .32, .14, '#c9c4bb', 0, .15, 0, p); for (let i = 0; i < 8; i++) piece(new THREE.ConeGeometry(1.05, .46, 2, 1, true, i * Math.PI / 4, Math.PI / 4), i % 2 ? '#fff6ea' : '#ffb02e', 0, 3.2, 0, p); boule(.08, '#ffb02e', 0, 3.47, 0, p); }
  if (a.includes('cafe')) { const c = groupe(camion ? -1.25 : -1.6, camion ? (gros || luxe ? 2.04 : 2) : 2.2, camion ? 1.5 : 1.2, g); boite(.52, .5, .4, '#c0392b', 0, .27, 0, c, .08); boite(.54, .08, .42, '#d9dbe4', 0, .54, 0, c, .03); cylindre(.05, .05, .14, '#2b2833', 0, .2, .22, c); cylindre(.06, .05, .1, '#ffffff', 0, .06, .24, c); }
  if (a.includes('vitrine')) { const v = groupe(1.75, 2.04, 1.5, g); boite(1.1, .08, .46, '#e0b04a', 0, .04, 0, v, .02); boite(1.1, .05, .46, '#e0b04a', 0, .52, 0, v, .02); for (const x of [-.53, .53]) boite(.03, .46, .44, '#bfe9fa', x, .28, 0, v, .01); boite(1.06, .44, .02, '#d9f3fc', 0, .28, -.2, v, .01); for (let i = 0; i < 4; i++) { const x = -.38 + i * .25; boite(.19, .12, .24, '#f3dcb0', x, .14, 0, v, .02); boite(.195, .04, .245, '#5a3524', x, .22, 0, v, .02); } }
  // Sur le comptoir du camion, de gauche à droite : café, boissons, carte de fidélité, chauffe-boîtes, vitrine.
  const surComptoir = (x) => groupe(x, gros || luxe ? 2.04 : 2, 1.5, g);
  if (a.includes('boissons')) { const f = surComptoir(-.6); boite(.58, .84, .44, '#e8343f', 0, .43, 0, f, .05); boite(.46, .62, .02, '#fff6ea', 0, .4, .225, f, .005); for (let r = 0; r < 2; r++) { boite(.46, .025, .05, '#b9bfce', 0, .13 + r * .3, .25, f, .005); for (let i = 0; i < 4; i++) cylindre(.045, .045, .19, ['#ff9a1f', '#2f86e0', '#5fae2e', '#ffc93a', '#e8343f', '#7a4fc0'][(i + r * 3) % 6], -.165 + i * .11, .24 + r * .3, .25, f, 10); } boite(.36, .07, .02, '#fff6ea', 0, .785, .225, f, .005); }
  if (a.includes('fidelite')) { const f = surComptoir(.08); f.rotation.x = -.16; boite(.62, .5, .05, '#7a4a28', 0, .34, .02, f, .03); boite(.55, .43, .02, '#fff6ea', 0, .34, .055, f, .005); boite(.55, .1, .02, '#3f8f2f', 0, .5, .06, f, .005); for (let i = 0; i < 10; i++) { const t = cylindre(.037, .037, .02, i < (etat.tampons ?? 0) ? '#e8343f' : '#d9cdb4', -.2 + (i % 5) * .1, .36 - Math.floor(i / 5) * .13, .07, f, 12); t.rotation.x = Math.PI / 2; } }
  if (a.includes('chauffe')) { const f = surComptoir(.78); boite(.72, .62, .46, '#c9cdd8', 0, .32, 0, f, .05); boite(.6, .44, .02, '#5a1f10', 0, .32, .235, f, .005); for (const y of [.18, .28, .38]) boite(.46, .08, .06, y === .28 ? '#e0c48f' : '#f1dfba', 0, y, .25, f, .01); boite(.52, .035, .05, '#ff7a1f', 0, .5, .25, f, .01); boule(.035, '#ff5a1f', .3, .57, .235, f); }
  if (a.includes('glaces')) { const f = surComptoir(-1.85); boite(.52, .62, .44, '#fff6ea', 0, .32, 0, f, .06); boite(.54, .1, .46, '#f57fae', 0, .56, 0, f, .03); for (const q of [-.12, .12]) { cylindre(.03, .03, .12, '#9aa3b5', q, .4, .25, f); boite(.05, .13, .03, '#2b2640', q, .47, .27, f, .01); } boite(.4, .03, .18, '#9aa3b5', 0, .1, .27, f, .01); cylindre(.17, .03, .42, '#e0a04a', 0, .84, 0, f, 14); boule(.21, '#ffe3ee', 0, 1.09, 0, f); boule(.17, '#fff3d0', .02, 1.29, 0, f); boule(.11, '#8a5a3b', 0, 1.45, 0, f); boule(.05, '#e8343f', 0, 1.57, 0, f); }
  if (a.includes('borne')) { const f = surComptoir(2.66); boite(.34, .06, .3, '#2b2833', 0, .04, 0, f, .02); boite(.1, .3, .1, '#2b2833', 0, .2, 0, f, .02); const e = groupe(0, .62, .02, f); e.rotation.x = -.16; boite(.5, .72, .08, '#2b2833', 0, 0, 0, e, .04); boite(.43, .62, .02, '#e8f6ff', 0, 0, .045, e, .005); boite(.43, .12, .02, '#e8343f', 0, .25, .05, e, .005); for (let i = 0; i < 4; i++) { cylindre(.07, .07, .02, '#e0a04a', i % 2 ? .1 : -.1, .09 - Math.floor(i / 2) * .19, .055, e, 14).rotation.x = Math.PI / 2; cylindre(.05, .05, .022, ['#d23a28', '#fff3d0', '#5fae2e', '#ffc93a'][i], i % 2 ? .1 : -.1, .09 - Math.floor(i / 2) * .19, .057, e, 12).rotation.x = Math.PI / 2; } boite(.3, .06, .02, '#5fae2e', 0, -.25, .055, e, .005); }
  fondre(g); rond(g, camion ? 4.6 : 3.2, 2, camion ? -.8 : 0, .1);
  objets.forEach(detruire); objets = deco.objets.map((id) => OBJETS3D[id]?.({ camion, grand: gros || luxe, toit: gros || luxe ? 4.1 : camion ? 3.9 : 4 })).filter(Boolean);
  ambiance(meteo ?? deco.choix.ambiance);
}
