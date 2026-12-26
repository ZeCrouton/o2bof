// Les livreurs : chacun son allure, ses qualités et ses manies.
export const LIVREURS = {
  velo: { nom: 'Lucien', moyen: 'à vélo', prix: 250, aller: 14, course: 2, effet: 'Prudent : la pizza arrive toujours intacte.' },
  pied: { nom: 'Bébert', moyen: 'à pied', prix: 400, aller: 14, course: 1, bavarde: [4, 10], pourboire: 5, effet: 'Bavard : il s’éternise, mais les clients lui donnent 5 € de pourboire.' },
  scooter: { nom: 'Enzo', moyen: 'en scooter', prix: 700, aller: 7, course: 3, secoue: .25, effet: 'Pressé : deux fois plus rapide, mais il secoue une boîte sur quatre.' },
};
export const CHARGE = 2, SUPPLEMENT = 12;
// Secondes entre deux appels selon le nombre de livreurs : plus l'équipe est grande, plus on commande à domicile.
export const APPELS = [40, 17, 12, 8];
const ENTRE = 4; // secondes entre deux clients d'une même course

// Lucien d'abord, les autres ensuite.
export const livreurOuvert = (etat, id) => !!etat.associe && (id === 'velo' || etat.livreurs.includes('velo'));
export function embaucher(etat, id) {
  const l = Object.hasOwn(LIVREURS, id) && LIVREURS[id];
  if (!l || !livreurOuvert(etat, id) || etat.livreurs.includes(id) || etat.argent < l.prix) return false;
  etat.argent -= l.prix; etat.livreurs.push(id);
  return true;
}

export const garage = (etat) => Object.fromEntries(etat.livreurs.map((id) => [id, { course: null }]));

// Envoie un livreur avec les boîtes prêtes les plus urgentes. Rend le nombre de boîtes emportées.
export function envoyer(s, id) {
  const l = s.livreurs[id], q = LIVREURS[id];
  if (!l || l.course || !s.boites.length || s.fini) return 0;
  const reste = (b) => { const c = s.commandes.find((x) => x.id === b.id); return c ? c.patience - c.attente : -1; };
  const boites = [...s.boites].sort((a, b) => reste(a) - reste(b)).slice(0, s.charge ?? CHARGE);
  s.boites = s.boites.filter((b) => !boites.includes(b));
  const aller = q.aller * (s.trajet ?? 1); let t = aller;
  for (const [i, b] of boites.entries()) {
    if (i) t += ENTRE;
    b.quand = t; b.secouee = !!q.secoue && s.alea() < q.secoue;
    if (q.bavarde) t += q.bavarde[0] + s.alea() * (q.bavarde[1] - q.bavarde[0]);
    const c = s.commandes.find((x) => x.id === b.id); if (c) c.etape = 'route';
  }
  l.course = { t: 0, fin: t + aller, boites };
  s.recette -= q.course;
  return boites.length;
}

// livrer(boite, livreur) : fourni par le service, encaisse et rend le résultat.
export function rouler(s, dt, livrer) {
  for (const [id, l] of Object.entries(s.livreurs)) {
    const k = l.course; if (!k) continue;
    k.t += dt;
    for (const b of k.boites) if (!b.faite && k.t >= b.quand) { b.faite = true; const resultat = livrer(b, id); if (resultat) s.evenements.push({ type: 'livree', livreur: id, resultat }); }
    if (k.t >= k.fin) { l.course = null; s.evenements.push({ type: 'retour', livreur: id }); }
  }
}
