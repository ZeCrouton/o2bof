// La pâte est élastique : l'étirer la tend, le repos la détend. Trop tendue, elle se déchire.
const RAIDEUR = 4.5, DETENTE = 1.1;
export const SENSIBLE = .55; // au-delà, le joueur est prévenu
export const creerPate = () => ({ r: .35, tension: 0, dechiree: false });
export function tirer(p, d) { if (p.dechiree) return; p.r += d; p.tension += d * RAIDEUR; if (p.tension >= 1) { p.tension = 1; p.dechiree = true; } }
export function relacher(p, dt) { if (!p.dechiree) p.tension = Math.max(0, p.tension - dt * DETENTE); }
export const resultatPate = ({ r, dechiree }) => dechiree ? { nom: 'déchirée', nb: 2 } : r > 1.12 ? { nom: 'trouée', nb: 2 } : r >= .9 ? { nom: 'parfaite', nb: 5 } : { nom: 'petite', nb: 3 };
