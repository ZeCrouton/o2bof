// Fluidité : le jeu mesure la durée de ses images et choisit seul le palier de qualité que le téléphone tient.
// px : finesse maximale de l'image | ombre : taille de la carte d'ombres, 0 = simples ronds au sol
export const PALIERS = [{ px: .7, ombre: 0 }, { px: .85, ombre: 0 }, { px: 1, ombre: 0 }, { px: 1.2, ombre: 512 }, { px: 1.45, ombre: 1024 }, { px: 1.75, ombre: 1024 }];
export const MAX = PALIERS.length - 1, CLE = 'o2bof.palier';
const SEMAINE = 6048e5, LENT = .0215, TRES_LENT = .036, PAQUET = 45, GARDEES = 37;

// Palier du lancement : celui retenu la dernière fois. Une fois par semaine, on retente un cran plus beau.
export function depart(coffre, { maintenant = Date.now(), memoire = 8 } = {}) {
  try { const v = JSON.parse(coffre.getItem(CLE)); if (Number.isInteger(v?.p) && v.p >= 0 && v.p <= MAX) return maintenant - v.t > SEMAINE ? Math.min(MAX, v.p + 1) : v.p; } catch { /* stockage bloqué */ }
  return memoire <= 3 ? 3 : MAX;
}
export function retenir(coffre, p, maintenant = Date.now()) { try { coffre.setItem(CLE, JSON.stringify({ p, t: maintenant })); } catch { /* navigation privée */ } }

// changer(palier) : à appliquer tout de suite. confirmer(palier) : son effet est prouvé, on peut le retenir.
export function creerSuivi(palier, { changer, confirmer }) {
  const debut = palier; let images = [], saut = 60, avant = 0, fixe = false, retenu = false;
  return (duree) => {
    if (fixe) return;
    if (duree > .4) { images = []; saut = 10; return; } // retour dans l'app, chargement : ça ne dit rien du téléphone
    if (saut > 0) { saut--; return; }
    images.push(duree); if (images.length < PAQUET) return;
    const m = images.sort((a, b) => a - b).slice(0, GARDEES).reduce((a, b) => a + b) / GARDEES; images = []; // les à-coups isolés ne comptent pas
    if (m < LENT) { if (avant && !retenu) { retenu = true; confirmer(palier); } return; }
    avant ||= m; retenu = false;
    if (palier > 0) palier = Math.max(0, palier - (m > TRES_LENT ? 2 : 1));
    else { fixe = true; if (m < avant * .92) { confirmer(0); return; } if (palier === debut) return; palier = debut; } // aucun gain : c'est l'écran qui est bridé, autant garder le beau rendu
    saut = 12; changer(palier);
  };
}
