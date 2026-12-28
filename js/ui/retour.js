// Le bouton retour du téléphone : il agit dans le jeu au lieu de fermer l'appli.
// On pose des crans d'avance dans l'historique : chaque appui en consomme un, et le doigt suivant sur l'écran refait le plein.
// Ils sont posés pendant un geste du joueur, sinon Chrome les ignore et ferme quand même.
const CRANS = 15;
let cran = history.state?.cran ?? 0, attente = null;
function remplir() { if (attente) return; try { while (cran < CRANS) { history.pushState({ cran: cran + 1 }, ''); cran++; } } catch { /* trop d'un coup : au prochain geste */ } }
// Redescend tout en bas : l'appui suivant ferme pour de bon.
function vider(suite = () => {}) { if (!cran) return suite(); attente = suite; history.go(-cran); }

// agir : rend vrai si l'appui a servi dans le jeu. prevenir : on est à l'accueil, l'appui suivant ferme.
export function surRetour(agir, prevenir) {
  for (const n of ['pointerup', 'touchend', 'click', 'keydown']) addEventListener(n, remplir, true);
  addEventListener('popstate', (e) => {
    cran = e.state?.cran ?? 0; if (attente) { const suite = attente; attente = null; return suite(); }
    if (!agir()) { prevenir(); vider(); }
  });
}
// Change de page sans empiler : le retour ne doit pas remonter vers l'ancienne.
export const partir = (page) => vider(() => location.replace(page));
