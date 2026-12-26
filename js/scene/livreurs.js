// Lucien et son vélo, Bébert à pied, Enzo et son scooter.
import { boite, boule, cylindre, tore, groupe, fondre, detruire, rond } from './base.js';
import { corps } from './persos.js';

const roue = (p, x, r) => { const t = tore(r, .055, '#2b2640', x, r, 0, p); cylindre(.05, .05, .1, '#c9c4bb', x, r, 0, p, 10).rotation.x = Math.PI / 2; for (let i = 0; i < 3; i++) boite(r * 1.9, .025, .025, '#c9c4bb', x, r, 0, p, .01).rotation.z = i * Math.PI / 3; return t; };
const tube = (p, c, x1, y1, x2, y2, r = .05) => { const m = cylindre(r, r, 1, c, (x1 + x2) / 2, (y1 + y2) / 2, 0, p, 8); m.scale.y = Math.hypot(x2 - x1, y2 - y1); m.rotation.z = Math.atan2(y2 - y1, x2 - x1) - Math.PI / 2; };
const colis = (p, x, y, z = 0) => { if (grands) { boite(.84, .86, .84, '#2b2833', x, y + .12, z, p, .06); boite(.86, .1, .86, '#ffb02e', x, y + .22, z, p, .02); boite(.88, .1, .88, '#c9cdd8', x, y + .56, z, p, .04); return; } boite(.72, .58, .72, '#e8343f', x, y, z, p, .06); boite(.76, .1, .76, '#fff6ea', x, y + .3, z, p, .04); };
const casque = (p, c) => { boule(.42, c, 0, 2.03, -.03, p).scale.y *= .8; boite(.6, .07, .3, c, 0, 1.98, .3, p, .03); };
function pilote(p, c, peau, x, y, tete) { const g = corps(c, peau, p); g.position.set(x, y, 0); g.rotation.y = Math.PI / 2; g.scale.setScalar(.92); tete(g); g.userData.pieds.forEach((b) => { b.userData.libre = false; }); g.userData.bras.forEach((b) => { b.userData.libre = false; b.rotation.x = -1.15; }); return g; }

// Tous regardent vers +x.
const MODELES = {
  velo(g) {
    roue(g, -.72, .46); roue(g, .72, .46); const c = '#2f86e0';
    tube(g, c, -.72, .46, -.2, 1.02); tube(g, c, -.2, 1.02, .5, 1.02); tube(g, c, .05, .46, -.2, 1.02); tube(g, c, .05, .46, .5, 1.02); tube(g, c, -.72, .46, .05, .46); tube(g, c, .72, .46, .46, 1.24); boite(.08, .06, .62, '#2b2640', .46, 1.26, 0, g, .03); boite(.34, .1, .2, '#2b2640', -.24, 1.1, 0, g, .05);
    colis(g, -.88, 1.3); pilote(g, '#5fae2e', '#ffcfa3', -.12, .52, (p) => { casque(p, '#ffffff'); for (const q of [-1, 1]) boule(.1, '#c9c9d6', q * .09, 1.72, .36, p).scale.set(.13, .055, .06); });
  },
  scooter(g) {
    const c = '#ff7a1f'; for (const x of [-.7, .74]) { const t = cylindre(.3, .3, .2, '#2b2640', x, .3, 0, g); t.rotation.x = Math.PI / 2; const e = cylindre(.13, .13, .22, '#c9c4bb', x, .3, 0, g); e.rotation.x = Math.PI / 2; }
    boite(1, .56, .5, c, -.52, .72, 0, g, .2); boite(.8, .12, .5, c, .2, .42, 0, g, .05); boite(.16, 1, .54, c, .62, .85, 0, g, .07).rotation.z = .22; boite(.44, .16, .3, c, .74, .62, 0, g, .07); boite(.08, .07, .72, '#2b2640', .5, 1.4, 0, g, .03); boule(.13, '#fff2b8', .66, 1.24, 0, g); boite(.7, .14, .42, '#2b2640', -.42, 1.04, 0, g, .06);
    colis(g, -.98, 1.38); pilote(g, '#e8343f', '#c98a5e', -.22, .5, (p) => { boule(.44, '#241a4d', 0, 1.97, -.05, p); boite(.52, .2, .1, '#7ec8e3', 0, 1.95, .36, p, .05); });
  },
  pied(g) {
    const p = corps('#c79bf2', '#ffcfa3', g); p.rotation.y = Math.PI / 2; boule(.4, '#ffc93a', 0, 2, -.03, p).scale.y *= .8; boite(.44, .06, .32, '#ffc93a', 0, 2.05, .38, p, .03); for (const q of [-1, 1]) boule(.1, '#8a5a3b', q * .09, 1.72, .36, p).scale.set(.13, .055, .06);
    p.userData.pieds.forEach((b) => { b.userData.libre = false; }); p.userData.bras.forEach((b, i) => { b.userData.libre = false; b.rotation.x = -1.3; b.rotation.z = (i ? -1 : 1) * .1; }); boite(.85, .13, .85, '#f1dfba', 0, 1.22, .78, p, .03); boite(.5, .02, .5, '#e8343f', 0, 1.295, .78, p, .01);
  },
};
// Au premier plan, là où ils ne cachent ni les clients ni l'associé.
const PLACES = { velo: [-1.5, 5.55], pied: [-.02, 5.75], scooter: [2, 5.45] }, ECHELLE = .8;
const flotte = {}; let recul = 0;
// Les journées spéciales installent leur décor devant la file : les livreurs se garent un cran plus bas.
export const reculer = (r) => { recul = r; for (const [id, g] of Object.entries(flotte)) g.position.z = PLACES[id][1] + r; };

let grands = false, guides = false;
// Le GPS : une épingle de carte flotte au-dessus de chacun.
const epingle = (p, x, y) => { boule(.2, '#e8343f', x, y, 0, p); cylindre(.17, .01, .3, '#e8343f', x, y - .21, 0, p, 14); for (const q of [-1, 1]) boule(.09, '#ffffff', x, y + .02, q * .13, p); };
export function garer(ids, sacs = false, gps = false) {
  if (sacs !== grands || gps !== guides) { grands = sacs; guides = gps; for (const id of Object.keys(flotte)) { detruire(flotte[id]); delete flotte[id]; } }
  for (const id of ids) if (!flotte[id]) { const g = groupe(); MODELES[id](g); if (gps) epingle(g, ...{ velo: [-.12, 2.95], pied: [0, 2.85], scooter: [-.22, 2.95] }[id]); fondre(g); rond(g, id === 'pied' ? .75 : 1.5, .6); g.scale.setScalar(ECHELLE); g.position.set(PLACES[id][0], 0, PLACES[id][1] + recul); flotte[id] = g; } for (const [id, g] of Object.entries(flotte)) g.visible = ids.includes(id); }
// courses : { id: { t, fin } | null }
export function animerLivreurs(ids, courses, s) {
  for (const id of ids) {
    const g = flotte[id], k = courses[id], [x, z] = PLACES[id]; if (!g) continue; const v = id === 'pied' ? 3.2 : id === 'velo' ? 5 : 9, loin = 13, duree = (loin - x) / v;
    let px = x, sens = 1, roule = false;
    if (k && k.t < duree) { px = x + v * k.t; roule = true; } else if (k && k.fin - k.t < duree) { px = x + v * (k.fin - k.t); sens = -1; roule = true; } else if (k) px = 40;
    g.visible = px < loin + 1; g.position.set(px, roule ? Math.abs(Math.sin(s * (id === 'pied' ? 11 : 17))) * (id === 'pied' ? .12 : .035) : 0, z + recul); g.rotation.y = sens < 0 ? Math.PI : 0; g.rotation.z = roule && id === 'scooter' ? .09 : 0;
  }
}

// La fête d'un nouveau véhicule dégage la place.
export function montrerLivreurs(vu) { for (const g of Object.values(flotte)) g.visible = vu; }
