// État de la partie et sauvegarde sur l'appareil.
export const CLE = 'o2bof.v1';
export const etatNeuf = () => ({ v: 1, argent: 0, jour: 1, vehicule: 'roulotte', ameliorations: [], avis: [], sale: false, son: true, associe: null });

const nombre = (x, defaut, min) => Number.isFinite(x) && x >= min ? x : defaut;
const liste = (x, garde) => Array.isArray(x) ? x.filter(garde) : [];

function lireAssocie(a) {
  if (!a || typeof a !== 'object') return null;
  const xp = (p) => Math.floor(nombre(a.xp?.[p], 0, 0));
  return { poste: ['four', 'pate', 'telephone'].includes(a.poste) ? a.poste : 'four', xp: { four: xp('four'), pate: xp('pate'), telephone: xp('telephone') } };
}

export function charger(stockage) {
  const n = etatNeuf();
  try {
    const e = JSON.parse(stockage.getItem(CLE));
    if (!e || e.v !== 1) return n;
    return {
      v: 1,
      argent: nombre(e.argent, 0, 0),
      jour: Math.floor(nombre(e.jour, 1, 1)),
      vehicule: e.vehicule === 'camion' ? 'camion' : 'roulotte',
      ameliorations: liste(e.ameliorations, (x) => typeof x === 'string'),
      avis: liste(e.avis, (a) => a && Number.isFinite(a.note) && typeof a.texte === 'string').map((a) => ({ ...a, note: Math.max(1, Math.min(5, Math.round(a.note))) })),
      sale: e.sale === true,
      son: e.son !== false,
      associe: lireAssocie(e.associe),
    };
  } catch { return n; }
}

export function sauver(stockage, etat) {
  try { stockage.setItem(CLE, JSON.stringify(etat)); return true; } catch { return false; }
}
