// « Le frein a lâché ! » : la pente, ses obstacles et ses clients. Aucune dépendance à l'affichage.
import { multiplicateur } from './lancer.js';
import { rang } from './vehicules.js';
import { CLIENTS } from './textes.js';
export { multiplicateur };
export const LONGUEUR = 500, VOIES = [-2.7, 0, 2.7], BORD = 2.9, DEMI = .95, TROTTOIR = 5.5, VOL = .42;
export const allure = (d) => 8.5 + 5.5 * Math.min(1, Math.max(0, d) / 380);
// Le léger vole en éclats et rapporte ; seul le lourd fait mal. r : demi-largeur.
export const OBSTACLES = { poubelle: { r: .6, leger: true }, caisses: { r: .8, leger: true }, barriere: { r: 1.05, leger: true }, voiture: { r: .95 }, vache: { r: .8 } };
const LEGERS = Object.keys(OBSTACLES).filter((k) => OBSTACLES[k].leger), LOURDS = Object.keys(OBSTACLES).filter((k) => !OBSTACLES[k].leger);
// À chaque rangée, une seule voie est dangereuse au début, deux de temps en temps vers la fin. La voie sûre reste à portée.
export function tracer(alea = Math.random) {
  const pris = (l) => l[Math.min(l.length - 1, Math.floor(alea() * l.length))], choses = []; let libre = 1, n = 0, cote = alea() < .5 ? -1 : 1;
  for (let d = 48; d < LONGUEUR - 40; d += allure(d) * (2.1 - .45 * d / LONGUEUR), n++) {
    libre = Math.max(0, Math.min(2, libre + pris([-1, 0, 1]))); const autres = [0, 1, 2].filter((v) => v !== libre), saut = n % 4 === 2, dur = pris(autres), reste = autres.find((v) => v !== dur);
    // Les deux premières rangées ne servent qu'à s'amuser.
    choses.push({ genre: 'obstacle', quoi: pris(n < 2 ? LEGERS : LOURDS), x: VOIES[dur], d }); if (d > 300 && alea() < .3) choses.push({ genre: 'obstacle', quoi: pris(LOURDS), x: VOIES[reste], d }); else if (alea() < .75) choses.push({ genre: 'obstacle', quoi: pris(LEGERS), x: VOIES[reste], d });
    if (saut) choses.push({ genre: 'tremplin', x: VOIES[libre], d });
    for (let i = 0; i < 5; i++) choses.push({ genre: 'piece', x: VOIES[libre], d: d + (saut ? 4 : -4) + i * 2, y: saut ? 1.7 + Math.sin((i + .5) / 5 * Math.PI) * 1.7 : .8 });
  }
  for (let d = 30; d < LONGUEUR - 15; d += allure(d) * (1 + alea() * .5)) { choses.push({ genre: 'client', x: cote * TROTTOIR, cote, d }); if (alea() < .55) cote = -cote; }
  return choses.sort((a, b) => a.d - b.d);
}
// La pizza part toute seule quand un client arrive à hauteur. De son côté de la rue : pile. Au milieu : servi. En face : trop loin.
export const portee = (v) => 4 + v * VOL;
export function aServir(clients, distance, v) { return clients.find((c) => !c.servi && !c.rate && c.d - distance < portee(v) && c.d - distance > portee(v) - 3); }
export const service = (cote, x) => cote * x > .9 ? 'pile' : cote * x > -1.1 ? 'servi' : null;
export const touche = (o, x, distance, hauteur = 0) => Math.abs(o.d - distance) < 2.6 && Math.abs(o.x - x) < DEMI + OBSTACLES[o.quoi].r - (OBSTACLES[o.quoi].leger ? 0 : .3) && hauteur < 1.2;
export const gainClient = (pile, serie) => (pile ? 20 : 10) * multiplicateur(serie);

// --- Dans la partie : une surprise du soir, à la place de la terrasse ---
const PREMIER = 8, ECART = 5, AU_PLUS = 8, CHANCE = .4;
export const descenteNeuve = () => ({ jour: 0, record: 0 });
export function lireDescente(d) { const n = (x) => Number.isFinite(x) && x > 0 ? Math.floor(x) : 0; return { jour: n(d?.jour), record: n(d?.record) }; }
// special : une journée spéciale suffit à elle seule. jour : la dernière fois que le frein a lâché.
export function tirerDescente(etat, jour, special = false, alea = Math.random) {
  const ecart = jour - etat.descente.jour; if (special || jour < PREMIER || ecart < ECART || (ecart < AU_PLUS && alea() >= CHANCE)) return false;
  etat.descente.jour = jour; return true;
}
export const primeDescente = (points, mult) => Math.min(200, Math.round(points / 14)) * mult;
export const AVIS_MAX = 6;
const AU_VOL = [
  'Livrée à soixante à l’heure, encore chaude. Le facteur n’a qu’à bien se tenir.', 'J’ai vu passer un camion, un barbu, un chien. Et j’avais une pizza dans les mains.', 'Je n’avais rien commandé. Je ne regrette rien.',
  'Service rapide. Très rapide. Trop rapide ? Non.', 'Il a crié « attrape ! ». J’ai attrapé. C’était délicieux.', 'Ma poubelle a disparu, mais quelle pizza !', 'Le pizzaiolo surfait sur le toit. La pâte, elle, était parfaitement stable.',
  'J’ai voulu payer. Il était déjà trois rues plus bas.', 'Cinq étoiles, une par virage.', 'Pizza reçue en plein vol, sans renverser une olive. Du grand art.', 'La vache du voisin en parle encore.', 'Meilleure livraison de ma vie. La plus courte aussi.',
  'Mon mari dit que j’ai rêvé. Il reste pourtant la croûte.', 'Je sortais juste étendre le linge. Je recommande.', 'Un type accroché à l’arrière m’a fait coucou avec les pieds. Service impeccable.', 'On m’avait promis une rue calme. J’ai eu mieux.',
  'Le chien m’a doublé, le camion m’a doublé, la pizza m’a trouvé.', 'Elle est arrivée avant que j’aie faim. Chapeau.', 'Freins : zéro. Pizza : vingt sur vingt.', 'J’habite en bas de la pente. Vivement la prochaine panne.',
];
// Une descente réussie fait parler d’elle : un avis pour cinq clients servis.
export function avisDescente(servis, deja = [], alea = Math.random) {
  const tire = (l) => l.splice(Math.min(l.length - 1, Math.floor(alea() * l.length)), 1)[0], cles = new Set(deja.map((a) => a.cle)), noms = [...CLIENTS]; let restent = AU_VOL.map((texte, i) => ({ texte, cle: `r-${i}` })).filter((x) => !cles.has(x.cle)); if (restent.length < AVIS_MAX) restent = AU_VOL.map((texte, i) => ({ texte, cle: `r-${i}` }));
  return Array.from({ length: Math.min(AVIS_MAX, Math.floor(servis / 5)) }, () => { const { texte, cle } = tire(restent); return { client: tire(noms), note: 5, texte, cle, motif: 'route' }; });
}
// b : le bilan du soir. Rend ce qui a été gagné, ou null si c’est déjà fait.
export function encaisserDescente(etat, b, points, servis, alea = Math.random) {
  if (b.descente !== 'prete') return null; b.descente = 'faite';
  const montant = primeDescente(points, rang(etat)), avis = avisDescente(servis, etat.avis, alea), record = points > etat.descente.record, t = etat.totaux;
  if (record) etat.descente.record = points; if (montant) { b.extras.push({ nom: 'Prime de la descente', montant }); b.net += montant; etat.argent += montant; t.gains += montant; }
  etat.avis = [...etat.avis, ...avis].slice(-100); t.avis += avis.length; t.parfaites += avis.length; return { montant, avis, record };
}
