// Mise à jour toute seule : on regarde au lancement et à chaque retour dans l'app, et on applique quand ça ne dérange pas.
const memoire = { lire(c) { try { const v = sessionStorage.getItem(c); sessionStorage.removeItem(c); return v; } catch { return null; } }, ecrire(c, v) { try { sessionStorage.setItem(c, v); } catch { /* tant pis */ } } };
let prete = false;

// surPrete : appelé quand une nouvelle version est installée.
export function surveiller(surPrete) {
  if (!('serviceWorker' in navigator) || !isSecureContext) return;
  const sw = navigator.serviceWorker; let dejaLa = !!sw.controller, dernier = 0;
  sw.addEventListener('controllerchange', () => { if (!dejaLa) { dejaLa = true; return; } prete = true; surPrete(); });
  sw.register('sw.js', { updateViaCache: 'none' }).then((r) => {
    const chercher = () => { if (Date.now() - dernier < 60000) return; dernier = Date.now(); r.update().catch(() => {}); };
    chercher(); document.addEventListener('visibilitychange', () => { if (!document.hidden) chercher(); }); addEventListener('online', chercher);
  }).catch(() => {});
}
// Recharge si une version attend. ecran : là où revenir ensuite.
export function appliquer(ecran) { if (!prete) return false; prete = false; memoire.ecrire('o2bof.maj', ecran); location.reload(); return true; }
export const retour = () => memoire.lire('o2bof.maj');
