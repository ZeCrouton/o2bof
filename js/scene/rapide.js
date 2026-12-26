// Les défis de la partie rapide. Chacun se monte dans G, reçoit le doigt, et finit par o.gagne() ou o.perd().
import * as M from './base.js';
import { pizzaiolo, client } from './persos.js';
import { pizzaVive } from './ateliers.js';
import { INGREDIENTS } from '../ui/icones.js';
import { son } from '../ui/son.js';
const { THREE, groupe, cylindre, boite, boule, tore, piece, fondre } = M;
const alea = (a, b) => a + Math.random() * (b - a), un = (l) => l[Math.floor(Math.random() * l.length)], melanger = (l) => { const t = [...l]; for (let i = t.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [t[i], t[j]] = [t[j], t[i]]; } return t; };
const RECETTES = [['tomate', 'mozza', 'basilic'], ['tomate', 'mozza', 'jambon', 'champignon'], ['tomate', 'mozza', 'olive', 'champignon'], ['tomate', 'mozza', 'chorizo', 'poivron']];
const v3 = new THREE.Vector3(), surEcran = (o, dy = 0) => { o.getWorldPosition(v3); return M.ecranBrut(v3.x, v3.y + dy, v3.z); };
const touche = (o, x, y, r, dy) => { const [a, b] = surEcran(o, dy); return Math.hypot(a - x, b - y) < r; }, doigt = () => Math.max(56, M.dimensions.l * .15);
const lisse = (u) => u * u * (3 - 2 * u);

let G, sol, tache, confettis = [], ic = 0;
export function ouvrirRapide() {
  G = groupe(); const plat = (g, x) => { const m = piece(g, new THREE.MeshLambertMaterial(), 0, x, 0); m.rotation.x = -Math.PI / 2; m.castShadow = false; return m; };
  sol = plat(new THREE.PlaneGeometry(300, 300), 0); tache = plat(new THREE.CircleGeometry(6.4, 48), .01);
  confettis = Array.from({ length: 60 }, (_, i) => { const m = boite(.2, .2, .04, ['#ffc93a', '#e8343f', '#d9f23c', '#5cc8ff', '#f57fae'][i % 5], 0, -9, 0, M.scene, .01); m.castShadow = false; m.visible = false; return { m, v: [0, 0, 0], t: 0 }; });
}
export function fete(x, y, z, n = 26) { for (let i = 0; i < n; i++) { const c = confettis[ic = (ic + 1) % confettis.length]; c.m.position.set(x, y, z); c.m.visible = true; c.v = [alea(-4, 4), alea(4, 9), alea(-3, 3)]; c.t = 1.3; } }
export function animerConfettis(dt) { for (const c of confettis) if (c.t > 0) { c.t -= dt; c.v[1] -= 16 * dt; c.m.position.x += c.v[0] * dt; c.m.position.y += c.v[1] * dt; c.m.position.z += c.v[2] * dt; c.m.rotation.x += 9 * dt; c.m.rotation.y += 7 * dt; if (c.t <= 0) c.m.visible = false; } }
export function monter(id, o) {
  for (const e of [...G.children]) M.detruire(e);
  const d = DEFIS[id] ?? GROS[id]; M.scene.background = new THREE.Color(d.fond[0]); M.scene.fog.color.set(d.fond[0]); sol.material.color.set(d.fond[0]); tache.material.color.set(d.fond[1]); tache.scale.setScalar(d.rond ?? 1); M.cadre(...d.cam); return d.monter(o);
}
const etabli = (l = 5.4, p = 4) => { const t = groupe(0, 0, 0, G); boite(l, .3, p, '#c98d4e', 0, 1.15, 0, t, .1); for (let i = 1; i < 4; i++) boite(l - .04, .01, .04, '#a5703a', 0, 1.305, -p / 2 + i * p / 4, t, .004); for (const x of [-1, 1]) for (const z of [-1, 1]) cylindre(.14, .12, 1.05, '#8a5a34', x * (l / 2 - .4), .52, z * (p / 2 - .35), t); return fondre(t); };
const leverBras = (c, a) => c.userData.bras.forEach((b, i) => { b.rotation.set(0, 0, i ? a : -a); });
function telephone(p, c) { const g = groupe(0, 0, 0, p); boite(.95, .42, .8, c, 0, .22, 0, g, .12); cylindre(.27, .27, .08, '#fff6ea', 0, .45, .08, g, 20).rotation.x = .25; for (let i = 0; i < 8; i++) boule(.045, c, Math.cos(i * .785) * .18, .5 + Math.sin(i * .785) * -.05, .1 + Math.sin(i * .785) * .18, g); const h = groupe(0, .66, -.2, g); boite(1.1, .16, .22, c, 0, .06, 0, h, .08); for (const q of [-1, 1]) boite(.28, .26, .34, c, q * .48, -.04, 0, h, .1); return g; }
const LEURRES = [
  (g) => { for (let i = 0; i < 7; i++) { const a = -.9 + i * .3; boule(.17, i % 6 ? '#ffd23f' : '#6a4a2a', Math.sin(a) * .62, .75 - Math.cos(a) * .5, 0, g).scale.set(.2, .17, .16); } },
  (g) => { boite(.9, .26, .42, '#8a4a2a', .06, .16, 0, g, .1); boite(.42, .62, .42, '#8a4a2a', -.22, .5, 0, g, .12); boite(.98, .08, .46, '#2b2640', .06, .04, 0, g, .02); for (let i = 0; i < 3; i++) boite(.05, .05, .3, '#fff6ea', .05 + i * .12, .33 - i * .03, 0, g, .01); },
  (g) => { cylindre(.2, .2, .95, '#b8433a', 0, .24, 0, g, 16).rotation.z = Math.PI / 2; for (const q of [-1, 1]) boule(.19, '#9c342d', q * .47, .24, 0, g); for (let i = 0; i < 6; i++) boule(.04, '#f6c8b0', -.36 + i * .14, .4, (i % 3 - 1) * .09, g); },
  (g) => { cylindre(.17, .17, .8, '#f1dfba', 0, .24, 0, g, 18).rotation.z = Math.PI / 2; for (const q of [-1, 1]) cylindre(.07, .07, .28, '#8a5a34', q * .53, .24, 0, g, 10).rotation.z = Math.PI / 2; },
];
function pigeon(p) { const g = groupe(0, 0, 0, p), c = groupe(0, 0, 0, g); boule(.42, '#8d97ab', 0, 0, 0, c).scale.set(.56, .4, .4); boule(.25, '#5f7a8f', .46, .38, 0, c); for (const q of [-1, 1]) { boule(.08, '#fffaf0', .58, .46, q * .15, c); boule(.045, '#17131f', .64, .47, q * .17, c); } cylindre(0, .08, .26, '#ffab1a', .78, .36, 0, c, 8).rotation.z = -Math.PI / 2; boite(.5, .08, .4, '#6d778c', -.62, .08, 0, c, .03); fondre(c); const ailes = [-1, 1].map((q) => { const a = groupe(0, .15, q * .3, g); boite(.5, .07, .8, '#6d778c', 0, 0, q * .4, a, .03); return a; }); g.battre = (t) => ailes.forEach((a, i) => { a.rotation.x = (i ? -1 : 1) * (.2 + Math.sin(t * 22) * .8); }); return g; }

export const DEFIS = {
  // Taper pile quand la pizza est dorée.
  sors: { mot: 'Sors-la !', duree: 5, fond: ['#e8604a', '#f0785c'], cam: [[0, 5.6, 8.6], [0, 1.7, .4]], monter(o) {
    const f = groupe(0, 0, 0, G); boite(6, 1.3, 3.6, '#8a93a8', 0, .65, -.4, f, .15); piece(new THREE.SphereGeometry(2.5, 32, 18, 0, 6.3, 0, Math.PI / 2), '#c8603c', 0, 1.3, -1, f); cylindre(.45, .5, 1.6, '#a84a2c', 0, 4.2, -1.4, f);
    piece(new THREE.CircleGeometry(1.75, 32, 0, Math.PI), '#2a1208', 0, 1.32, 1.02, f).castShadow = false; for (let i = 0; i < 9; i++) { const a = Math.PI * (i + .5) / 9; boite(.62, .38, 1.1, i % 2 ? '#f1dfba' : '#e0c48f', Math.cos(a) * 1.92, 1.32 + Math.sin(a) * 1.92, .75, f, .06).rotation.z = a - Math.PI / 2; } boite(4.2, .16, 2, '#6d778c', 0, 1.34, 1.6, f, .05); fondre(f);
    const feu = [-1.1, -.55, 0, .55, 1.1].map((x, i) => { const m = piece(new THREE.ConeGeometry(.26, .95, 10), ['#ff7a1f', '#ffc93a', '#ff5a1f'][i % 3], x, 1.75, 1.08, G); m.castShadow = false; return m; });
    const p = pizzaVive(un(RECETTES), G); p.position.set(0, 1.44, 1.75); p.scale.setScalar(.98); const halo = tore(1.14, .06, '#d9f23c', 0, 1.5, 1.75, G); halo.rotation.x = Math.PI / 2; halo.castShadow = false; halo.visible = false;
    const a = alea(1.5, 3), b = a + 1; let t = 0, sorti = 0;
    return { tick(dt, s, fini) { feu.forEach((m, i) => { m.scale.y = 1 + Math.sin(s * 11 + i * 2) * .25; }); if (sorti) { sorti += dt; p.position.z = 1.75 + sorti * 5; p.position.y = 1.44 + Math.sin(Math.min(1, sorti * 2) * Math.PI) * 1.6; p.rotation.y = sorti * 9; } if (fini) return; t += dt; p.cuire(t < a ? (t / a) ** 1.6 * .85 : t < b ? 1 : 1 + (t - b) * 1.6); halo.visible = t >= a && t < b; halo.scale.setScalar(1 + Math.sin(s * 14) * .04); if (t >= a && t - dt < a) son.cafe(); if (t > b + .55) o.perd('Carbonisée !'); },
      appui() { if (t < a) return o.perd('Pas cuite !'); if (t > b + .08) return o.perd('Carbonisée !'); halo.visible = false; sorti = .001; o.gagne('Dorée à point !'); } };
  } },
  // Refaire la pizza du modèle.
  garnis: { mot: 'Garnis !', duree: 7, fond: ['#5fae5a', '#74c06a'], cam: [[0, 9, 6.4], [0, 1.3, 1.5]], monter(o) {
    etabli(); const p = pizzaVive([], G); p.position.y = 1.32; p.scale.setScalar(1.45); const tous = melanger(['tomate', 'jambon', 'champignon', 'olive', 'chorizo', 'poivron', 'oeuf', 'ananas', 'basilic', 'oignon']).slice(0, 6), veut = melanger(tous).slice(0, 3), mis = [], chutes = [];
    o.interface(`<div class="modele"><span>Commande</span>${veut.map((i) => `<i data-veut="${i}">${INGREDIENTS[i][1]}</i>`).join('')}</div><div class="bacs">${tous.map((i) => `<button data-choix="${i}">${INGREDIENTS[i][1]}<span>${INGREDIENTS[i][0]}</span></button>`).join('')}</div>`);
    return { choix(i, b) { if (mis.includes(i)) return; const c = p.poser(i); c.position.y = 1.4; chutes.push(c); if (!veut.includes(i)) { b.classList.add('faux'); return o.perd('Pas dans la commande !'); } mis.push(i); b.classList.add('mis'); o.racine.querySelector(`[data-veut="${i}"]`).classList.add('fait'); son.pose(); if (mis.length === 3) o.gagne('Bonne commande !'); }, tick(dt) { for (const c of chutes) c.position.y = Math.max(0, c.position.y - dt * 7); p.rotation.y += dt * .25; } };
  } },
  // Mr.B suit le doigt sous la pâte.
  rattrape: { mot: 'Rattrape !', duree: 5, fond: ['#4a9fe0', '#64b2ec'], cam: [[0, 5, 11.2], [0, 3.9, 0]], monter(o) {
    const c = pizzaiolo({}, G); leverBras(c, 2.75); const cote = un([-1, 1]); c.position.x = cote * 1.7; const p = groupe(cote * alea(1.2, 2.7), 11, .1, G), but = -cote * alea(.2, 2.4), x0 = p.position.x; cylindre(1, 1.03, .12, '#f7dca4', 0, 0, 0, p, 36); tore(1, .1, '#efcf8c', 0, .02, 0, p).rotation.x = Math.PI / 2; fondre(p);
    const ombre = piece(new THREE.CircleGeometry(1, 28), new THREE.MeshBasicMaterial({ color: '#241a4d', transparent: true, opacity: .35, depthWrite: false }), 0, .04, .1, G); ombre.rotation.x = -Math.PI / 2; ombre.castShadow = ombre.receiveShadow = false;
    let t = 0, cible = c.position.x, pris = 0; const T = 3.1, suivre = (x) => { const a = M.ecranBrut(0, 2, 0)[0], b = M.ecranBrut(1, 2, 0)[0]; cible = Math.max(-3.3, Math.min(3.3, (x - a) / (b - a))); };
    return { appui: suivre, bouge: suivre, tick(dt, s, fini) { const av = c.position.x; c.position.x += (cible - av) * Math.min(1, dt * 16); c.rotation.z = Math.max(-.2, Math.min(.2, (av - c.position.x) * 1.2)); if (pris === 1) { p.position.x = c.position.x; p.rotation.x = .3; p.position.y = 3.5 + Math.abs(Math.sin(s * 9)) * .5; p.rotation.y += dt * 12; return; } if (pris === 2) return; t += dt; const u = Math.min(1, t / T); p.position.x = x0 + (but - x0) * lisse(u); p.position.y = 11 - 10.9 * u ** 1.7; p.rotation.y = t * 8; p.rotation.x = .42; p.rotation.z = Math.sin(t * 6) * .12; ombre.position.x = p.position.x; ombre.scale.setScalar(.4 + u * .7); if (fini) return;
      if (p.position.y < 3.5 && p.position.y > 2.6 && Math.abs(p.position.x - c.position.x) < 1.05) { pris = 1; o.gagne('Bien rattrapée !'); } else if (p.position.y <= .15) { pris = 2; p.rotation.set(0, 0, 0); p.scale.set(1.3, .5, 1.3); son.plaf(); o.perd('Par terre…'); } } };
  } },
  // Un coup de doigt vers le client.
  lance: { mot: 'Lance !', duree: 6, fond: ['#f0a030', '#f6b450'], rond: 1.5, cam: [[0, 5.4, 11.4], [0, 1.9, -.6]], monter(o) {
    const c = client(un(['Kevin', 'Josette', 'Léa', 'Dylan', 'Fatou']), G); c.position.z = -5; c.scale.setScalar(1.25); const sens = un([-1, 1]), ph = alea(0, 6); let p, vol = null, x0, y0, serre = false, t = 0; const neuve = () => { p = pizzaVive(un(RECETTES), G); fondre(p); p.position.set(0, 1.1, 4.4); p.scale.setScalar(.85); vol = null; }; neuve();
    const bouger = (x, y) => { if (y0 === undefined || vol || y0 - y < Math.max(34, M.dimensions.h * .055)) return; const dx = x - x0, dy = y0 - y; vol = { t: 0, x: Math.max(-6, Math.min(6, dx / dy * 9.4)) }; y0 = undefined; son.lance(); };
    return { appui(x, y) { x0 = x; y0 = y; }, bouge: bouger, leve() { y0 = undefined; }, tick(dt, s, fini) { t += dt; if (!serre) c.position.x = sens * Math.sin(t * 1.25 + ph) * 2.3; c.position.y = Math.abs(Math.sin(t * 7)) * .12; if (serre) { leverBras(c, 2.6); p.position.set(c.position.x, 3.6 + c.position.y, -4.6); p.rotation.y += dt * 6; return; } leverBras(c, .9 + Math.sin(t * 9) * .3); if (!vol) { p.position.y = 1.1 + Math.sin(s * 5) * .08; p.rotation.y += dt; return; } vol.t += dt / .5; const u = vol.t; p.position.set(vol.x * u, 1.1 + 1.1 * u + Math.sin(Math.min(1, u) * Math.PI) * 1.3, 4.4 - 9.4 * u); p.rotation.y += dt * 16;
      if (u >= 1 && !vol.vu) { vol.vu = true; if (!fini && Math.abs(vol.x - c.position.x) < 1.15) { serre = true; o.gagne('Dans les mains !'); } } if (u > 1.7 && !fini) { M.detruire(p); neuve(); } } };
  } },
  // Frotter jusqu'à ce que la table brille.
  essuie: { mot: 'Essuie !', duree: 6, fond: ['#8a6fd0', '#9d84de'], cam: [[0, 9.4, 5.6], [0, 1.2, .3]], monter(o) {
    etabli(6, 6.4); const C = ['#d23a28', '#fff6e4', '#5a3a24', '#e8a020'], l = [[-1.7, -1.9], [1.5, -1.7], [-.1, -.1], [-1.8, 1.7], [1.7, 1.6]].map(([x, z], i) => { const g = groupe(x + alea(-.3, .3), 1.33, z + alea(-.3, .3), G), c = C[i % 4]; for (let k = 0; k < 6; k++) { const m = cylindre(.34, .34, .03, c, k ? Math.cos(k * 1.25) * .46 : 0, k * .002, k ? Math.sin(k * 1.25) * .42 : 0, g, 16); m.castShadow = false; m.scale.set(k ? alea(.5, 1) : 1.5, 1, k ? alea(.5, 1) : 1.5); } fondre(g); return { g, reste: 1 }; });
    const e = groupe(0, 1.32, 3, G); boite(1.05, .34, .7, '#ffd23f', 0, .17, 0, e, .1); boite(1.05, .12, .7, '#3f9a5a', 0, .38, 0, e, .05); fondre(e); let der = null, bruit = 0, serre = false;
    const aller = (x, y) => { const q = M.viser(x, y, 1.35, new THREE.Vector3()); if (!q) return; const av = der ?? q, d = Math.hypot(q.x - av.x, q.z - av.z), L2 = d * d || 1; der = q; const ecart = (m) => { const u = Math.max(0, Math.min(1, ((m.x - av.x) * (q.x - av.x) + (m.z - av.z) * (q.z - av.z)) / L2)); return Math.hypot(m.x - av.x - u * (q.x - av.x), m.z - av.z - u * (q.z - av.z)); }; e.position.set(Math.max(-2.9, Math.min(2.9, q.x)), 1.32, Math.max(-3.1, Math.min(3.1, q.z))); if ((bruit += d) > 1) { bruit = 0; son.frotte(); } for (const m of l) if (m.reste > 0 && ecart(m.g.position) < 1.05) { m.reste -= Math.min(d, 2.1) * .42; m.g.scale.setScalar(Math.max(.001, .3 + m.reste * .7)); if (m.reste <= 0) { m.g.visible = false; son.touche(); } } if (!serre && l.every((m) => m.reste <= 0)) { serre = true; o.gagne('Table propre !'); } };
    return { appui(x, y) { der = null; serre || aller(x, y); }, bouge: (x, y) => serre || aller(x, y), tick() {} };
  } },
  // Un seul sonne. La banane, non.
  decroche: { mot: 'Décroche !', duree: 4.2, fond: ['#26a69a', '#3cb9ad'], cam: [[0, 9, 8.4], [0, 1.3, .3]], monter(o) {
    etabli(6.2, 5.6); const cases = melanger([0, 1, 2, 3, 4, 5]).map((i) => [(i % 3 - 1) * 1.9, i < 3 ? -1.35 : 1.25]), l = [], C = melanger(['#e8343f', '#ffc93a', '#f57fae', '#5cc8ff']);
    for (let i = 0; i < 3; i++) l.push(telephone(G, C[i])); for (const f of melanger(LEURRES).slice(0, 3)) { const g = groupe(0, 0, 0, G); f(g); l.push(g); } l.forEach((g, i) => { g.position.set(cases[i][0], 1.31, cases[i][1]); g.scale.setScalar(1.25); g.rotation.y = alea(-.35, .35); fondre(g); });
    const bon = l[0], ondes = [0, 1].map(() => { const t = tore(1, .05, '#fff6ea', bon.position.x, 1.36, bon.position.z, G); t.rotation.x = Math.PI / 2; t.castShadow = false; return t; }); let bruit = 0, rate = null, pris = false;
    return { appui(x, y) { const r = doigt() * 1.05, vus = l.map((g) => { const [a, b] = surEcran(g, .4); return [Math.hypot(a - x, b - y), g]; }).sort((a, b) => a[0] - b[0])[0]; if (vus[0] > r) return; if (vus[1] === bon) { pris = true; o.gagne('Allô, O2bof !'); } else { rate = vus[1]; o.perd(l.indexOf(rate) < 3 ? 'Il ne sonne pas !' : 'Ce n’est pas un téléphone !'); } },
      tick(dt, s, fini) { if (rate) rate.position.y = 1.31 + Math.abs(Math.sin(s * 10)) * .4; ondes.forEach((t, i) => { const u = (s * 1.5 + i / 2) % 1; t.visible = !fini; t.scale.setScalar(.6 + u * .75); }); if (pris) { bon.position.y += (2.6 - bon.position.y) * Math.min(1, dt * 9); bon.rotation.z = 0; return; } bon.rotation.z = Math.sin(s * 46) * .11; bon.position.y = 1.31 + Math.abs(Math.sin(s * 23)) * .1; if (!fini && (bruit -= dt) <= 0) { bruit = .75; son.sonnerie(); } } };
  } },
  // Les pigeons visent la pizza.
  chasse: { mot: 'Chasse-les !', duree: 7, fond: ['#e07aa0', '#ea8fb1'], cam: [[0, 8.2, 9.6], [0, 1.6, 0]], monter(o) {
    etabli(4.6, 4); const p = pizzaVive(RECETTES[3], G); p.cuire(1); fondre(p); p.position.y = 1.32; p.scale.setScalar(1.5); let t = 0, mange = null;
    const l = [0, 1, 2, 3].map((i) => { const g = pigeon(G), a = alea(-.35, .35) + un([0, Math.PI]) , r = 6.4; g.scale.setScalar(1.25); return { g, t0: i * 1.05, de: [Math.cos(a) * r * .85, alea(4, 5.4), Math.sin(a) * r * .6 - 1.4], fuite: null }; });
    return { appui(x, y) { const pres = l.filter((q) => !q.fuite && t > q.t0).map((q) => { const [a, b] = surEcran(q.g); return [Math.hypot(a - x, b - y), q]; }).sort((a, b) => a[0] - b[0])[0]; if (!pres || pres[0] > doigt() * 1.1) return; const q = pres[1]; q.fuite = { t: 0, de: q.g.position.clone(), x: Math.sign(q.de[0]) }; son.boing(); if (l.every((z) => z.fuite)) o.gagne('Pizza sauvée !'); },
      tick(dt, s, fini) { if (!fini) t += dt; for (const q of l) { q.g.battre(s + q.t0); if (q.fuite) { const f = q.fuite; f.t += dt; q.g.position.set(f.de.x + f.x * f.t * 9, f.de.y + f.t * 7, f.de.z); q.g.rotation.set(0, f.x > 0 ? 0 : Math.PI, f.t * 9); continue; } const u = Math.min(1, Math.max(0, (t - q.t0) / 2.3)); q.g.visible = t > q.t0; q.g.position.set(q.de[0] * (1 - u), q.de[1] + (1.95 - q.de[1]) * u + Math.sin(s * 8 + q.t0) * .08, q.de[2] * (1 - u)); q.g.rotation.y = q.de[0] > 0 ? Math.PI : 0; if (u >= 1 && !fini) { mange = q; son.plaf(); o.perd('Il a tout mangé !'); } } if (mange) { p.scale.setScalar(Math.max(.01, p.scale.x - dt * 2.4)); mange.g.rotation.z = Math.sin(s * 26) * .3 - .2; } } };
  } },
  // Le plus dur : ne rien faire.
  touchepas: { mot: 'Touche pas !', duree: 3.6, attendre: 'Bien résisté !', fond: ['#3b3360', '#4b4278'], cam: [[0, 6.4, 8.6], [0, 1.5, 0]], monter(o) {
    const b = groupe(0, 0, 0, G); boite(4, .8, 4, '#ffc93a', 0, .4, 0, b, .2); for (let i = 0; i < 4; i++) for (const q of [-1, 1]) boite(.42, .82, .04, '#2b2640', -1.5 + i, .4, q * 2, b, .01).rotation.z = .5; cylindre(1.5, 1.6, .3, '#8a93a8', 0, .92, 0, b, 36); fondre(b);
    const r = groupe(0, 1.05, 0, G); cylindre(1.2, 1.25, .5, '#e8343f', 0, .25, 0, r, 40); piece(new THREE.SphereGeometry(1.2, 32, 10, 0, 6.3, 0, Math.PI / 2), '#ff4a55', 0, .5, 0, r).scale.y = .3; const f = groupe(0, 4, 0, G); cylindre(.16, .16, .9, '#d9f23c', 0, .7, 0, f); cylindre(.5, 0, .7, '#d9f23c', 0, 0, 0, f, 20); fondre(f); o.interface(`<p class="tentation">${un(['Allez, appuie juste une fois…', 'Appuie, personne ne regarde !', 'Tu en meurs d’envie, appuie !'])}</p>`); let boum = 0;
    return { appui() { boum = .01; r.position.y = .72; son.petard(); o.perd('On avait dit non !'); }, tick(dt, s) { f.position.y = 3.3 + Math.abs(Math.sin(s * 6)) * .7; f.visible = !boum; if (boum) { boum += dt; b.position.x = r.position.x = Math.sin(s * 70) * .12; } else r.scale.setScalar(1 + Math.sin(s * 6) * .03); } };
  } },
  // Frotter jusqu'à ce que la pâte remplisse le cercle.
  etale: { mot: 'Étale !', duree: 5, fond: ['#d9873a', '#e59b52'], cam: [[0, 9, 5.8], [0, 1.2, .2]], monter(o) {
    etabli(5.6, 5.6); const c = tore(2.1, .06, '#d9f23c', 0, 1.33, 0, G); c.rotation.x = Math.PI / 2; c.castShadow = false; const p = groupe(0, 1.31, 0, G); cylindre(1, 1.03, .12, '#f7dca4', 0, .06, 0, p, 44); tore(.95, .09, '#efcf8c', 0, .12, 0, p).rotation.x = Math.PI / 2; fondre(p);
    let r = .75, der = null, bruit = 0; const poser = () => p.scale.set(r, 1 + (2.05 - r) * 1.3, r); poser();
    return { appui(x, y) { der = [x, y]; }, leve() { der = null; }, bouge(x, y) { if (!der || r >= 2.05) return; const d = Math.hypot(x - der[0], y - der[1]) / M.dimensions.l; der = [x, y]; const q = M.viser(x, y, 1.4, new THREE.Vector3()); if (!q || Math.hypot(q.x, q.z) > 2.6) return; r = Math.min(2.05, r + d * .24); poser(); if ((bruit += d) > .22) { bruit = 0; son.frotte(); } if (r >= 2.05) o.gagne('Bien étalée !'); }, tick(dt) { p.rotation.y += dt * .3; } };
  } },
  // Trois coups de roulette, chacun le long de sa ligne.
  coupe: { mot: 'Coupe !', duree: 5.5, fond: ['#c9455e', '#d85e75'], cam: [[0, 8.6, 5.2], [0, 1.2, .3]], monter(o) {
    etabli(5.6, 5.2); const p = pizzaVive(un(RECETTES), G); p.cuire(1); fondre(p); p.position.y = 1.31; p.scale.setScalar(1.95); const ordre = melanger([0, 1, 2]), base = alea(0, 1), H = 1.79, cote = 1.75; let n = 0, der = null, deb = null, serre = false;
    const guide = groupe(0, H, 0, G); for (let i = 0; i < 7; i++) boite(.36, .03, .1, '#d9f23c', -1.95 + i * .65, 0, 0, guide, .01).castShadow = false; fondre(guide); const placer = () => { guide.rotation.y = base + ordre[n] * Math.PI / 3; }; placer();
    const roue = groupe(0, -9, 0, G); cylindre(.42, .42, .06, '#d9dbe4', 0, .3, 0, roue, 24).rotation.x = Math.PI / 2; cylindre(.09, .11, 1, '#e8343f', .5, .95, 0, roue).rotation.z = -.7; fondre(roue);
    const point = (x, y) => M.viser(x, y, H, new THREE.Vector3());
    return { appui(x, y) { deb = der = point(x, y); }, leve() { deb = der = null; roue.position.y = -9; }, bouge(x, y) { const q = point(x, y); if (!q || !deb || serre) return; der = q; roue.position.set(q.x, H - .12, q.z); const a = guide.rotation.y, ux = Math.cos(a), uz = -Math.sin(a), le = (z) => z.x * ux + z.z * uz, ec = (z) => Math.abs(z.x * uz - z.z * ux); if (ec(q) > .75) { deb = q; return; } if (ec(deb) > .75) { deb = q; return; } if (Math.abs(le(q) - le(deb)) < 2 * cote * .8) return;
      const t = boite(3.85, .03, .07, '#7a3a1c', 0, H - .06, 0, G, .01); t.rotation.y = a; t.castShadow = false; son.touche(); son.lance(); n++; deb = null; if (n === 3) { serre = true; guide.visible = false; o.gagne('Six parts égales !'); } else placer(); }, tick(dt, s) { guide.position.y = H + Math.abs(Math.sin(s * 7)) * .04; } };
  } },
  // Taper vite pour que le feu reprenne.
  souffle: { mot: 'Souffle !', duree: 4.5, fond: ['#40406a', '#525283'], cam: [[0, 4.8, 8.4], [0, 1.8, 0]], monter(o) {
    const b = groupe(0, 0, 0, G); for (let i = 0; i < 5; i++) { const a = i * 1.26, x = cylindre(.22, .26, 2.3, i % 2 ? '#7a4a28' : '#8f5a34', Math.cos(a) * .55, .42, Math.sin(a) * .55, b, 10); x.rotation.set(Math.sin(a) * -1.15, 0, Math.cos(a) * 1.15); } for (let i = 0; i < 11; i++) boule(.33, '#8a93a8', Math.cos(i * .571) * 1.9, .2, Math.sin(i * .571) * 1.9, b); for (let i = 0; i < 9; i++) boule(.16, i % 2 ? '#ff5a1f' : '#ff9a3c', Math.cos(i * 2.4) * .6, .3, Math.sin(i * 2.4) * .6, b); fondre(b);
    const f = groupe(0, .3, 0, G); [['#ff5a1f', 1, 2.9, 0], ['#ff9a1f', .68, 2.1, .52], ['#ffd23f', .4, 1.35, .86]].forEach(([c, r, h, z]) => { piece(new THREE.ConeGeometry(r, h, 18), c, 0, h / 2, z, f).castShadow = false; }); o.interface('<p class="tentation">Tape vite sur l’écran !</p>'); let u = .18, gros = 0;
    return { appui() { if (gros) return; u += .1; son.feu(); if (u >= 1) { gros = 1; o.gagne('Le feu est reparti !'); } }, tick(dt, s, fini) { if (!fini) u = Math.max(.1, u - dt * .16); const k = (gros ? 1.35 : u) * (1 + Math.sin(s * 17) * .06), l = Math.max(.12, k); f.scale.x += (l - f.scale.x) * Math.min(1, dt * 14); f.scale.z = f.scale.x; f.scale.y = f.scale.x * (1 + Math.sin(s * 23) * .07); } };
  } },
  // Un petit calcul, trois réponses.
  monnaie: { mot: 'Rends la monnaie !', duree: 7, fond: ['#3f8f6a', '#53a57e'], cam: [[0, 4.2, 8.6], [0, 2.1, 0]], monter(o) {
    const nom = un(['Josette', 'Kevin', 'Léa', 'Dylan', 'Fatou']), c = client(nom, G); c.position.z = -1.2; c.scale.setScalar(1.35); const t = groupe(0, 0, .6, G); boite(6, 1.5, 1.3, '#c98d4e', 0, .75, 0, t, .1); boite(6.3, .16, 1.6, '#8a5a34', 0, 1.55, 0, t, .05); fondre(t);
    const billet = un([10, 20]), prix = billet === 10 ? un([6, 7, 8, 9]) : un([11, 12, 13, 14, 16, 17, 18]), bon = billet - prix, choix = [bon]; for (const e of melanger([-2, -1, 1, 2, 3])) if (choix.length < 3 && bon + e > 0) choix.push(bon + e); choix.sort((a, b) => a - b);
    const b = groupe(.9, 1.7, 1, G); boite(1.5, .05, .8, billet === 10 ? '#e58a7a' : '#7fa8d8', 0, 0, 0, b, .02); boite(1.1, .055, .5, billet === 10 ? '#f3b3a6' : '#a9c6e8', 0, 0, 0, b, .02); fondre(b); b.rotation.set(.35, -.2, 0);
    o.interface(`<div class="modele addition"><span>La pizza coûte <b>${prix} €</b>.<br>${nom} donne <b>${billet} €</b>.</span></div><div class="bacs sommes">${choix.map((x) => `<button data-choix="${x}">${x} €</button>`).join('')}</div>`); let fin = 0;
    return { choix(x, q) { if (+x === bon) { q.classList.add('mis'); fin = 1; son.caisse(); o.gagne('Le compte est bon !'); } else { q.classList.add('faux'); fin = -1; o.perd(`Il fallait rendre ${bon} € !`); } }, tick(dt, s) { leverBras(c, fin > 0 ? 2.5 : .5 + Math.sin(s * 5) * .15); c.position.y = fin > 0 ? Math.abs(Math.sin(s * 9)) * .3 : 0; if (fin < 0) c.rotation.y = Math.sin(s * 18) * .3; } };
  } },
};
// Les gros défis : tous les dix, ils rendent une vie.
export const GROS = {
  // Trois pizzas dans le bec grand ouvert.
  gaver: { mot: 'Nourris-le !', duree: 17, fond: ['#5a7fd0', '#7496e0'], rond: 1.7, cam: [[0, 5.6, 12.4], [0, 2.5, -.6]], monter(o) {
    const g = groupe(0, 0, -5, G), corps = groupe(0, 2, 0, g); boule(1.7, '#8d97ab', 0, 0, 0, corps); boule(1.25, '#c9cfdb', 0, -.2, .62, corps); for (const q of [-1, 1]) boite(.3, 1.7, 1.5, '#6d778c', q * 1.62, 0, -.1, corps, .14); fondre(corps); for (const q of [-1, 1]) cylindre(.09, .09, .9, '#ff9a3c', q * .55, .4, .2, g); const t = groupe(0, 3.9, .3, g), crane = groupe(0, 0, 0, t); boule(1.05, '#5f7a8f', 0, 0, 0, crane); for (const q of [-1, 1]) { boule(.33, '#fffaf0', q * .48, .4, .8, crane); boule(.16, '#17131f', q * .48, .4, 1.08, crane); } fondre(crane);
    const bec = (s) => { const b = groupe(0, -.12, .85, t), m = piece(new THREE.ConeGeometry(.55, 1.1, 20, 1, false, 0, Math.PI), '#ffab1a', 0, 0, .45, b); m.rotation.set(Math.PI / 2, s > 0 ? -Math.PI / 2 : Math.PI / 2, 0); return b; }, haut = bec(1), bas = bec(-1), gosier = boule(.4, '#7a1f2c', 0, -.14, .95, t);
    o.interface('<p class="tentation">Lance quand son bec est ouvert</p>'); let p, vol = null, x0, y0, temps = 0, n = 0, avale = 0, refus = 0; const neuve = () => { p = pizzaVive(un(RECETTES), G); p.cuire(1); fondre(p); p.position.set(0, 1.1, 5); p.scale.setScalar(.85); vol = null; }; neuve(); const ouvert = () => temps % 2.2 > .85;
    return { appui(x, y) { x0 = x; y0 = y; }, leve() { y0 = undefined; }, bouge(x, y) { if (y0 === undefined || vol || y0 - y < Math.max(34, M.dimensions.h * .055)) return; vol = { t: 0, x: Math.max(-6, Math.min(6, (x - x0) / (y0 - y) * 9)) }; y0 = undefined; son.lance(); },
      tick(dt, s, fini) { temps += dt; const w = n === 3 ? 0 : Math.sin(temps * .95) * 1.9; g.position.x += (w - g.position.x) * Math.min(1, dt * 6); avale = Math.max(0, avale - dt); refus = Math.max(0, refus - dt); const k = !fini && ouvert() && !avale ? .62 : 0; haut.rotation.x += (-k - haut.rotation.x) * Math.min(1, dt * 14); bas.rotation.x = -haut.rotation.x; gosier.visible = haut.rotation.x < -.15; const gros = 1 + n * .16 + (avale > 0 ? Math.sin(avale * 20) * .06 : 0); corps.scale.set(gros, 1 + n * .05, gros); t.rotation.z = refus > 0 ? Math.sin(refus * 30) * .25 : Math.sin(s * 3) * .06; t.position.y = 3.9 + n * .1; if (n === 3) g.position.y += dt * 3;
        if (!vol) { p.position.y = 1.1 + Math.sin(s * 5) * .08; p.rotation.y += dt; return; } vol.t += dt / .5; const u = vol.t; p.position.set(vol.x * u, 1.1 + 2.7 * u + Math.sin(Math.min(1, u) * Math.PI), 5 - 8.6 * u); p.rotation.y += dt * 16; if (u >= 1 && !vol.vu) { vol.vu = true; if (!fini && Math.abs(vol.x - g.position.x) < 1.25) { if (ouvert() && !avale) { n++; avale = .5; M.detruire(p); son.boing(); if (n === 3) { neuve(); p.visible = false; vol = null; return o.gagne('Il est calé !'); } neuve(); return; } refus = .5; son.plaf(); vol.x += 5 * Math.sign(vol.x - g.position.x || 1); } } if (u > 1.7) { M.detruire(p); neuve(); if (fini) p.visible = false; } } };
  } },
  // Empiler les boîtes sans faire tomber la pile.
  empile: { mot: 'Empile !', duree: 20, fond: ['#c0622e', '#d47a44'], cam: [[0, 5, 11], [0, 3, 0]], monter(o) {
    const L = 2.4, E = .62, BUT = 6; boite(3.4, .8, 3, '#8a5a34', 0, .4, 0, G, .1); const boites = [], tombes = []; let dessus = { x: 0, l: L }, n = 0, bouge, temps = 0, serre = false;
    const faire = (l, x, y) => { const g = groupe(x, y, 0, G); boite(l, E - .06, 2.2, n % 2 ? '#f1dfba' : '#e0c48f', 0, 0, 0, g, .04); boite(l * .5, .3, .03, '#e8343f', 0, 0, 1.1, g, .01); return fondre(g); }, neuve = () => { temps = Math.random() < .5 ? 0 : Math.PI; bouge = { g: faire(dessus.l, 0, 1.12 + n * E + .0), l: dessus.l }; }; neuve();
    o.interface('<p class="tentation">Touche pour poser la boîte</p>');
    return { appui() { if (serre) return; const x = bouge.g.position.x, e = x - dessus.x, l = dessus.l - Math.abs(e); M.detruire(bouge.g); if (l < .3) { serre = true; const g = faire(bouge.l, x, 1.12 + n * E); tombes.push({ g, v: 0, s: Math.sign(e) }); return o.perd('La pile est tombée !'); }
        const net = Math.abs(e) < .13, nx = net ? dessus.x : dessus.x + e / 2, nl = net ? dessus.l : l; if (!net) tombes.push({ g: faire(Math.abs(e), nx + Math.sign(e) * (nl / 2 + Math.abs(e) / 2), 1.12 + n * E), v: 0, s: Math.sign(e) }); boites.push(faire(nl, nx, 1.12 + n * E)); dessus = { x: nx, l: nl }; n++; net ? son.monte(n) : son.pose(); if (n === BUT) { serre = true; return o.gagne('Six boîtes empilées !'); } neuve(); },
      tick(dt, s, fini) { temps += dt * (1.75 + n * .13); if (!serre) bouge.g.position.x = Math.cos(temps) * 2.7; for (const q of tombes) { q.v += dt * 14; q.g.position.y -= q.v * dt; q.g.position.x += q.s * dt * 1.6; q.g.rotation.z -= q.s * dt * 3; if (q.g.position.y < -3) q.g.visible = false; } } };
  } },
};
