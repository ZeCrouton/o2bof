// La tombola des commerçants : une enveloppe par soir, un lot fixé avant le choix, et jamais rien à perdre.
export const GARANTIE = 15, GROS_LOT = 500;
export const COUPS = {
  patons: { nom: '4 pâtons d’avance', texte: 'Demain, tu ouvres avec 4 pâtes de plus.', matin: '4 pâtes de plus à l’ouverture.' },
  patience: { nom: 'Clients de bonne humeur', texte: 'Demain, tous tes clients patientent 20 % de plus.', matin: 'Tous tes clients patientent 20 % de plus.' },
};
const parmi = (t, alea) => t[Math.min(t.length - 1, Math.floor(alea() * t.length))];
export const tombolaNeuve = () => ({ sans: 0, coup: null });
export const lireTombola = (t) => ({ sans: Number.isFinite(t?.sans) && t.sans > 0 ? Math.min(GARANTIE, Math.floor(t.sans)) : 0, coup: Number.isFinite(t?.coup?.jour) && Object.hasOwn(COUPS, t.coup.id) ? { jour: t.coup.jour, id: t.coup.id } : null });
// Le lot du soir. Les montants doublent avec le camion de luxe.
export function tirerLot(etat, alea = Math.random) {
  const x = etat.vehicule === 'luxe' ? 2 : 1, d = alea();
  if (etat.tombola.sans >= GARANTIE || d >= .95) return { sorte: 'gros', montant: GROS_LOT * x };
  if (d < .5) return { sorte: 'petit', montant: parmi([30, 35, 40, 45, 50, 55, 60], alea) * x };
  if (d < .8) return { sorte: 'beau', montant: parmi([100, 110, 120, 130, 140, 150], alea) * x };
  return { sorte: 'coup', coup: parmi(Object.keys(COUPS), alea), montant: 0 };
}
// Ouvre l'enveloppe du soir, une seule fois. etat.jour est déjà celui de demain.
export function ouvrirEnveloppe(etat, b) {
  const l = b?.tombola; if (!l || l.ouverte) return null;
  l.ouverte = true; etat.tombola.sans = l.sorte === 'gros' ? 0 : Math.min(GARANTIE, etat.tombola.sans + 1);
  if (l.sorte === 'coup') etat.tombola.coup = { jour: etat.jour, id: l.coup };
  else { etat.argent += l.montant; etat.totaux.gains += l.montant; b.extras.push({ nom: 'Tombola', montant: l.montant }); b.net += l.montant; }
  return l;
}
export const coupDuJour = (etat) => etat.tombola.coup?.jour === etat.jour ? etat.tombola.coup.id : null;
