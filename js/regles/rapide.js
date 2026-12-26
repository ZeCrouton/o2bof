// La partie rapide : des défis de quelques secondes, de plus en plus vite, trois vies. Rien à voir avec l'Histoire.
export const VIES = 3, PALIER = 5, VITESSE_MAX = 2, CLE_RAPIDE = 'o2bof.rapide';
export const vitesse = (faits) => Math.min(VITESSE_MAX, 1 + Math.floor(faits / PALIER) * .13);
export const creerPartie = () => ({ vies: VIES, score: 0, faits: 0, recents: [] });
// Jamais deux fois le même défi à trois tours d'écart.
export function tirer(p, liste, alea = Math.random) {
  const libres = liste.filter((d) => !p.recents.includes(d)), choix = (libres.length ? libres : liste)[Math.floor(alea() * (libres.length || liste.length))];
  p.recents = [...p.recents, choix].slice(-Math.min(3, liste.length - 1)); return choix;
}
// Le dixième défi est un gros défi : le réussir rend une vie.
export const BOSS = 10;
export const cestLeBoss = (p) => p.faits % BOSS === BOSS - 1;
// Rend ce qui suit : 'fin', 'plusvite' ou 'suite'.
export function conclure(p, gagne) {
  const boss = cestLeBoss(p); p.regagnee = boss && gagne && p.vies < VIES;
  p.faits++; if (gagne) { p.score++; if (p.regagnee) p.vies++; } else p.vies--;
  return p.vies <= 0 ? 'fin' : p.faits % PALIER === 0 && vitesse(p.faits) > vitesse(p.faits - 1) ? 'plusvite' : 'suite';
}
export function lireRecord(coffre) { try { const n = Math.floor(+coffre.getItem(CLE_RAPIDE)); return n > 0 ? n : 0; } catch { return 0; } }
export function retenirRecord(coffre, score) { if (score <= lireRecord(coffre)) return false; try { coffre.setItem(CLE_RAPIDE, score); } catch { /* navigation privée */ } return true; }
