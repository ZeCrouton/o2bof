// Mise à jour toute seule : on cherche au lancement, à chaque retour dans l'app puis régulièrement, et on applique dès que ça ne dérange pas.
// La page compare sa propre version à celle en place : même un signal manqué se rattrape à la vérification suivante.
const memoire = { lire(c) { try { const v = sessionStorage.getItem(c); sessionStorage.removeItem(c); return v; } catch { return null; } }, ecrire(c, v) { try { sessionStorage.setItem(c, v); } catch { /* tant pis */ } } };
const ICI = document.querySelector('meta[name="empreinte"]')?.content, sw = isSecureContext ? navigator.serviceWorker : undefined;
let prete = '', doigt = -9999;
const auPlus = (p, ms) => Promise.race([p, new Promise((_, non) => { setTimeout(non, ms); })]);
const version = (w) => auPlus(new Promise((ok) => { const c = new MessageChannel(); c.port1.onmessage = (e) => ok(e.data); w.postMessage('version', [c.port2]); }), 4000).catch(() => '');

// peut : vrai quand recharger ne dérange pas. ecran : là où revenir ensuite.
export function surveiller(peut, ecran) {
  if (!sw || !ICI) return;
  let r = null, enCours = false, minuteur, rates = 0;
  const comparer = async () => { for (const w of [r?.waiting, r?.active]) { const v = w && await version(w); if (v && v !== ICI) { prete = v; return; } } }; // « waiting » : téléchargée, mais le navigateur attend que l'ancienne ait fini un échange ; le rechargement la libère
  async function chercher() {
    if (enCours) return; enCours = true; clearTimeout(minuteur); let ok = true, arrive = false;
    if (!document.hidden) try { r ??= await sw.register('sw.js', { updateViaCache: 'none' }); await comparer(); if (!prete) { await auPlus(r.update(), 20000); arrive = !!(r.installing || r.waiting); await comparer(); } } catch { ok = false; }
    // Réseau pas encore revenu, ou version en cours de téléchargement : on repasse vite, puis de moins en moins souvent si ça coince.
    rates = ok && !arrive ? 0 : rates + 1; enCours = false; minuteur = setTimeout(chercher, rates ? Math.min(3000 * 1.5 ** rates, 300000) : 60000);
  }
  addEventListener('pointerdown', () => { doigt = performance.now(); }, true);
  sw.addEventListener('controllerchange', comparer); const revenir = () => { if (!document.hidden) { rates = 0; chercher(); } };
  document.addEventListener('visibilitychange', revenir); for (const n of ['online', 'pageshow']) addEventListener(n, revenir);
  setInterval(() => { if (prete && !document.hidden && performance.now() - doigt > 1500 && peut()) appliquer(ecran()); }, 1000);
  chercher();
}
// Recharge si une version attend. Trois essais au plus par version, pour ne jamais tourner en rond.
export function appliquer(ecran) {
  if (!prete) return false; let n; try { const [v, k] = (sessionStorage.getItem('o2bof.essais') ?? '').split(' '); n = v === prete ? +k : 0; if (n > 2) return false; sessionStorage.setItem('o2bof.essais', `${prete} ${n + 1}`); } catch { return false; }
  memoire.ecrire('o2bof.maj', ecran); location.reload(); return true;
}
export const retour = () => memoire.lire('o2bof.maj');
