// La pâte est élastique : l'étirer la tend, le repos la détend. Trop tendue, elle se déchire.
// marbre : le rouleau en marbre garde la pâte fraîche, elle se détend plus vite.
const RAIDEUR = 4.5, DETENTE = 1.1;
export const SENSIBLE = .55; // au-delà, le joueur est prévenu
export const creerPate = (marbre = false) => ({ r: .35, tension: 0, dechiree: false, marbre });
export function tirer(p, d) { if (p.dechiree) return; p.r += d; p.tension += d * RAIDEUR; if (p.tension >= 1) { p.tension = 1; p.dechiree = true; } }
export function relacher(p, dt) { if (!p.dechiree) p.tension = Math.max(0, p.tension - dt * DETENTE * (p.marbre ? 1.7 : 1)); }
export const resultatPate = ({ r, dechiree, marbre }) => dechiree ? { nom: 'déchirée', nb: 2 } : r > 1.12 ? { nom: 'trouée', nb: 2 } : r >= .9 ? { nom: 'parfaite', nb: marbre ? 6 : 5 } : { nom: 'petite', nb: 3 };
