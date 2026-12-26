// Le déroulé de la fête quand on change de véhicule, en secondes.
export const PARADE = { echange: 1.5, stop: 3.3, bouton: 5.8, fin: 9 };
const LOIN = 18;

// Décalage du véhicule à l'instant t, et son piqué du nez au freinage.
export function glissade(t) {
  if (t < PARADE.echange) { const k = Math.max(0, (t - .35) / (PARADE.echange - .35)); return { ancien: true, x: k ? -LOIN * k * k : 0, pique: 0 }; }
  if (t >= PARADE.stop) return { ancien: false, x: 0, pique: 0 };
  const k = (t - PARADE.echange) / (PARADE.stop - PARADE.echange), reste = (1 - k) ** 3, frein = Math.max(0, (k - .65) / .35);
  return { ancien: false, x: LOIN * reste, pique: Math.sin(frein * Math.PI * 2) * .045 * (1 - frein) };
}
export function AVANTAGES(vehicule, associe) {
  return {
    camion: ['3 pizzas au four', 'Une commande de plus à la fois', 'Prix +20 %'],
    gros: ['4 pizzas au four', 'Prix +40 %', 'Un nouvel endroit où t’installer', 'De grosses réservations à honorer'],
    luxe: ['Prix +70 %', associe ? 'Mr.N tient deux postes' : 'Néons, chromes et terrasse', 'Un nouvel endroit t’attend', 'Invente ta propre pizza !'],
  }[vehicule] ?? [];
}
