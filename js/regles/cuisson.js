// Temps de cuisson, en secondes au four bien chaud.
export const PARFAITE = 7, CRAMEE = 9.5;
export const limite = (ameliorations = []) => PARFAITE + (CRAMEE - PARFAITE) * (ameliorations.includes('four') ? 1.4 : 1);
export const etatCuisson = (t, ameliorations = []) => t < PARFAITE ? 'crue' : t <= limite(ameliorations) + 1e-9 ? 'parfaite' : 'cramee';
