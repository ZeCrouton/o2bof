// Le Bofs show : on se place sous la pâte pour la renvoyer toujours plus haut. Aucune dépendance à l'affichage.
const HAUTS = [5, 6.5, 8, 10, 12.5, 15, 17.5, 20];
export const PLEIN = HAUTS.length, MAIN = 3.05, BORD = 2.5;
export const MOTS = ['Et hop !', 'Bonjour le pigeon !', 'Plus haut que les toits !', 'Coucou la montgolfière !', 'Attention à l’avion !', 'Dans les nuages !', 'Une soucoupe ?!', 'Jusqu’à la Lune !'];
// n : rattrapages déjà réussis. Au huitième, la place est pleine : c'est gagné.
export const hauteur = (n) => HAUTS[Math.min(PLEIN - 1, n)];
export const pesanteur = (n) => 15 + Math.max(0, n - PLEIN + 1) * 2.2;
export const duree = (n) => 2 * Math.sqrt(2 * (hauteur(n) - MAIN) / pesanteur(n));
export const rayon = (n) => n <= PLEIN ? 1.25 - n * .05 : Math.max(.3, .85 * .9 ** (n - PLEIN));
// Ce que la pâte croise là-haut, et qui la fait dévier.
export const obstacle = (n) => n >= PLEIN ? ['pigeon', 'avion', 'soucoupe'][n % 3] : { 1: 'pigeon', 3: 'ballon', 4: 'avion', 6: 'soucoupe' }[n] ?? null;
const borne = (x) => Math.max(-BORD, Math.min(BORD, x));
// Où elle retombera. ecart : de -1 à 1, là où elle a touché les mains. Prise au centre, elle repart presque droit.
export const viser = (x, ecart, n, alea = Math.random) => borne(x + ecart * 1.1 + (alea() * 2 - 1) * (.35 + Math.min(n, 9) * .14));
// Dévier vers le côté où il y a de la place, jamais plus loin qu'on ne peut courir.
export const devier = (x, n, alea = Math.random) => { const d = 1 + Math.min(1.2, n * .12) * alea() + Math.max(0, n - PLEIN) * .12; return borne(x + (x > .4 ? -d : x < -.4 ? d : alea() < .5 ? -d : d)); };
export const juger = (ecart, n) => { const e = Math.abs(ecart) / rayon(n); return e <= .32 ? 'pile' : e <= 1 ? 'bien' : null; };
export const spectateurs = (n) => Math.min(PLEIN, n);

// --- Dans la partie ---
const PREMIER = 3, CHANCE = .5;
export const showNeuf = () => ({ jour: 0, record: 0, vu: false });
const n0 = (x) => Number.isFinite(x) && x > 0 ? Math.floor(x) : 0;
export const lireShow = (d) => ({ jour: n0(d?.jour), record: Math.min(PLEIN, n0(d?.record)), vu: d?.vu === true });
// À partir du jour 3, un matin sur deux environ ; jamais sous la pluie ni un jour spécial.
export function tirerShow(etat, { special, imprevu }, alea = Math.random) {
  if (special || imprevu === 'pluie' || etat.jour < PREMIER || (etat.show.jour && alea() >= CHANCE)) return false; etat.show.jour = etat.jour; return true;
}
export const lireShowDuMatin = (m) => ({ ...(['pret', 'fait'].includes(m?.show) && { show: m.show }), ...(n0(m?.curieux) && { curieux: Math.min(PLEIN, n0(m.curieux)) }) });
// n : rattrapages, donc spectateurs. piles : ceux faits au centre ; c'est là qu'est le record.
export function finirShow(etat, n, piles = 0) {
  const m = etat.matin; if (m?.show !== 'pret') return null; m.show = 'fait'; etat.show.vu = true; const c = spectateurs(n); if (c) m.curieux = c;
  const record = piles > etat.show.record; if (record) etat.show.record = piles; return { curieux: c, record, gagne: n >= PLEIN };
}
// Ce qu'un spectateur content laisse en plus, et sa patience.
export const POURBOIRE = (rang) => Math.round(1.5 + 1.5 * rang), PATIENCE = 1.3;
export const promesse = (n, euros) => n > 1
  ? `Ils viendront commander en premier aujourd’hui. Ils attendent plus longtemps sans râler, et chacun te laisse ${euros} de pourboire si sa pizza lui plaît.`
  : `Il viendra commander en premier aujourd’hui. Il attend plus longtemps sans râler, et te laisse ${euros} de pourboire si sa pizza lui plaît.`;
