// Les imprévus du jour : tirés le matin, joués pendant le service.
export const IMPREVUS = {
  critique: { nom: 'Un critique rôde', annonce: 'Un critique du guide Glouglou mange ici aujourd’hui, incognito. Son avis comptera cinq fois. Ouvre l’œil !' },
  influenceuse: { nom: 'Lila est en ville', annonce: 'Lila, deux millions d’abonnés, passe ce midi. Régale-la et la foule suivra. Rate-la et ça se saura.' },
  panne: { nom: 'Le four tousse', annonce: 'Le four a fait un drôle de bruit ce matin. S’il s’éteint, souffle vite sur les braises !' },
  faux: { nom: 'Faux avis en vue', annonce: 'Un concurrent jaloux va poster deux faux avis. Ce soir, démasque-les : ils parlent de choses qui n’existent pas chez toi.' },
  tablee: { nom: 'Grande tablée', annonce: 'Un club de pétanque a prévu de débarquer en plein service : trois pizzas identiques d’un coup. Prime si tout le monde est content.' },
  match: { nom: 'Soir de match', annonce: 'Il y a match ! Beaucoup de monde, des clients patients devant l’écran, et une pizza que tout le monde s’arrache.' },
  pluie: { nom: 'Il pleut des cordes', annonce: 'Moins de monde au comptoir, mais le téléphone va chauffer.' },
  hygiene: { nom: 'Contrôle d’hygiène', annonce: 'L’inspecteur passe ce soir. Table propre : une prime. Table sale : une amende.' },
};
export const FAUX = [
  'Les sushis étaient tièdes et le wasabi périmé.', 'Le serveur a renversé la soupe sur mon écharpe.', 'La moquette du restaurant sentait le chien mouillé.', 'Deux heures d’attente pour un kebab sans sauce.', 'Le homard n’était pas frais. Une honte à ce prix.', 'La salle climatisée était glaciale, et le piano jouait faux.', 'Mon burger est arrivé sans steak. Allez plutôt chez Pizza Tonio.', 'Le parking souterrain est très mal éclairé. À fuir.', 'Les huîtres étaient fermées, comme l’esprit du patron. Chez Tonio, au moins, on sourit.', 'La crêpe au sucre était salée. Je ne reviendrai plus au deuxième étage.',
];
const prendre = (t, alea) => t[Math.min(t.length - 1, Math.floor(alea() * t.length))];

export function tirerImprevu(etat, alea = Math.random) {
  if (etat.jour < 4 || alea() > .6) return null;
  const libres = Object.keys(IMPREVUS).filter((i) => !etat.derniers.includes(i) && !(i === 'pluie' && !etat.livreurs.length));
  return prendre(libres, alea);
}
export function preparer(s) {
  const id = s.etat.matin?.jour === s.etat.jour ? s.etat.matin.imprevu : null; if (!id) return null;
  const q = { id, fait: false };
  if (id === 'panne') q.quand = 40 + 35 * s.alea();
  if (id === 'critique') q.quand = 30 + 50 * s.alea();
  if (id === 'influenceuse') q.quand = 6;
  if (id === 'tablee') q.quand = 45 + 15 * s.alea();
  if (id === 'match' || id === 'tablee') q.recette = prendre(s.etat.carte, s.alea);
  return q;
}
export const effets = (id) => ({ foule: 1, patience: 1, appels: 1, ...({ match: { foule: .78, patience: 1.25 }, pluie: { foule: 1.45, appels: .5 } })[id] });

// Ce que l'imprévu fait à un nouveau client. Rend ce qui remplace le tirage habituel.
export function marquer(s, canal) {
  const q = s.imprevu; if (!q || canal !== 'comptoir') return {};
  if (q.id === 'match' && s.alea() < .55) return { recette: q.recette };
  if (q.fait || s.t < (q.quand ?? 0)) return {};
  if (q.id === 'critique') { q.fait = true; return { client: 'Un inconnu très discret', special: 'critique' }; }
  if (q.id === 'influenceuse') { q.fait = true; return { client: 'Lila', special: 'influenceuse' }; }
  return {};
}
// outils : { nouvelle }, fourni par le service.
export function vivre(s, dt, outils) {
  const q = s.imprevu; if (!q || q.fait || s.t < (q.quand ?? Infinity)) return;
  if (q.id === 'panne') { q.fait = true; s.panne = s.etat.ameliorations.includes('bruleur') ? 4 : 8; s.evenements.push({ type: 'panne' }); }
  if (q.id === 'tablee' && s.commandes.length <= 3) { q.fait = true; q.ok = 0; for (let i = 0; i < 3; i++) outils.nouvelle(s, 'comptoir', false, { recette: q.recette, special: 'tablee', patience: 1.7 }); s.evenements.push({ type: 'tablee' }); }
}
// Un coup de soufflet pendant une panne. Rend true si le four repart.
export function souffler(s) { if (!s.panne) return false; s.panne--; if (!s.panne) { s.evenements.push({ type: 'rallume' }); return true; } return false; }

// Après l'avis d'un client particulier.
export function reagir(s, c, avis) {
  if (c.special === 'critique') { avis.poids = 5; s.imprevu.note = avis.note; }
  if (c.special === 'influenceuse') { const bien = avis.note >= 4; s.foule *= bien ? .7 : 1.35; s.imprevu.note = avis.note; s.evenements.push({ type: 'influence', bien }); }
  if (c.special === 'tablee' && avis.note >= 4) s.imprevu.ok++;
}
// Le soir : primes, amendes et faux avis. mult : rang du véhicule.
// sale : la table telle que le joueur la laisse ce soir.
export function soiree(s, mult, sale = false) {
  const q = s.imprevu, l = []; if (!q) return l;
  if (q.id === 'hygiene') l.push(sale ? { nom: 'Amende d’hygiène', montant: -60 * mult } : { nom: 'Prime d’hygiène', montant: 40 * mult });
  if (q.id === 'tablee' && q.ok === 3) l.push({ nom: 'Prime de la tablée', montant: 40 * mult });
  if (q.id === 'critique' && q.note === 5) l.push({ nom: 'Article élogieux', montant: 60 * mult });
  if (q.id === 'faux') { const t = [...FAUX]; for (const client of ['Un client mystère', 'Anonyme 4812']) { const texte = prendre(t, s.alea); t.splice(t.indexOf(texte), 1); s.avis.splice(Math.floor(s.alea() * (s.avis.length + 1)), 0, { client: s.alea() < .5 ? client : prendre(['Josette', 'Kevin', 'Sandrine', 'Le facteur', 'Marcel'], s.alea), note: 1, texte, faux: true }); } }
  return l;
}
// Signale un avis : un faux disparaît, un vrai reste. Deux essais par soir.
export function signaler(etat, b, avis) {
  if (!b.signalements || avis.signale) return null;
  b.signalements--; avis.signale = true;
  if (!avis.faux) return false;
  etat.avis = etat.avis.filter((a) => a !== avis); etat.totaux.faux++;
  return true;
}
