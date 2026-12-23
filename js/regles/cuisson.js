// Temps de cuisson, en secondes au four bien chaud.
export const PARFAITE = 7, CRAMEE = 9.5;
export const etatCuisson = (t, cramee = CRAMEE) => t < PARFAITE ? 'crue' : t <= cramee + 1e-9 ? 'parfaite' : 'cramee';
