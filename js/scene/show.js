// Le Bofs show : le pizzaiolo suit le doigt et renvoie la pâte, la caméra recule à mesure qu'elle monte.
import * as M from './base.js';
import { client } from './persos.js';
import { creerDoudou } from './doudou.js';
import { altitudeCiel } from './decor.js';
import { CLIENTS } from '../regles/textes.js';
import { son } from '../ui/son.js';
import * as W from '../regles/show.js';
const { THREE, groupe, cylindre, boite, boule, tore, piece, fondre } = M, $ = (q) => document.querySelector(q), alea = (a, b) => a + Math.random() * (b - a), un = (l) => l[Math.floor(Math.random() * l.length)];
const G = groupe(); G.visible = false; const Z = 3.45; let monte = false, pate, voile, ombre, dd, ciel = {}, traine = [], eclats = [], ie = 0, el, ecoute, chef, second, surFin, T, public_ = [];

function monter() {
  monte = true;
  pate = groupe(0, 0, Z + .1, G); cylindre(1, 1.03, .1, '#f7dca4', 0, 0, 0, pate, 40); tore(1, .09, '#efcf8c', 0, .02, 0, pate).rotation.x = Math.PI / 2; for (let i = 0; i < 9; i++) boule(.07, '#fff6e4', Math.cos(i * 2.4) * .28 * Math.sqrt(i), .055, Math.sin(i * 2.4) * .28 * Math.sqrt(i), pate).scale.y = .02; fondre(pate);
  // Sur la figure : une nappe de pâte, avec la forme du nez.
  voile = groupe(0, 0, Z, G); const m = '#f3d59a'; boule(.62, m, 0, 2.62, 0, voile).scale.set(.62, .58, .6); for (let i = 0; i < 9; i++) { const a = i / 9 * 6.283; boule(.2, m, Math.sin(a) * .5, 2.2 - (i % 3) * .12, Math.cos(a) * .48, voile).scale.set(.2, .34 + (i % 3) * .1, .16); } boule(.13, '#ecc985', 0, 2.5, .58, voile); for (const q of [-1, 1]) boule(.1, '#e0bb74', q * .2, 2.68, .5, voile).scale.set(.12, .05, .06); fondre(voile);
  // Au sol : là où elle va retomber.
  const plat = (g, c, o) => { const x = piece(g, new THREE.MeshBasicMaterial({ color: c, transparent: true, opacity: o, depthWrite: false }), 0, 0, 0, ombre); x.castShadow = x.receiveShadow = false; x.rotation.x = -Math.PI / 2; return x; };
  ombre = groupe(0, .1, Z + .1, G); ombre.disque = plat(new THREE.CircleGeometry(1, 36), '#241a4d', .4); ombre.bord = plat(new THREE.RingGeometry(1, 1.13, 40), '#d9f23c', 1); ombre.bord.position.y = .01;
  traine = Array.from({ length: 5 }, (_, i) => { const x = piece(new THREE.CylinderGeometry(1, 1, .04, 28), new THREE.MeshBasicMaterial({ color: '#fff3d0', transparent: true, opacity: .26 - i * .045, depthWrite: false }), 0, -9, Z, G); x.castShadow = x.receiveShadow = false; return x; });
  dd = creerDoudou(G); dd.racine.visible = false;
  const la = (n, f) => { const g = groupe(0, 0, 0, G); f(g); g.position.set(0, 0, 0); fondre(g); g.visible = false; ciel[n] = g; };
  la('pigeon', (g) => { boule(.32, '#8d97ab', 0, 0, 0, g).scale.set(.44, .3, .3); boule(.2, '#5f7a8f', .36, .3, 0, g); boule(.05, '#ff9a3c', .46, .36, .13, g); cylindre(0, .06, .2, '#e8b45e', .6, .28, 0, g, 8).rotation.z = -Math.PI / 2; for (const q of [-1, 1]) boite(.34, .05, .6, '#6d778c', -.05, .14, q * .42, g, .02).rotation.x = q * -.5; });
  la('ballon', (g) => { for (let i = 0; i < 10; i++) piece(new THREE.SphereGeometry(1.5, 3, 12, i * Math.PI / 5, Math.PI / 5, 0, 2.3), ['#e8343f', '#fff6ea', '#ffc93a'][i % 3], 0, 0, 0, g); boite(.7, .5, .7, '#a5763f', 0, -2.1, 0, g, .08); for (const [x, z] of [[-.3, -.3], [.3, -.3], [-.3, .3], [.3, .3]]) cylindre(.02, .02, 1, '#5a3a24', x, -1.5, z, g, 6); });
  la('avion', (g) => { boite(4.2, .7, .7, '#f4f4f8', 0, 0, 0, g, .34); boite(1, .12, 3.6, '#e8343f', .1, 0, 0, g, .05); boite(.6, 1, .1, '#e8343f', -1.8, .55, 0, g, .05); for (let i = 0; i < 5; i++) boite(.24, .2, .06, '#5cc8ff', -1 + i * .5, .1, .34, g, .03); });
  la('nuage', (g) => { for (const [x, y, r] of [[-1.9, 0, 1], [-.8, .3, 1.2], [.6, .1, 1.3], [1.8, -.1, .9]]) boule(r, '#ffffff', x, y, 0, g); });
  la('soucoupe', (g) => { cylindre(.6, 1.7, .4, '#9aa8c0', 0, 0, 0, g, 28); cylindre(1.7, .8, .35, '#7a88a4', 0, -.37, 0, g, 28); boule(.7, '#8fdcf5', 0, .3, 0, g); boule(.24, '#8fe06a', 0, .62, .35, g); for (const q of [-1, 1]) boule(.07, '#17131f', q * .1, .68, .56, g); for (let i = 0; i < 8; i++) boule(.12, i % 2 ? '#ffd23f' : '#ff5fb0', Math.sin(i * .785) * 1.35, -.16, Math.cos(i * .785) * 1.35, g); });
  la('lune', (g) => { boule(3, '#f3ecc8', 0, 0, 0, g); for (const [x, y, r] of [[-1.1, .9, .6], [.9, 1.3, .4], [1.2, -.5, .55], [-.6, -1.2, .45]]) boule(r, '#d9d0a4', x, y, Math.sqrt(9 - x * x - y * y) - r * .75, g); });
  eclats = Array.from({ length: 70 }, () => { const e = boule(.1, '#fff6e4', 0, -9, 0, G); e.visible = e.castShadow = false; return { m: e, v: [0, 0, 0], t: 0 }; });
}
function gerbe(x, y, c, n, f) { for (let k = 0; k < n; k++) { const e = eclats[ie = (ie + 1) % eclats.length], a = alea(0, 6.28); e.m.position.set(x, y, Z + .3); e.m.visible = true; e.m.material = M.mat(un(c)); e.v = [Math.cos(a) * alea(.3, 1) * f, alea(.4, 1.5) * f, Math.sin(a) * alea(.3, 1) * f]; e.t = 1; } }
// D'abord le fond, puis le devant : personne ne traverse personne. Ils arrivent par l'allée, à z = 2,05.
const PLACES = [[0, 0], [-1.25, -.05], [-2.5, 0], [.65, 1.05], [-.65, 1.05], [1.9, 1.05], [-1.9, 1.05], [3.1, 1]], ALLEE = 2.05, FARINE = ['#fff6e4', '#ffffff', '#f7dca4'];

// La pâte se pose sur les mains, au-dessus de la tête et de la coiffe : on mesure le pizzaiolo tel qu'il est habillé.
const FLEXION = .2, MARGE = .1; let mains = { leve: 0, angle: 0, long: 1, taille: 1 };
function mesurer() {
  chef.updateMatrixWorld(true); const bras = chef.userData.bras, v = new THREE.Vector3(); let haut = 0;
  chef.traverseVisible((o) => { if (!o.isMesh) return; for (let q = o; q !== chef; q = q.parent) if (bras.includes(q)) return; const P = o.geometry.attributes.position; for (let i = 0; i < P.count; i++) haut = Math.max(haut, v.fromBufferAttribute(P, i).applyMatrix4(o.matrixWorld).y); });
  bras[1].getWorldPosition(v); const e = bras[1].getWorldScale(new THREE.Vector3()).y, dx = .86 - v.x, dy = haut + MARGE - v.y;
  return { leve: haut + MARGE - FLEXION + .1 - W.MAIN, angle: Math.atan2(dx, dy), long: Math.hypot(dx, dy) / (.67 * e), taille: e };
}
// Hauteur affichée : relevée au niveau des mains, inchangée au sommet, là où elle croise le pigeon et les autres.
const vue = (y) => y + mains.leve * (y < W.MAIN ? y / W.MAIN : Math.max(0, 1 - (y - W.MAIN) / (W.hauteur(T.n) - W.MAIN)));
// o : { toile, chef, second, surFin }
export function ouvrirShow(o) {
  if (!monte) monter(); ({ chef, second, surFin } = o); G.visible = true; public_ = [];
  T = { phase: 'attente', n: 0, x: 0, but: 0, vx: 0, clavier: 0, p: null, choc: 0, ecrase: 0, lent: 0, piles: 0, fin: 0, noms: [...CLIENTS], file: [] };
  el = document.createElement('div'); el.id = 'terrasse'; el.innerHTML = '<div class="envols" aria-live="polite"></div><b class="metres" hidden></b><div class="conseil"></div>'; $('#jeu').after(el);
  ecoute = new AbortController(); const q = { signal: ecoute.signal }; o.toile.addEventListener('pointerdown', (e) => { suivre(e); try { o.toile.setPointerCapture(e.pointerId); } catch { /* pointeur déjà levé */ } partir(); }, q); o.toile.addEventListener('pointermove', (e) => { if (e.buttons || e.pointerType === 'mouse') suivre(e); }, q);
  addEventListener('keydown', (e) => { if (e.key === 'ArrowLeft') T.clavier = -1; else if (e.key === 'ArrowRight') T.clavier = 1; else return; partir(); }, q); addEventListener('keyup', (e) => { if (e.key.startsWith('Arrow')) T.clavier = 0; }, q);
  chef.position.set(0, 0, Z); chef.rotation.set(0, 0, 0); mains = mesurer(); if (second) { second.visible = true; second.rotation.set(0, 0, 0); Object.values(second.userData.outils ?? {}).forEach((x) => { x.visible = false; }); }
  voile.visible = dd.racine.visible = ombre.visible = false; pate.visible = true; for (const g of Object.values(ciel)) g.visible = false; traine.forEach((t) => { t.position.y = -9; }); M.cadrer(W.hauteur(0));
}
export function commencerShow() { T.phase = 'pret'; el.querySelector('.conseil').textContent = 'Lance la pâte et rattrape-la !'; }
export function fermerShow() {
  if (!el) return; ecoute.abort(); el.remove(); el = null; G.visible = false; public_.forEach((c) => { c.g.removeFromParent(); c.g.children[0].geometry.dispose(); }); public_ = []; altitudeCiel(0); $('#jeu').style.transform = '';
  for (const o of [chef, second]) if (o) { o.position.y = 0; o.rotation.set(0, 0, 0); o.userData.bras.forEach((b, i) => { b.rotation.set(0, 0, i ? .35 : -.35); b.scale.y = 1; }); o.userData.pieds?.forEach((q) => { q.position.y = .03; }); }
}
function bulle(texte, x, y, genre = '') { const p = M.ecranBrut(x, y, Z), b = document.createElement('div'); b.className = `envol ${genre}`; b.textContent = texte; b.style.left = `${Math.max(90, Math.min(M.dimensions.l - 90, p[0]))}px`; b.style.top = `${Math.max(120, p[1])}px`; el.querySelector('.envols').append(b); setTimeout(() => b.remove(), 1250); }
// Le pizzaiolo reste exactement sous le doigt.
const suivre = (e) => { const a = M.ecranBrut(0, 1.4, Z), b = M.ecranBrut(1, 1.4, Z); T.but = Math.max(-W.BORD - .1, Math.min(W.BORD + .1, (e.clientX - a[0]) / (b[0] - a[0]))); };
function partir() { if (T.phase !== 'pret') return; T.phase = 'jeu'; el.querySelector('.conseil').textContent = 'Reste sous la pâte'; envoyer(0); }
function envoyer(ecart) {
  const n = T.n, D = W.duree(n), x = T.p?.x ?? T.x, but = W.viser(T.x, ecart, n); T.p = { x, y: W.MAIN, vx: (but - x) / D, vy: W.pesanteur(n) * D / 2, t: 0, D, but, obs: W.obstacle(n), devie: false }; T.ecrase = 1; son.lance(); M.cadrer(W.hauteur(n));
  for (const g of Object.values(ciel)) g.visible = false; const g = ciel[T.p.obs]; if (g) { g.visible = true; g.cote = Math.random() < .5 ? -1 : 1; } if (n === 5) ciel.nuage.visible = true; if (n >= W.PLEIN - 1) ciel.lune.visible = true;
}
function rattraper(ecart) {
  const j = W.juger(ecart, T.n), pile = j === 'pile'; T.n++; navigator.vibrate?.(pile ? 28 : 14); son.boing(); son.monte(T.n); gerbe(T.p.x, W.MAIN + mains.leve, FARINE, pile ? 18 : 8, pile ? 3.6 : 2.4); if (pile) { T.piles++; T.lent = .14; }
  const m = el.querySelector('.metres'); m.hidden = false; m.innerHTML = `${T.n}<small> / ${W.PLEIN}</small>`; m.classList.remove('saut'); void m.offsetWidth; m.classList.add('saut'); if (T.n > 1) el.querySelector('.conseil').textContent = '';
  if (T.n <= W.PLEIN) { const g = client(T.noms.splice(Math.floor(Math.random() * T.noms.length), 1)[0], G), [x, z] = PLACES[T.n - 1]; g.position.set(x < -.5 ? -9 : 9, 0, ALLEE); public_.push({ g, x, z }); }
  if (T.n === W.PLEIN) return triompher(); bulle(pile ? 'Pile !' : W.MOTS[T.n] ?? 'Encore !', T.p.x, 5.6, pile ? 'or' : ''); envoyer(ecart / W.rayon(T.n - 1));
}
// La place est pleine : il garde la pâte en main et salue.
const FINALE = 3.6;
function triompher() {
  T.phase = 'fin'; T.gagne = true; T.fin = FINALE; T.lent = 0; T.ecrase = 0; ombre.visible = false; for (const g of Object.values(ciel)) g.visible = false; el.querySelector('.conseil').textContent = ''; M.cadrer(W.hauteur(0));
  el.querySelector('.envols').replaceChildren(); son.fanfare(); navigator.vibrate?.([40, 60, 40, 60, 120]); T.tenue = pate.position.clone(); bulle('La place est pleine !', 0, 5.6, 'or grand');
}
function tomber() {
  el.querySelector('.envols').replaceChildren();
  T.phase = 'fin'; T.fin = 2.6; const face = Math.abs(T.p.x - T.x) < 1.9; T.face = face; ombre.visible = false; el.querySelector('.conseil').textContent = ''; son.plaf(); son.rate(); navigator.vibrate?.([50, 40, 80]); T.choc = .35;
  if (face) { pate.visible = false; voile.visible = true; gerbe(T.x, 2.8, FARINE, 34, 4); bulle('Sur la figure !', T.x, 5.2, 'rouge grand'); } else { gerbe(T.p.x, .4, FARINE, 24, 3); bulle('Par terre !', T.p.x, 3, 'rouge grand'); dd.racine.visible = true; T.dx = T.p.x > T.x ? 7 : -7; T.recule = T.p.x > T.x ? -1 : 1; }
}
export function avancerShow(dtReel, s) {
  T.lent = Math.max(0, T.lent - dtReel); const dt = dtReel * (T.lent ? .25 : 1), jeu = T.phase === 'jeu', p = T.p;
  if (jeu) T.but = Math.max(-W.BORD - .1, Math.min(W.BORD + .1, T.but + T.clavier * dtReel * 7)); const x0 = T.x; if (jeu || T.phase === 'pret') T.x += (T.but - T.x) * (1 - Math.exp(-20 * dtReel)); T.vx += ((T.x - x0) / Math.max(dtReel, .001) - T.vx) * Math.min(1, dtReel * 12);
  T.ecrase = Math.max(0, T.ecrase - dt * 3.2); T.choc = Math.max(0, T.choc - dtReel); const r = .78 + Math.min(T.n, 9) * .045;
  if (jeu && p) {
    p.t += dt; const g = W.pesanteur(T.n); p.vy -= g * dt; p.x += p.vx * dt; p.y += p.vy * dt;
    // Au sommet, ce qui passe par là la renvoie ailleurs.
    if (p.obs && !p.devie && p.t >= p.D / 2) { p.devie = true; p.but = W.devier(p.but, T.n); p.vx = (p.but - p.x) / (p.D - p.t); son.boing(); T.choc = .1; gerbe(p.x, p.y, p.obs === 'pigeon' ? ['#8d97ab', '#ffffff'] : ['#ffffff', '#ffc93a'], 10, 2.6); bulle(W.MOTS[T.n] ?? 'Poc !', p.x, p.y + 1, 'or'); }
    if (p.vy < 0 && p.y <= W.MAIN) { const e = p.x - T.x; if (!p.rate && W.juger(e, T.n)) { p.y = W.MAIN; rattraper(e); } else { p.rate = true; if (p.y <= (Math.abs(e) < 1.9 ? W.MAIN - .15 : .2)) tomber(); } }
  }
  if (T.phase === 'jeu') { const q = T.p, u = Math.min(1, q.t / q.D), k = 1 + T.ecrase * .35, etire = 1 + Math.min(.45, Math.abs(q.vy) * .018), libre = Math.max(0, Math.min(1, (q.y - W.MAIN - .15) / 1.4)), y = vue(q.y); pate.position.set(q.x, y, Z + .1); pate.scale.set(r * k / Math.sqrt(etire), etire * (1 - T.ecrase * .4), r * k / Math.sqrt(etire)); pate.rotation.set(Math.sin(s * 7) * .22 * libre, s * 14, -q.vx * .09 * libre);
    ombre.visible = true; ombre.position.x = q.but; ombre.disque.scale.setScalar(.35 + u * (W.rayon(T.n) - .35)); ombre.bord.scale.setScalar(W.rayon(T.n)); ombre.bord.material.color.set(Math.abs(q.but - T.x) < W.rayon(T.n) ? '#8dff5a' : '#ffffff');
    T.file.unshift([q.x, y]); T.file.length = Math.min(T.file.length, 16); traine.forEach((t, i) => { const f = T.file[(i + 1) * 3 - 1]; if (f) { t.position.set(f[0], f[1], Z); t.scale.set(r * (1 - i * .13), 1, r * (1 - i * .13)); } else t.position.y = -9; });
  } else { traine.forEach((t) => { t.position.y = -9; }); if (T.gagne) { /* posée sur sa main, plus bas */ } else if (T.phase !== 'fin' && T.phase !== 'fini') { pate.position.set(T.x, W.MAIN - 1.2, Z + .85); pate.scale.set(.7, 1, .7); pate.rotation.set(.35, s, 0); } else if (!T.face) { pate.position.set(T.p.x, .13, Z + .1); pate.rotation.set(0, 0, 0); pate.scale.set(r * 1.25, .7, r * 1.25); } }
  // Dans le ciel : chacun arrive pile au rendez-vous, puis s'en va.
  if (p) { const g = ciel[p.obs]; if (g?.visible) { const e = p.t - p.D / 2, xm = p.devie ? g.xm : g.xm = p.x + p.vx * (p.D / 2 - p.t), v = { pigeon: 5, avion: 9, soucoupe: 6, ballon: 1.6 }[p.obs]; g.position.set(xm + g.cote * e * v, W.hauteur(T.n) + (p.obs === 'ballon' ? 1.9 : .75) + (p.devie ? e * e * 1.5 : 0), Z - .1); g.rotation.set(0, p.obs === 'soucoupe' ? s * 3 : g.cote < 0 ? Math.PI : 0, p.devie ? Math.sin(e * 16) * .3 * Math.max(0, 1 - e) : 0); } }
  ciel.nuage.position.set(0, W.hauteur(5) - .6, Z - 1.6); ciel.lune.position.set(-.8, W.hauteur(7) + 1.9, Z - 4); T.nuit = (T.nuit ?? 0) + ((T.n >= W.PLEIN - 1 && jeu ? .85 : T.n >= 5 && jeu ? .35 : 0) - (T.nuit ?? 0)) * Math.min(1, dtReel * 1.6); altitudeCiel(T.nuit);
  // Le pizzaiolo court, bras tendus, et accompagne chaque renvoi.
  const passe = FINALE - T.fin, salut = T.gagne ? Math.sin(Math.PI * Math.max(0, Math.min(1, (passe - 1.3) / 1.5))) : 0;
  const court = Math.min(1, Math.abs(T.vx) / 5), reste = jeu && p && !p.rate ? Math.max(0, 1 - (p.D - p.t) / .16) : 0, appui = T.phase === 'jeu' ? T.ecrase : 0,
    // Il plie les jambes pour recevoir, puis se détend en renvoyant : la tête reste toujours sous la pâte.
    pousse = appui ? (appui > .55 ? -FLEXION + (1 - appui) / .45 * (FLEXION + .16) : .16 * appui / .55) : -FLEXION * reste, calme = 1 - Math.max(reste, appui), [a, b] = chef.userData.bras; let ga = [-3.02, -mains.angle], dr = [-3.02, mains.angle]; if (T.phase === 'attente' || T.phase === 'pret') { ga = [-1.15, .15]; dr = [-1.15, -.15]; } if (T.phase === 'fin' || T.phase === 'fini') { ga = T.face ? [-.9 + Math.sin(s * 11) * .5, -1.2] : [-2.6, -.55]; dr = T.face ? [-.9 - Math.sin(s * 11) * .5, 1.2] : [-2.6, .55]; }
  if (T.gagne) { ga = salut ? [-.75, .95] : [-2.7, -.5]; dr = [-3.02, mains.angle]; }
  const k = 1 - Math.exp(-(T.gagne ? 9 : 20) * dtReel); a.rotation.x += (ga[0] - a.rotation.x) * k; a.rotation.z += (ga[1] - a.rotation.z) * k; b.rotation.x += (dr[0] - b.rotation.x) * k; b.rotation.z += (dr[1] - b.rotation.z) * k; for (const m of [a, b]) m.scale.y += ((jeu || (T.gagne && m === b) ? mains.long : 1) - m.scale.y) * k;
  chef.position.set(T.x, pousse + Math.abs(Math.sin(s * 17)) * .11 * court * calme, Z); chef.rotation.set(jeu ? -.06 * calme : 0, Math.max(-.5, Math.min(.5, T.vx * .07)), -Math.max(-.22, Math.min(.22, T.vx * .035)) * (.35 + .65 * calme) + (T.phase === 'fin' ? Math.sin(s * 9) * .06 : 0)); voile.position.x = T.x; voile.rotation.z = chef.rotation.z; // Les pieds restent au sol quand il plie les jambes.
  chef.userData.pieds.forEach((q) => { q.position.y = .03 + Math.max(0, -chef.position.y) / mains.taille; });
  if (T.gagne) {
    chef.rotation.set(salut * .42, 0, 0); chef.updateMatrixWorld(true); T.main = b.localToWorld(new THREE.Vector3(0, -.67, 0));
    T.main.y += .12; T.tenue.lerp(T.main, 1 - Math.exp(-14 * dtReel)); pate.position.copy(T.tenue); pate.rotation.set(0, s * 9, 0); pate.scale.set(r, 1, r);
    if ((T.fete = (T.fete ?? 0) - dtReel) <= 0 && T.fin > .8) { T.fete = .28; gerbe(alea(-2.6, 2.6), alea(3.6, 5), ['#ffc93a', '#e8343f', '#5cc8ff', '#8dff5a', '#ff5fb0'], 14, 3); }
  }
  // Le pizzaiolo s'écarte d'un pas pour laisser Doudou manger.
  if (dd.racine.visible) { const e = .95 - (T.x - T.p.x) * T.recule; if (e > 0) T.x += T.recule * Math.min(e, dtReel * 5); T.but = T.x; T.vx = 0; const c = T.p.x + (T.dx > T.p.x ? .95 : -.95), loin = Math.abs(T.dx - c) > .06; T.dx += Math.sign(c - T.dx) * Math.min(Math.abs(c - T.dx), dtReel * 7.5); dd.racine.position.set(T.dx, 0, Z + .1); dd.racine.rotation.y = T.dx > T.p.x ? Math.PI / 2 : -Math.PI / 2; dd.bouger(s, { allure: loin ? 1 : 0, mange: !loin }); if (!loin) pate.scale.multiplyScalar(Math.max(.05, T.fin / 2.6)); }
  for (const c of [...public_, ...(second ? [{ g: second, x: -3.5, z: 1 }] : [])]) { const dx = c.x - c.g.position.x, [q, w] = c.g.userData.bras; const dz = c.z - c.g.position.z; if (c.g === second && Math.abs(dx) > .05) { c.g.position.set(c.x, 0, c.z); continue; } if (Math.abs(dx) <= .05 && Math.abs(dz) > .05) { c.g.position.z += Math.sign(dz) * Math.min(Math.abs(dz), dtReel * 5); c.g.position.y = Math.abs(Math.sin(s * 12)) * .1; c.g.rotation.set(0, dz < 0 ? Math.PI : 0, 0); continue; }
    if (Math.abs(dx) > .05) { c.g.position.x += Math.sign(dx) * Math.min(Math.abs(dx), dtReel * 8); c.g.position.y = Math.abs(Math.sin(s * 12 + c.z)) * .1; c.g.rotation.set(0, Math.sign(dx) * 1.4, 0); continue; }
    const saute = T.phase === 'fin' || T.ecrase > 0; c.g.position.y = saute ? Math.abs(Math.sin(s * 10 + c.x * 3)) * .3 : 0; c.g.rotation.set(jeu ? -.18 : 0, Math.max(-.8, Math.min(.8, (T.x - c.x) * .25)), 0); q.rotation.set(0, 0, saute ? -2.6 : -.35); w.rotation.set(0, 0, saute ? 2.6 : .35); }
  for (const e of eclats) if (e.t > 0) { e.t -= dt; e.v[1] -= 8 * dt; e.m.position.x += e.v[0] * dt; e.m.position.y += e.v[1] * dt; e.m.position.z += e.v[2] * dt; e.m.scale.setScalar(Math.max(.001, .11 * Math.min(1, e.t * 2))); if (e.t <= 0) e.m.visible = false; }
  $('#jeu').style.transform = T.choc ? `translate(${Math.sin(s * 90) * T.choc * 12}px,${Math.cos(s * 77) * T.choc * 12}px)` : '';
  if (T.phase === 'fin' && (T.fin -= dtReel) <= 0) { T.phase = 'fini'; surFin(T.n, T.face, T.piles); }
}
export const coulissesShow = { pate: () => pate, T: () => T, W, partir };
