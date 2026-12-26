// La pile de boîtes d'une réservation, sur le coin de la table : on voit d'un coup d'œil où on en est.
import { boite, groupe, fondre, detruire } from './base.js';
let pile, boites = [], chute = [];
export function ouvrirReserveScene() { fermerReserveScene(); pile = groupe(-2.78, 1.32, 2.78); pile.rotation.y = -.2; }
export function montrerBoites(n) {
  if (!pile) return;
  while (boites.length < n) { const i = boites.length, g = groupe((i % 2 - .5) * .03, .06 + i * .125, 0, pile); boite(.62, .11, .62, i % 2 ? '#e8b45e' : '#f1dfba', 0, 0, 0, g, .03); boite(.3, .115, .3, '#e8343f', 0, 0, 0, g, .02); fondre(g); boites.push(g); chute.push({ g, y: g.position.y, t: 0 }); }
}
export function animerReserve(dt) { chute = chute.filter((c) => { c.t = Math.min(1, c.t + dt * 4); c.g.position.y = c.y + (1 - c.t) ** 2 * 1.2; return c.t < 1; }); }
export function fermerReserveScene() { if (!pile) return; for (const b of boites) detruire(b); pile.removeFromParent(); pile = null; boites = []; chute = []; }
