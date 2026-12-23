// Les gestes des deux pizzaiolos : au travail, et quand ça dérape.
import { boite, boule, cylindre, tore, groupe, fondre } from './base.js';

const PI2 = Math.PI * 2, hasard = (a, b) => a + Math.random() * (b - a);
// pose : bras [[x, z], [x, z]], ry (tourne), rx (se penche), rz (balance), y (saute). vite : à quelle allure on y va.
function prendre(g, pose, dt, vite = 9) {
  const k = 1 - Math.exp(-vite * dt), r = g.rotation;
  g.userData.bras.forEach((b, i) => { b.rotation.x += (pose.bras[i][0] - b.rotation.x) * k; b.rotation.z += (pose.bras[i][1] - b.rotation.z) * k; });
  r.y += ((pose.ry ?? 0) - r.y) * k; r.x += ((pose.rx ?? 0) - r.x) * k; r.z += ((pose.rz ?? 0) - r.z) * k; g.position.y += ((pose.y ?? 0) - g.position.y) * Math.min(1, k * 1.6);
  g.userData.pieds[1].rotation.x += (-(pose.pied ?? 0) - g.userData.pieds[1].rotation.x) * k;
}
const HANCHES = [[-.45, -.85], [-.45, .85]], TETE = [[-2.4, .5], [-2.4, -.5]], REPOS = [[-.15, -.32], [-.15, .32]];

// --- Le pizzaiolo ---
let galette, boulette, chef = { acte: null, t: 0, bientot: 6 }, second = { acte: null, t: 0, appel: 0 };
const TOURS = [.95, 1.3, 1.65], TOUR = .85, MONTE = .55;
export function reagir(qui, acte) { const q = qui === 'chef' ? chef : second; q.acte = acte; q.t = 0; if (acte === 'decroche') { second.acte = null; second.appel = 4.5; } }
export const occupe = () => chef.acte === 'lancer' || chef.acte === 'rate';
export function calmer() { chef = { acte: null, t: 0, bientot: hasard(3, 6) }; second = { acte: null, t: 0, appel: 0 }; if (galette) galette.visible = boulette.visible = false; }

const DUREES = { desole: 2.6, honte: 2, joie: 1.3 };
// libre : il a les mains libres et on le voit. travaille : il garnit, abaisse ou frotte. ditOups : appelé quand la pâte lui retombe dessus.
export function mimerChef(g, dt, s, { libre, travaille, ditOups }) {
  if (!galette) {
    galette = groupe(); cylindre(.5, .52, .06, '#f7dca4', 0, 0, 0, galette, 28); tore(.5, .05, '#efcf8c', 0, .02, 0, galette).rotation.x = Math.PI / 2; for (const [x, z] of [[.2, .1], [-.25, .05], [.02, -.26]]) boule(.05, '#fff6e4', x, .035, z, galette).scale.y = .012; fondre(galette); galette.visible = false;
    boulette = groupe(); boule(.2, '#f7dca4', 0, 0, 0, boulette); fondre(boulette); boulette.visible = false;
  }
  const c = chef; c.t += dt;
  if (!libre && occupe()) { c.acte = null; c.bientot = hasard(5, 9); }
  if (!c.acte && libre && (c.bientot -= dt) <= 0) { c.acte = Math.random() < .16 ? 'rate' : 'lancer'; c.t = 0; }
  galette.visible = occupe();
  const x = g.position.x, z = g.position.z;
  if (occupe()) {
    const vol = c.t - MONTE, n = Math.floor(vol / TOUR), u = vol / TOUR - n, fin = MONTE + TOUR * 3, r = .62 + Math.min(1, Math.max(0, vol) / (TOUR * 3)) * .5;
    galette.rotation.y = s * 9; galette.scale.set(r, 1, r); galette.rotation.x = galette.rotation.z = 0;
    if (vol < 0) { galette.position.set(x, 1.75 + c.t / MONTE, z + .75); return prendre(g, { bras: [[-1.5 - c.t * 2, .1], [-1.5 - c.t * 2, -.1]] }, dt, 12); }
    if (n < 3) { const h = 4 * u * (1 - u) * TOURS[n]; galette.position.set(x + Math.sin(u * PI2) * .05, 2.8 + h, z + .5 - u * .02); galette.rotation.x = Math.sin(u * PI2) * .35; const haut = u < .2 || u > .82; return prendre(g, { bras: haut ? [[-2.85, .12], [-2.85, -.12]] : [[-2.35, -.1], [-2.35, .1]], y: haut ? .05 : 0, rx: -.06 }, dt, 16); }
    if (c.acte === 'rate') { // Elle lui retombe sur la tête
      const k = c.t - fin; if (k - dt <= 0) ditOups?.();
      if (k < 1.9) { galette.position.set(x, 3.16 + Math.max(0, .12 - k) * 2, z); galette.scale.set(1.15, 1.6, 1.15); galette.rotation.set(.12, .4, .1); return prendre(g, { bras: k < .5 ? [[-.9, -1.1], [-.9, 1.1]] : HANCHES, rz: Math.sin(k * 7) * .04, ry: .35 }, dt, 10); }
    } else if (c.t - fin < .4) { const k = (c.t - fin) / .4; galette.position.set(x, 2.8 - k * 1.3, z + .5 + k * .7); return prendre(g, { bras: [[-1.9, .1], [-1.9, -.1]] }, dt, 14); }
    c.acte = null; c.bientot = hasard(9, 17); galette.visible = false;
  }
  if (c.acte && c.t > DUREES[c.acte]) c.acte = null;
  if (c.acte === 'desole' && !travaille) return prendre(g, c.t < .9 ? { bras: [[-2.7, -.5], [-2.7, .5]], ry: 1.05, y: .06 } : { bras: HANCHES, ry: 1.05 + Math.sin(c.t * 9) * .14, rz: Math.sin(c.t * 4.5) * .04 }, dt, 10); // « Mais c'est pas vrai ! »
  if (c.acte === 'desole') return prendre(g, { bras: [[-.95 + Math.sin(s * 6) * .16, -.12], [-.95 + Math.sin(s * 6 + 2) * .16, .12]], ry: .55 + Math.sin(c.t * 9) * .1 }, dt, 9);
  if (c.acte === 'honte') return prendre(g, { bras: [[-.2, -.3], [-2.5, -.55]], rx: .14, rz: Math.sin(c.t * 6) * .035 }, dt, 11); // la main sur le front
  if (c.acte === 'joie' && !travaille) return prendre(g, { bras: [[-.4, -.5], [-2.9 + Math.sin(c.t * 14) * .25, .25]], y: Math.abs(Math.sin(c.t * 7)) * .16 }, dt, 14);
  prendre(g, travaille ? { bras: [[-.95 + Math.sin(s * 6) * .16, -.12], [-.95 + Math.sin(s * 6 + 2) * .16, .12]], y: Math.abs(Math.sin(s * 2.2)) * .04 } : { bras: [[-.15 + Math.sin(s * 2) * .08, -.32], [-.15 + Math.sin(s * 2 + 1) * .08, .32]], y: Math.abs(Math.sin(s * 2.2)) * .04, ry: Math.sin(s * .5) * .1 }, dt, 14);
}

// p : 0 pelle droite à côté de lui, 1 pelle à plat, enfoncée dans la bouche du four.
const BOUCHE = 2.3; // il pivote face au four pour y glisser la pelle
function tenirPelle(o, p, dt) {
  const k = 1 - Math.exp(-11 * dt), h = Math.min(1, p * 2.2); // elle se couche d'abord, puis avance
  o.rotation.x += (h * Math.PI / 2 - o.rotation.x) * k; o.position.x += (.62 - h * .5 - o.position.x) * k; o.position.y += (.95 + h * .62 - o.position.y) * k; o.position.z += (.4 + Math.max(0, p - .45) * 1.1 - o.position.z) * k;
}
function enfourner(g, pelle, p, dt) { tenirPelle(pelle, p, dt); prendre(g, { bras: [[-1.5 - p * .1, .35], [-1.5 - p * .1, -.15]], ry: BOUCHE, rx: Math.max(0, p - .4) * .14 }, dt, 12); }

// Le chef au four, pelle en main. geste : secondes depuis sa dernière manœuvre.
export function mimerChefAuFour(g, dt, s, actif, geste) {
  let o = g.userData.pelle;
  if (!o) { o = g.userData.pelle = groupe(.62, .95, .4, g); cylindre(.035, .035, 1.75, '#a5763f', 0, .45, 0, o, 8); boite(.52, .56, .035, '#c9cdd8', 0, 1.55, 0, o, .017); boite(.12, .2, .05, '#a5763f', 0, 1.24, 0, o, .02); }
  o.visible = actif; if (!actif) return;
  if (galette) galette.visible = false;
  if (geste < 1.1) return enfourner(g, o, Math.sin(geste / 1.1 * Math.PI), dt);
  tenirPelle(o, 0, dt);
  prendre(g, { bras: [[-.2, -.32], [-.75, .3]], ry: .9 + Math.sin(s * 1.1) * .15, y: Math.abs(Math.sin(s * 2.6)) * .035 }, dt, 9);
}

// --- L'associé --- angle : vers où regarde son poste. sonne : le téléphone sonne.
export function mimerAssocie(g, dt, s, { poste, actif, angle, sonne, brule }) {
  const a = second, o = g.userData.outils; a.t += dt; a.appel -= dt;
  const dit = actif && poste === 'telephone' && (a.appel > 0 || sonne);
  o.pelle.visible = actif && poste === 'four' && a.acte !== 'gaffeFour'; o.combine.visible = actif && poste === 'telephone'; o.paton.visible = actif && poste === 'pate' && !(a.acte === 'gaffePate' && a.t < 1.9);
  if (boulette) boulette.visible = false;
  if (a.acte) {
    const t = a.t;
    if (a.acte === 'gaffeFour' && t < 2.5) return prendre(g, t < 1.2 ? { bras: [[-1.5 + Math.sin(t * 34) * .3, -.25], [-1.1, .4]], y: Math.abs(Math.sin(t * 9)) * .28, ry: angle * .4 } : { bras: TETE, ry: Math.sin(t * 5) * .15, rx: .08 }, dt, 15); // aïe, ça brûle
    if (a.acte === 'gaffePate' && t < 2.5) { // la boule lui échappe et roule par terre
      const u = Math.min(1, t / .75); if (boulette && t < 1.9) { boulette.visible = true; const p = g.position, r = Math.max(0, t - .75); boulette.position.set(p.x + .35 + u * .75 + r * .35, Math.max(.2, 1.6 + Math.sin(u * Math.PI) * .9 - u * 1.4 + Math.abs(Math.sin(r * 7)) * .25 * Math.max(0, 1 - r)), p.z + .7 + u * .5); boulette.rotation.z = -t * 6; }
      return prendre(g, t < .8 ? { bras: [[-2.4 + Math.sin(t * 20) * .5, -.3], [-1.9 + Math.sin(t * 20 + 2) * .5, .3]], ry: .5 } : { bras: TETE, ry: .7, rx: .16 }, dt, 14);
    }
    if (a.acte === 'gaffeTelephone' && t < 2.4) return prendre(g, t < 1.3 ? { bras: [[-1.55, -.7], [-.4, .5]], ry: angle + .5, rz: -.12 } : { bras: [[-.8, -.95], [-.8, .95]], ry: angle, y: .07 }, dt, 11); // le combiné loin de l'oreille, puis les épaules
    if (a.acte === 'sortie') { if (t < 1.1) return enfourner(g, o.pelle, Math.cos(t / 1.1 * Math.PI / 2), dt); a.acte = 'fier'; a.t = 0; }
    tenirPelle(o.pelle, 0, dt);
    if (a.acte === 'fier' && t < 1) return prendre(g, { bras: [[-.4, -.7], [-2.7, .2]], ry: angle * .4, y: Math.abs(Math.sin(t * 9)) * .12 }, dt, 13);
    a.acte = null;
  }
  const rebond = Math.abs(Math.sin(s * 2.6)) * .035;
  if (!actif) return prendre(g, { bras: REPOS, y: rebond, ry: Math.sin(s * .8) * .12 }, dt, 7);
  if (poste === 'four') {
    const u = s % 7; // il surveille, tourne une pizza à la pelle, s'éponge le front
    if (u > 3 && u < 5 && brule) return enfourner(g, o.pelle, Math.sin((u - 3) / 2 * Math.PI), dt);
    tenirPelle(o.pelle, 0, dt);
    if (u >= 5.6 && u < 6.7) return prendre(g, { bras: [[-2.45, .5 + Math.sin(s * 9) * .15], [-.75, .3]], ry: angle * .5, y: rebond }, dt, 10);
    return prendre(g, { bras: [[-.2, -.32], [-.75, .3]], ry: angle + Math.sin(s * 1.1) * .15, rx: brule ? .06 : 0, y: rebond }, dt, 9);
  }
  if (poste === 'pate') { // il abaisse un pâton du centre vers les bords, puis la fait sauter
    const u = s % 4.2;
    if (u < 3) { // trois pressions : la boule s'aplatit et s'élargit
      const k = u / 3, f = Math.abs(Math.sin(u * Math.PI * 1.5));
      o.paton.position.y = 1.55; o.paton.rotation.y = 0; o.paton.scale.set(.7 + k * .6, 1.5 - k * .8, .7 + k * .6);
      return prendre(g, { bras: [[-1.1 + f * .14, .08 + f * (.15 + k * .35)], [-1.1 + f * .14, -.08 - f * (.15 + k * .35)]], ry: angle, rx: .08 + f * .07 }, dt, 14);
    }
    const v = (u - 3) / 1.2, h = Math.sin(v * Math.PI); // elle s'envole en tournant
    o.paton.position.y = 1.55 + h * 1.1; o.paton.rotation.y = v * 14; o.paton.scale.set(1.3, .7, 1.3);
    return prendre(g, { bras: h > .5 ? [[-2.6, .12], [-2.6, -.12]] : [[-1.7, .1], [-1.7, -.1]], ry: angle, rx: -.05 }, dt, 14);
  }
  if (poste === 'garniture') return prendre(g, { bras: [[-.95 + Math.sin(s * 6) * .16, -.12], [-.95 + Math.sin(s * 6 + 2) * .16, .12]], y: rebond }, dt, 12); // il garnit à ta place
  if (dit) return prendre(g, { bras: [[-2.55, .28], sonne ? [-.4, .6] : [-1.1 + Math.sin(s * 5) * .45, .35 + Math.sin(s * 3.1) * .25]], ry: angle + Math.sin(s * 1.7) * .2, rz: Math.sin(s * 2.3) * .04, y: rebond }, dt, 11); // il parle avec les mains
  prendre(g, { bras: [[-1.15, .75], [-1.25 + Math.sin(s * 8) * .05, -.75]], ry: angle + Math.sin(s * .9) * .3, y: rebond, pied: Math.max(0, Math.sin(s * 8)) * .35 }, dt, 8); // il attend en tapant du pied
}
