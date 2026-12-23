// Les journées pas comme les autres : rares, et découvertes seulement le matin même.
export const SPECIALES = {
  noce: { nom: 'La noce', annonce: 'Un mariage passe par ici ! Deux fois dans le service, la noce commande 3 pizzas d’un coup. Sers-en au moins 5 avant le départ du cortège.', tablier: 'noce', prime: 60, titre: 'Prime de la noce' },
  fete: { nom: 'La fête foraine', annonce: 'Les manèges sont arrivés : une foule énorme, 3 pizzas seulement à la carte et des pourboires doublés. Ne laisse pas filer plus de 2 clients.', tablier: 'forain', prime: 40, titre: 'Prime de la fête' },
  concours: { nom: 'Le concours', annonce: 'Le jury de la plus belle pizza est là. Il commandera 3 fois dans le service. Vise une moyenne de 4,5 étoiles.', tablier: 'jury', prime: 70, titre: 'Coupe du jury' },
  tonio: { nom: 'Pizza Tonio débarque', annonce: 'Un camion vient de se garer en face : c’est Tonio. Un point pour toi à chaque client content. Il vend de son côté et ramasse tes clients perdus ou déçus.', tablier: 'vainqueur', prime: 60, titre: 'Duel gagné contre Tonio' },
};
const PREMIER = 6, ECART = 4, CHANCE = .4, PART_TONIO = .85;
const HEURES = { noce: [18, 75], concours: [30, 65, 100] };

export function tirerSpeciale(etat, alea = Math.random) {
  const avant = etat.speciale;
  if (etat.jour < PREMIER || (avant && etat.jour - avant.jour < ECART) || alea() >= CHANCE) return null;
  const libres = Object.keys(SPECIALES).filter((id) => id !== avant?.id);
  return libres[Math.min(libres.length - 1, Math.floor(alea() * libres.length))];
}

// Ce que la journée garde en mémoire pendant le service.
export function ouvrirSpeciale(id, carte, alea) {
  if (!Object.hasOwn(SPECIALES, id)) return null;
  if (id === 'noce') return { id, lots: 0, ok: 0 };
  if (id === 'concours') return { id, lots: 0, notes: [] };
  if (id === 'tonio') return { id, moi: 0, lui: 0 };
  const reste = [...carte], choix = [];
  while (choix.length < 3 && reste.length) choix.push(reste.splice(Math.min(reste.length - 1, Math.floor(alea() * reste.length)), 1)[0]);
  return { id, carte: choix };
}
export const effetsSpeciale = (id) => ({ foule: 1, patience: 1, ...({ noce: { foule: 1.6 }, fete: { foule: .65, patience: 1.2 } })[id] });

export function vivreSpeciale(s, nouvelle) {
  const q = s.special; if (!q) return;
  const t = HEURES[q.id]?.[q.lots];
  if (t === undefined || s.t < t || s.commandes.length > 3) return;
  q.lots++;
  if (q.id === 'noce') for (let i = 0; i < 3; i++) nouvelle(s, 'comptoir', false, { special: 'noce', patience: 2.2 });
  else nouvelle(s, 'comptoir', false, { special: 'jury', client: 'Le jury', patience: 1.2 });
  s.evenements.push({ type: q.id });
}
export function arrivee(s) { if (s.special?.id === 'tonio') s.special.lui += PART_TONIO; }
export function parti(s) { if (s.special?.id === 'tonio') s.special.lui += 1; }
// Une pizza est servie : rend le supplément de pourboire.
export function servie(s, c, note) {
  const q = s.special; if (!q) return 0;
  if (q.id === 'noce' && c.special === 'noce') q.ok++;
  if (q.id === 'concours' && c.special === 'jury') q.notes.push(note);
  if (q.id === 'tonio') note >= 4 ? q.moi++ : q.lui++;
  return q.id === 'fete' && note >= 4 ? 4 : 0;
}

export function suivi(s) {
  const q = s.special; if (!q) return '';
  if (q.id === 'noce') return `La noce : ${q.ok} servies, il en faut 5`;
  if (q.id === 'concours') return q.notes.length ? `Jury : ${q.notes.length} sur 3 · ${(q.notes.reduce((a, b) => a + b, 0) / q.notes.length).toFixed(1).replace('.', ',')} ★` : 'Le jury arrive…';
  if (q.id === 'tonio') return `Toi ${q.moi} · Tonio ${Math.floor(q.lui)}`;
  return `Fête foraine : ${s.partis} client${s.partis > 1 ? 's' : ''} perdu${s.partis > 1 ? 's' : ''}, 2 au plus`;
}
export function verdict(s, mult) {
  const q = s.special; if (!q) return null;
  const gagne = q.id === 'noce' ? q.ok >= 5 : q.id === 'fete' ? s.partis <= 2 && s.ventes > 0 : q.id === 'concours' ? q.notes.length === 3 && q.notes.reduce((a, b) => a + b, 0) >= 13.5 : q.moi > Math.floor(q.lui);
  const d = SPECIALES[q.id];
  return { id: q.id, nom: d.nom, titre: d.titre, gagne, montant: gagne ? d.prime * mult : 0, mot: suivi(s), tablier: d.tablier };
}
