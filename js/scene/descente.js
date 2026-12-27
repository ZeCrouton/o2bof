// « Le frein a lâché ! » : le camion dévale la rue, le pizzaiolo surfe sur le toit et lance ses pizzas.
import * as M from './base.js';
import { pizzaVolante } from './ateliers.js';
import { client } from './persos.js';
import { creerDoudou } from './doudou.js';
import { leVehicule, rangerTapis, replier } from './decor.js';
import { montrerLieu } from './lieux.js';
import { CLIENTS } from '../regles/textes.js';
import { son } from '../ui/son.js';
import * as R from '../regles/descente.js';
const { THREE, groupe, cylindre, boite, boule, tore, piece, fondre, rond } = M, $ = (q) => document.querySelector(q), alea = (a, b) => a + Math.random() * (b - a), un = (l) => l[Math.floor(Math.random() * l.length)];
const PENTE = -.13, PAS = 24, NB = 7, G = groupe(); G.rotation.x = PENTE; G.visible = false;
const PROFIL = { roulotte: { toit: 4, arriere: 2.5, dx: 0 }, camion: { toit: 3.9, arriere: 2.8, dx: -.4 }, gros: { toit: 4.1, arriere: 3.1, dx: -.45 }, luxe: { toit: 4.1, arriere: 3.1, dx: -.55 } };
let monte = false, segments = [], reserves = {}, clients = [], dd, traits = [], foin, eclats = [], ie = 0, arche;

// --- Les briques de la rue ---
const MURS = ['#ffb35c', '#f27d8c', '#7ec8e3', '#f5e3b8', '#c79bf2', '#8fd18a'], TOITS = ['#c8503a', '#b8432f', '#d0603f'];
function segment(n) {
  const g = groupe(0, 0, 0, G); boite(70, .1, PAS, '#7fc450', 0, -.1, 0, g, .01); boite(8.4, .1, PAS, '#5a5d6c', 0, 0, 0, g, .01);
  for (const q of [-1, 1]) { boite(2.7, .26, PAS, '#e9d3a8', q * 5.6, .02, 0, g, .02); boite(.22, .32, PAS, '#d6dae4', q * 4.3, .02, 0, g, .02); for (let i = 0; i < 4; i++) boite(.16, .03, 2.6, '#fff6ea', q * 1.35, .06, -PAS / 2 + 3 + i * 6, g, .01);
    for (let i = 0; i < 3; i++) { const k = n * 5 + i * 3 + (q > 0 ? 2 : 0), h = 3.6 + (k % 4) * .6, m = groupe(q * 10, 0, -PAS / 2 + 4 + i * 8, g); if (k % 5 === 4) { cylindre(.24, .36, 1.9, '#8a5a3b', -q * 1.4, .95, 0, m, 10); for (const [x, y, r] of [[0, 2.7, 1.3], [.6, 3.4, .9], [-.6, 3.2, .8]]) boule(r, '#4fa83d', x - q * 1.4, y, 0, m); continue; }
      boite(4.4, h, 6.6, MURS[k % 6], 0, h / 2, 0, m, .1); const t = cylindre(.4, 4.6, 1.8, TOITS[k % 3], 0, h + .9, 0, m, 4); t.rotation.y = Math.PI / 4;
      for (const z of [-1.9, 1.9]) { boite(.12, 1.1, 1, '#dff4ff', -q * 2.22, h * .66, z, m, .03); for (const s of [-1, 1]) boite(.12, 1.15, .28, '#2f6b5a', -q * 2.25, h * .66, z + s * .66, m, .03); } boite(.14, 1.7, 1, '#8a5a3b', -q * 2.23, .95, 0, m, .05); } }
  return fondre(g);
}
const FAIRE = {
  poubelle(g) { cylindre(.48, .4, 1.1, '#2f8f5a', 0, .6, 0, g); cylindre(.55, .55, .14, '#24704a', 0, 1.2, 0, g); boule(.1, '#24704a', 0, 1.32, 0, g); boite(.3, .3, .04, '#fff6ea', 0, .7, .45, g, .02); },
  caisses(g) { for (const [x, y, z] of [[-.4, .4, 0], [.42, .4, .1], [0, 1.15, 0]]) { boite(.78, .72, .78, '#c98d4e', x, y, z, g, .04); boite(.8, .1, .8, '#a06a34', x, y, z, g, .02); } for (let i = 0; i < 4; i++) boule(.17, i % 2 ? '#d23a28' : '#ff6a3a', -.2 + (i % 2) * .36, 1.6, -.15 + Math.floor(i / 2) * .3, g); },
  voiture(g) { boite(1.9, .7, 3.4, '#2f86e0', 0, .72, 0, g, .25); boite(1.6, .65, 1.8, '#bfe9fa', 0, 1.3, .1, g, .22); boite(1.62, .12, 1.7, '#2f86e0', 0, 1.62, .1, g, .05); for (const x of [-.9, .9]) for (const z of [-1.05, 1.05]) cylindre(.36, .36, .26, '#2b2640', x, .38, z, g, 14).rotation.z = Math.PI / 2; for (const x of [-.6, .6]) boite(.3, .18, .06, '#e8343f', x, .8, 1.7, g, .03); },
  vache(g) { boule(.75, '#fffaf2', 0, 1.35, 0, g).scale.set(1.05, .62, .6); for (const [x, y, z, r] of [[.3, 1.55, .36, .3], [-.45, 1.4, .36, .26], [0, 1.85, 0, .32]]) boule(r, '#2b2833', x, y, z, g).scale.set(r, r * .8, r * .35); for (const x of [-.65, .65]) for (const z of [-.24, .24]) cylindre(.11, .1, .95, '#fffaf2', x, .48, z, g, 10); boule(.36, '#fffaf2', -1.15, 1.75, 0, g); boule(.25, '#f5b0a8', -1.42, 1.62, 0, g); for (const z of [-1, 1]) { boule(.07, '#17131f', -1.34, 1.9, z * .2, g); const c = cylindre(.02, .07, .26, '#e8d6bd', -1.1, 2.14, z * .22, g, 8); c.rotation.x = z * .4; boule(.13, '#2b2833', -1.02, 1.88, z * .36, g).scale.set(.08, .1, .16); } boule(.2, '#f5b0a8', .3, .95, 0, g); },
  barriere(g) { for (const x of [-.85, .85]) boite(.12, 1.25, .5, '#d9dbe4', x, .62, 0, g, .04); for (let i = 0; i < 5; i++) boite(.44, .4, .14, i % 2 ? '#fff6ea' : '#e8343f', -.88 + i * .44, 1, 0, g, .03); for (const x of [-.85, .85]) boule(.15, '#ffb02e', x, 1.4, 0, g); },
  tremplin(g) { const t = boite(2.4, .16, 2.6, '#c98d4e', 0, .52, 0, g, .03); t.rotation.x = .36; for (let i = 0; i < 3; i++) { const f = boite(1.3, .05, .24, '#d9f23c', 0, .42 + i * .24, .55 - i * .62, g, .02); f.rotation.x = .36; } for (const x of [-1, 1]) boite(.14, .95, .14, '#8a5a3b', x, .46, -1.1, g, .03); },
  piece(g) { const c = cylindre(.36, .36, .1, '#ffc93a', 0, 0, 0, g, 22); c.rotation.x = Math.PI / 2; const d = cylindre(.24, .24, .12, '#ffe08a', 0, 0, 0, g, 18); d.rotation.x = Math.PI / 2; },
};
const OMBRES = { poubelle: [.75], caisses: [1.15, .75], voiture: [1.3, 2.1], vache: [1.4, .7], barriere: [1.3, .45] };
function monter() {
  monte = true; const modeles = [0, 1, 2, 3, 4, 5, 6].map(segment); segments = modeles;
  for (const [id, f] of Object.entries(FAIRE)) reserves[id] = Array.from({ length: id === 'piece' ? 16 : id === 'tremplin' ? 2 : 4 }, () => { const g = groupe(0, 0, 0, G); f(g); fondre(g); if (OMBRES[id]) rond(g, ...OMBRES[id]); g.visible = false; return g; });
  clients = CLIENTS.slice(0, 12).map((n) => { const g = client(n, G); g.scale.setScalar(1.12); g.visible = false; const a = piece(new THREE.RingGeometry(.75, 1, 32), new THREE.MeshBasicMaterial({ color: '#d9f23c' }), 0, .06, 0, g); a.rotation.x = -Math.PI / 2; a.castShadow = a.receiveShadow = false; return { g, a, libre: true }; });
  dd = creerDoudou(G); dd.racine.scale.setScalar(1.15);
  traits = Array.from({ length: 14 }, () => { const m = piece(new THREE.BoxGeometry(.035, .035, 2), new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: .5 }), 0, 0, 0, G); m.castShadow = m.receiveShadow = false; m.visible = false; return m; });
  foin = groupe(0, 0, 0, G); for (let i = 0; i < 26; i++) { const b = boite(1.5, 1, 1.1, i % 3 ? '#f0c75a' : '#e0b044', -4 + (i % 6) * 1.6 + (Math.floor(i / 6) % 2) * .5, .5 + Math.floor(i / 6) * .95, (i % 2) * .4, foin, .16); b.rotation.y = (i * 7 % 5 - 2) * .06; } fondre(foin);
  arche = groupe(0, 0, 0, G); for (const x of [-4.6, 4.6]) cylindre(.2, .24, 7.4, '#e8343f', x, 3.7, 0, arche); for (let i = 0; i < 12; i++) for (const k of [0, 1]) boite(.77, .6, .16, (i + k) % 2 ? '#241a4d' : '#fff6ea', -4.24 + i * .77, 6.8 + k * .6, 0, arche, .01); fondre(arche);
  eclats = Array.from({ length: 90 }, () => { const m = boule(.1, '#ffc93a', 0, -9, 0, G); m.visible = m.castShadow = false; return { m, v: [0, 0, 0], t: 0 }; });
}
function gerbe(x, y, z, c, n, f) { for (let k = 0; k < n; k++) { const e = eclats[ie = (ie + 1) % eclats.length], a = alea(0, 6.28); e.m.position.set(x, y, z); e.m.visible = true; e.m.material = M.mat(un(c)); e.v = [Math.cos(a) * alea(.3, 1) * f, alea(.6, 1.5) * f, Math.sin(a) * alea(.3, 1) * f]; e.t = 1; } }

// --- La partie ---
let phase = 'ferme', S, T, choses, actives, volantes, epaves, el, ecoute, toile, chef, second, camion, profil, modeles = [], surPoints, surFin, doigts, attache;
export function ouvrirDescente(o) {
  if (!monte) monter(); ({ toile, chef, second, surPoints, surFin } = o); profil = PROFIL[o.vehicule]; camion = leVehicule(); replier(); attache = { p: camion.parent, pos: camion.position.clone(), rot: camion.rotation.clone() };
  modeles.forEach((m) => m.geometry.dispose()); modeles = o.recettes.map((r) => pizzaVolante(r, new THREE.Group()).children[0]);
  montrerLieu(false); rangerTapis(); G.visible = true; G.add(camion, chef); if (second) { G.add(second); second.visible = true; Object.values(second.userData.outils ?? {}).forEach((x) => { x.visible = false; }); }
  el = document.createElement('div'); el.id = 'terrasse'; el.innerHTML = '<div class="envols" aria-live="polite"></div><b class="serie" hidden></b><div class="conseil"></div>'; $('#jeu').after(el);
  ecoute = new AbortController(); const q = { signal: ecoute.signal }; doigts = new Map(); toile.addEventListener('pointerdown', poser, q); toile.addEventListener('pointermove', bouger, q); for (const n of ['pointerup', 'pointercancel']) addEventListener(n, lever, q); addEventListener('keydown', touche, q); addEventListener('keyup', (e) => { if (T && ['ArrowLeft', 'ArrowRight'].includes(e.key)) T.clavier = 0; }, q); addEventListener('blur', () => doigts.clear(), q);
  neuf(); phase = 'attente'; afficher();
}
function neuf() {
  [...(actives ?? [])].forEach(liberer); (volantes ?? []).forEach((v) => v.g.removeFromParent()); (epaves ?? []).forEach((v) => { v.g.visible = false; v.g.rotation.set(0, 0, 0); v.g.userData.pris = false; });
  T = { d: 0, x: 0, but: 0, vx: 0, y: 0, vy: 0, frein: 0, choc: 0, sauf: 0, t: 0, serie: 0, points: 0, bras: 0, cote: 0, fin: 0, clavier: 0, elan: 0, notes: 0, lent: 0, ddx: 2.8, ddy: 0, ddv: 0 }; S = { lances: 0, servis: 0, pile: 0, serie: 0, chocs: 0, casses: 0,  sauts: 0, pieces: 0 };
  choses = R.tracer(); actives = []; volantes = []; epaves = [];
}
export function partir() { neuf(); phase = 'jeu'; el.querySelector('.conseil').textContent = 'Le camion suit ton doigt'; son.roulement(); son.moteur(); afficher(); bulle('Le frein a lâché !', .5, .3, 'rouge grand'); }
export function fermerDescente() {
  if (phase === 'ferme') return; phase = 'ferme'; ecoute.abort(); neuf(); G.visible = false; el.remove(); attache.p.add(camion); camion.position.copy(attache.pos); camion.rotation.copy(attache.rot); M.scene.add(chef); if (second) M.scene.add(second); montrerLieu(true); $('#jeu').style.transform = '';
  for (const o of [chef, second]) if (o) { o.position.y = 0; o.rotation.set(0, 0, 0); o.userData.bras.forEach((b, i) => b.rotation.set(0, 0, i ? .35 : -.35)); }
}
const afficher = () => { surPoints(T.points); const m = R.multiplicateur(T.serie), e = el.querySelector('.serie'); e.textContent = `×${m}`; e.hidden = m < 2 || phase !== 'jeu'; e.dataset.m = m; };
const v3 = new THREE.Vector3();
function bulle(texte, x, y, genre = '') { const b = document.createElement('div'); b.className = `envol ${genre}`; b.textContent = texte; b.style.left = `${x * 100}%`; b.style.top = `${y * 100}%`; el.querySelector('.envols').append(b); setTimeout(() => b.remove(), 1250); }
function bulleEn(texte, x, y, z, genre) { G.localToWorld(v3.set(x, y, z)); const p = M.ecran(v3.x, v3.y, v3.z) ?? [M.dimensions.l / 2, M.dimensions.h * .4]; bulle(texte, Math.max(.2, Math.min(.8, p[0] / M.dimensions.l)), Math.max(.17, p[1] / M.dimensions.h), genre); }

// --- Un seul geste : le camion suit le doigt ---
const suivreDoigt = (e) => { T.but = Math.max(-R.BORD, Math.min(R.BORD, (e.clientX / M.dimensions.l - .5) * Math.max(1, M.dimensions.l / 560) * 15)); };
const poser = (e) => { if (phase !== 'jeu') return; doigts.clear(); doigts.set(e.pointerId, 1); suivreDoigt(e); try { toile.setPointerCapture(e.pointerId); } catch { /* pointeur déjà levé */ } };
const bouger = (e) => { if (phase === 'jeu' && doigts.has(e.pointerId)) suivreDoigt(e); };
const lever = (e) => doigts.delete(e.pointerId);
const touche = (e) => { if (phase !== 'jeu' || e.repeat) return; if (e.key === 'ArrowLeft') T.clavier = -1; else if (e.key === 'ArrowRight') T.clavier = 1; };
const vitesse = () => R.allure(T.d) * (1 - T.frein * .35) * (T.elan < 1 ? .35 + .65 * T.elan : 1);
function servir() {
  const v = vitesse(), c = R.aServir(actives.filter((o) => o.genre === 'client'), T.d, v); if (!c) return; const comment = R.service(c.cote, T.x);
  if (!comment) { if (c.d - T.d < R.portee(v) - 2) c.rate = true; return; } // encore un instant pour se rapprocher
  c.servi = true; const g = groupe(0, 0, 0, G); g.add(un(modeles).clone()); g.scale.setScalar(.6); S.lances++; T.bras = .32; T.cote = c.cote; son.lance();
  volantes.push({ g, t: 0, de: [T.x + profil.dx, profil.toit + 1.9 + T.y, profil.arriere - .9], cote: c.cote, r: { client: c, pile: comment === 'pile' }, d: c.d });
}
function arriver(v) {
  const x = v.cote * R.TROTTOIR, z = -(v.d - T.d);
  { const { client: c, pile } = v.r, g = R.gainClient(pile, T.serie); T.points += g; T.serie++; S.servis++; S.serie = Math.max(S.serie, T.serie); if (pile) S.pile++; c.joie = 1; const zc = -(c.d - T.d); son.monte(T.serie); navigator.vibrate?.(pile ? 30 : 12); bulleEn(`${pile ? 'Pile ! ' : ''}+${g}`, x, 4.2, zc, pile ? 'or' : ''); gerbe(x, 2, zc, pile ? ['#ffc93a', '#d9f23c', '#ffffff'] : ['#ffffff', '#ffd9a0'], pile ? 14 : 6, 3.4); if (c.corps) { v.g.position.set(0, 1.5, .55); v.g.scale.setScalar(.45); v.g.rotation.set(.5, 0, 0); c.corps.g.add(v.g); c.pizza = v.g; } else v.g.removeFromParent(); }
  afficher();
}
const COGNE = { voiture: 'Aïe, la voiture !', vache: 'Meuuuh !' }, CASSE = { poubelle: ['#2f8f5a', '#24704a', '#fff6ea', '#ffc93a'], caisses: ['#c98d4e', '#a06a34', '#d23a28', '#ff6a3a'], barriere: ['#e8343f', '#fff6ea', '#ffb02e'] };
function cogner(o) {
  const z = -(o.d - T.d), leger = R.OBSTACLES[o.quoi].leger, vole = () => { epaves.push({ g: o.g, d: o.d, t: 1.6, v: [(o.x - T.x || .4) * 3.4 + alea(-1.5, 1.5), alea(9, 13), -vitesse() * 1.5], r: [alea(-8, 8), alea(-8, 8), alea(-8, 8)], reserve: true }); o.g = null; };
  if (leger) { S.casses++; T.points += 5; T.choc = Math.max(T.choc, .12); son.plaf(); son.pose(); navigator.vibrate?.(18); gerbe(o.x, 1, z, CASSE[o.quoi], 18, 5.5); bulleEn('Paf ! +5', o.x, 3, z - 3, ''); vole(); afficher(); return; }
  T.frein = 1; T.choc = .35; T.sauf = 1.4; T.serie = 0; S.chocs++; son.plaf(); son.klaxon(); navigator.vibrate?.([45, 30, 45]); bulle(COGNE[o.quoi], .5, .3, 'rouge'); gerbe(o.x, 1.2, z, ['#ffffff', '#ffc93a', '#2f86e0'], 16, 5);
  if (o.quoi === 'vache') o.saute = 1; else vole(); afficher();
}
function liberer(o) { if (o.g) { o.g.visible = false; o.g.userData.pris = false; } if (o.corps) { o.corps.g.visible = false; o.corps.libre = true; } o.pizza?.removeFromParent(); o.g = o.corps = null; }
function faireEntrer() {
  while (choses.length && choses[0].d < T.d + 100) { const o = choses.shift(); actives.push(o);
    if (o.genre === 'client') { const l = clients.filter((c) => c.libre); o.corps = un(l) ?? null; if (o.corps) { o.corps.libre = false; o.corps.g.visible = true; o.corps.a.visible = true; } }
    else { const l = reserves[o.quoi ?? o.genre]; o.g = l.find((g) => !g.userData.pris) ?? null; if (!o.g) { const g = l[0].clone(); G.add(g); l.push(g); o.g = g; } o.g.userData.pris = true; o.g.visible = true; o.g.rotation.set(0, o.quoi === 'vache' && o.x > 0 ? 0 : o.quoi === 'vache' ? Math.PI : 0, 0); } }
}
export function avancerDescente(dtReel, s) {
  T.lent = Math.max(0, T.lent - dtReel); const dt = dtReel * (T.lent ? .5 : 1);
  const jeu = phase === 'jeu', v = jeu ? vitesse() : 0; T.t += dt; T.frein = Math.max(0, T.frein - dt * .9); T.choc = Math.max(0, T.choc - dt); T.sauf = Math.max(0, T.sauf - dt); T.bras = Math.max(0, T.bras - dt);
  if (jeu) {
    T.d += v * dt; T.elan = Math.min(1, T.elan + dt / 2); if (T.d > 26) el.querySelector('.conseil').textContent = ''; servir(); T.but = Math.max(-R.BORD, Math.min(R.BORD, T.but + T.clavier * dt * 9)); $('#horloge i').style.width = `${Math.min(100, T.d / R.LONGUEUR * 100)}%`; faireEntrer();
    if (T.y > 0 || T.vy > 0) { T.vy -= 15 * dt; T.y = Math.max(0, T.y + T.vy * dt); if (!T.y) { T.vy = 0; T.choc = .22; son.plaf(); gerbe(T.x, .3, 1, ['#d8d2c4', '#ffffff'], 10, 2.4); } }
  }
  const x0 = T.x; T.x += (T.but - T.x) * (1 - Math.exp(-15 * dt)); T.vx += ((T.x - x0) / Math.max(dt, .001) - T.vx) * Math.min(1, dt * 10); G.position.x = -T.x * .45;
  segments.forEach((g, i) => { const l = PAS * NB; let z = (T.d - i * PAS) % l; if (z < 0) z += l; g.position.z = z > PAS ? z - l : z; });
  for (const o of [...actives]) {
    const z = -(o.d - T.d); if (z > 17) { liberer(o); actives.splice(actives.indexOf(o), 1); continue; }
    if (o.corps) { const { g, a } = o.corps, [b, c] = g.userData.bras; o.joie = Math.max(0, (o.joie ?? 0) - dt * .7); g.position.set(o.x, .15 + (o.joie ? Math.abs(Math.sin(s * 11)) * .55 : 0), z); g.rotation.y = Math.atan2(T.x - o.x, 3 - z); a.visible = !o.servi && !o.rate; a.material.color.set(R.service(o.cote, T.x) === 'pile' ? '#ffc93a' : '#d9f23c'); a.scale.setScalar(1 + Math.sin(s * 8 + o.d) * .1); c.rotation.z = o.servi ? 2.4 : 2.5 + Math.sin(s * 11 + o.d) * .4; b.rotation.z = o.servi ? -2.4 : -.35; }
    if (!o.g) continue; o.g.position.set(o.x, o.y ?? 0, z);
    if (o.genre === 'piece') { o.g.rotation.y = s * 5 + o.d; if (jeu && Math.abs(z) < 2.4 && Math.abs(o.x - T.x) < 1.7 && Math.abs((o.y - .8) - T.y) < 1.7) { T.points += 2; S.pieces++; T.notes = s - (T.vue ?? -9) < .6 ? T.notes + 1 : 0; T.vue = s; son.monte(T.notes); gerbe(o.x, o.y + .4, z, ['#ffe08a', '#ffc93a'], 3, 2); liberer(o); actives.splice(actives.indexOf(o), 1); afficher(); } }
    else if (o.genre === 'tremplin') { if (jeu && !o.pris && Math.abs(z + 2) < 1.4 && Math.abs(o.x - T.x) < 1.9 && !T.y) { o.pris = true; T.vy = 9.2; T.lent = .45; T.y = .3; T.points += 15; S.sauts++; son.boing(); bulle('Youhou ! +15', .5, .3, 'or'); afficher(); } }
    else { if (o.quoi === 'vache') { o.saute = Math.max(0, (o.saute ?? 0) - dt * 1.4); o.g.position.y = Math.sin(o.saute * Math.PI) * 3.4; o.g.rotation.z = o.saute * 6.28; o.g.position.x += o.saute ? (o.x > T.x ? 1 : -1) * (1 - o.saute) * 2.5 : 0; } if (jeu && !o.eu && (!T.sauf || R.OBSTACLES[o.quoi].leger) && R.touche(o, T.x, T.d, T.y)) { o.eu = true; cogner(o); } }
  }
  for (const q of [...volantes]) { q.t += dt; const u = Math.min(1, q.t / R.VOL), z = -((q.r ? q.r.client.d : q.d) - T.d); q.g.position.set(q.de[0] + (q.cote * (R.TROTTOIR - .5) - q.de[0]) * u, q.de[1] + (1.7 - q.de[1]) * u + Math.sin(u * Math.PI) * 1.3, q.de[2] + (z - q.de[2]) * u); q.g.rotation.set(.2, s * 18, q.cote * -.25); if (u >= 1) { volantes.splice(volantes.indexOf(q), 1); arriver(q); } }
  for (const q of [...epaves]) { q.t -= dt; if (q.sol) q.g.position.z = -(q.d - T.d); else { q.v[1] -= 18 * dt; q.g.position.x += q.v[0] * dt; q.g.position.y = Math.max(.2, q.g.position.y + q.v[1] * dt); q.g.position.z += (q.v[2] + v) * dt; q.g.rotation.x += q.r[0] * dt; q.g.rotation.y += q.r[1] * dt; q.g.rotation.z += q.r[2] * dt; } if (q.t <= 0) { if (q.reserve) { q.g.visible = false; q.g.userData.pris = false; q.g.rotation.set(0, 0, 0); } else q.g.removeFromParent(); epaves.splice(epaves.indexOf(q), 1); } }
  // L'arrivée : une arche, puis une montagne de foin.
  arche.position.z = -(R.LONGUEUR - T.d); foin.position.z = -(R.LONGUEUR + 14 - T.d); arche.visible = foin.visible = T.d > R.LONGUEUR - 110;
  if (jeu && T.d > R.LONGUEUR + 14 - 5.2 && !T.fin) { T.fin = 2.1; phase = 'foin'; T.choc = .7; T.y = 0; son.plaf(); son.fanfare(); for (let i = 0; i < 4; i++) gerbe(T.x + alea(-2, 2), 2 + i * .5, -5, ['#f0c75a', '#e0b044', '#fff0b0'], 22, 7); bulle('Dans le foin !', .5, .3, 'or grand'); if (!S.chocs) { T.points += 100; bulle('Sans une bosse : +100', .5, .42, 'or'); } T.serie = 0; afficher(); }
  if (phase === 'foin' && (T.fin -= dt) <= 0) { phase = 'fini'; surFin(T.points, S); }
  // Le camion, et tout ce petit monde accroché dessus.
  const roule = jeu ? 1 : 0, cahot = Math.sin(s * 31) * .025 * roule, tangue = T.choc ? Math.sin(s * 40) * T.choc * .22 : 0; camion.position.set(T.x, T.y + Math.abs(cahot), 0); camion.rotation.set(0, -Math.PI / 2 - Math.max(-.32, Math.min(.32, T.vx * .035)), 0); camion.rotation.order = 'YXZ'; camion.rotation.x = -Math.max(-.2, Math.min(.2, T.vx * .018)) + tangue; camion.rotation.z = T.y ? T.vy * -.02 : 0;
  const haut = profil.toit + T.y + Math.abs(cahot), lance = T.bras ? Math.sin(T.bras / .32 * Math.PI) : 0; chef.position.set(T.x + profil.dx - T.vx * .02, haut + lance * .12, profil.arriere - .9); chef.rotation.set(0, Math.PI + (T.bras ? -T.cote * .9 : Math.sin(s * 2) * .12), Math.max(-3, Math.min(3, T.vx)) * .06 + Math.sin(s * 7) * .05 * roule + tangue);
  { const [a, b] = chef.userData.bras, eq = Math.sin(s * 8) * .3 * roule; a.rotation.set(0, 0, -1.5 + eq - T.vx * .08); b.rotation.set(0, 0, 1.5 + eq - T.vx * .08); if (T.bras) (T.cote < 0 ? b : a).rotation.set(-2.2 * lance, 0, T.cote < 0 ? 1.2 : -1.2); if (phase === 'foin') { a.rotation.z = -2.8; b.rotation.z = 2.8; } }
  if (second) { const vole = Math.min(1, v / 15); second.position.set(T.x - T.vx * .05, 1.35 + T.y + Math.abs(Math.sin(s * 9)) * .12 * vole, profil.arriere + .5 + vole * .5); second.rotation.set(-1.15 * vole, Math.PI, Math.sin(s * 6) * .22 * vole - T.vx * .05); second.userData.bras.forEach((b, i) => b.rotation.set(-1.2 - vole * 1.4, 0, i ? .2 : -.2)); second.userData.pieds?.forEach((p, i) => { p.rotation.x = Math.sin(s * 16 + i * 3) * .7 * vole; }); }
  // Doudou galope derrière, choisit sa place, et saute tout ce qui barre sa route.
  { const zd = profil.arriere + 3.3, k = Math.max(.3, Math.min(1, v / 11)), elan = v * 12 / 25 / Math.sqrt(k), devant = actives.filter((o) => o.genre === 'obstacle' && !o.eu && T.d - o.d < zd + 2.3 && T.d - o.d > zd - elan - .9), cote = T.x > .6 ? -1 : T.x < -.6 ? 1 : Math.sign(T.ddx) || 1;
    // Pas d'écart tant qu'un obstacle est à sa hauteur : elle le franchit droit devant elle.
    if (!T.ddy && !devant.length) T.ddx += (cote * 2.7 + T.x * .55 - T.ddx) * Math.min(1, dt * 2.6);
    if (jeu && !T.ddy && devant.some((o) => Math.abs(o.x - T.ddx) < R.OBSTACLES[o.quoi].r + .6 && T.d - o.d < zd - 1.2 && T.d - o.d > zd - elan)) { T.ddk = k; T.ddv = 12 * Math.sqrt(T.ddk); }
    if (T.ddv || T.ddy) { T.ddv -= 25 * (T.ddk ?? 1) * dt; T.ddy = Math.max(0, T.ddy + T.ddv * dt); if (!T.ddy) T.ddv = 0; }
    dd.racine.position.x = T.ddx; dd.racine.position.z = zd; dd.bouger(s, { allure: roule, saut: T.ddy }); }
  // Traits de vitesse au ras de la route.
  traits.forEach((m, i) => { m.visible = jeu; const l = 34, z = ((T.d * 1.7 + i * 7.3) % l) - 24; m.position.set(((i * 5) % 9 - 4) * .95, .5 + (i % 4) * 1.1, z); m.scale.z = .4 + v * .11 + (T.y ? 1.5 : 0); });
  for (const e of eclats) if (e.t > 0) { e.t -= dt; e.v[1] -= 11 * dt; e.m.position.x += e.v[0] * dt; e.m.position.y += e.v[1] * dt; e.m.position.z += (e.v[2] + v * .8) * dt; e.m.scale.setScalar(Math.max(.001, .13 * Math.min(1, e.t * 2))); if (e.t <= 0) e.m.visible = false; }
  $('#jeu').style.transform = T.choc ? `translate(${Math.sin(s * 90) * T.choc * 14}px,${Math.cos(s * 77) * T.choc * 12}px)` : '';
}
export const coulissesDescente = { T: () => T, S: () => S, phase: () => phase, actives: () => actives, vitesse };
