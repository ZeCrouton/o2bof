// Les surprises de la partie rapide : de petits événements pour casser la routine, et un bonus à chaque nouveau rang.
// Aucune n'enlève quoi que ce soit au joueur. Aucune dépendance à l'affichage.
export const EVENEMENTS = ['doudou', 'journal', 'genereux', 'vent', 'photo'];
const PREMIER = 22, ECART = [32, 46], MINI = 3; // en secondes ; et jamais avant trois clients servis
export const DUREES = { doudou: 6, vent: 3.2, photo: 30 }, CALME = .2, CARESSE = .65, PHOTO = 100;
export const surprisesNeuves = () => ({ prochaine: PREMIER, dernier: null, en: null });

const un = (l, alea) => l[Math.min(l.length - 1, Math.floor(alea() * l.length))];
// Lance un événement, tiré au hasard mais jamais deux fois le même de suite.
export function declencher(s, sorte, alea = Math.random) {
  const q = s.surprise; sorte ??= un(EVENEMENTS.filter((e) => e !== q.dernier), alea); q.dernier = sorte; q.prochaine = ECART[0] + (ECART[1] - ECART[0]) * alea();
  q.en = { sorte, reste: DUREES[sorte] ?? null }; s.ev.push({ type: 'surprise', sorte });
}
export function avancerSurprises(s, dt, alea = Math.random) {
  const q = s.surprise;
  // « journal » et « genereux » attendent simplement le prochain client.
  if (q.en) { if (q.en.reste !== null && (q.en.reste -= dt) <= 0) { s.ev.push({ type: 'surpriseFinie', sorte: q.en.sorte }); q.en = null; } return; }
  if (s.servis < MINI || s.tablee || s.pigeon) return;
  if ((q.prochaine -= dt) <= 0) declencher(s, undefined, alea);
}
// Le prochain client porte la surprise en cours, s'il y en a une pour lui.
export function marquer(s, c) { const q = s.surprise, k = q.en?.sorte; if (k !== 'journal' && k !== 'genereux') return c; c[k] = true; q.en = null; return c; }
// Doudou a eu son bout de jambon : tout le monde sourit et patiente mieux.
export function caresser(s) { if (s.surprise.en?.sorte !== 'doudou') return false; s.surprise.en = null; for (const c of s.clients) c.attente *= CARESSE; return true; }
// La pizza servie sous l'objectif du touriste. Rend les points gagnés, ou null s'il n'y avait pas de photo.
export function photographiee(s, pile) { if (s.surprise.en?.sorte !== 'photo') return null; s.surprise.en = null; return pile ? PHOTO * s.multi : 0; }

// --- Les bonus : un par nouveau rang, pendant que les clients attendent sans s'impatienter ---
export const BONUS = {
  mozza: { nom: 'Pluie de mozza', consigne: 'Glisse la pizza sous la mozza', duree: 12, points: 15 },
  fournee: { nom: 'Grosse fournée', consigne: 'Touche les pizzas qui sortent du four', duree: 10, points: 15 },
  decoupe: { nom: 'À la découpe', consigne: 'Tranche les pizzas d’un coup de doigt', duree: 13, points: 20 },
};
const ORDRE = [null, 'mozza', 'fournee', 'decoupe'];
// rang : celui qu'on vient d'atteindre. Après Maestro, un des trois au hasard, plus rapide et mieux payé.
export function bonusDe(rang, alea = Math.random) { return rang < 1 ? null : { sorte: ORDRE[rang] ?? un(Object.keys(BONUS), alea), vif: rang >= ORDRE.length }; }
export const creerBonus = ({ sorte, vif }) => ({ sorte, vif, t: 0, duree: BONUS[sorte].duree, reussis: 0, points: 0, suite: 0 });
// Tout s'accélère un peu vers la fin.
export const cadence = (b) => (.85 + .4 * Math.min(1, b.t / b.duree)) * (b.vif ? 1.25 : 1);
// valeur : 1 pour un geste ordinaire, plus pour un beau geste.
export function reussir(b, valeur = 1) { const g = BONUS[b.sorte].points * valeur * (b.vif ? 2 : 1); b.reussis++; b.suite++; b.points += g; return g; }
export function encaisser(s, b) { s.points += b.points; s.bonus = null; return b.points; }

// La coupe : dist = écart entre la lame et le centre, en rayons de pizza ; corde = longueur tranchée.
export const juger = (dist, corde) => corde < .9 ? null : dist <= .24 ? 'pile' : 'bien';
// Où une lame (de a à b) entre et sort d'un cercle de rayon 1 centré en 0 : la distance au centre et la longueur coupée.
export function coupe(a, b) { const dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1e-6; return { dist: Math.abs(a[0] * dy - a[1] * dx) / l, corde: l, angle: Math.atan2(dy, dx) }; }

const n = Number.isFinite;
export function lireSurprises(q) { if (!q || !n(q.prochaine)) return surprisesNeuves(); const en = EVENEMENTS.includes(q.en?.sorte) && (DUREES[q.en.sorte] ? n(q.en.reste) : true) ? { sorte: q.en.sorte, reste: DUREES[q.en.sorte] ? q.en.reste : null } : null; return { prochaine: q.prochaine, dernier: EVENEMENTS.includes(q.dernier) ? q.dernier : null, en }; }
export const lireBonus = (b) => BONUS[b?.sorte] ? { sorte: b.sorte, vif: b.vif === true } : null;
