// Temps de cuisson, en secondes au four bien chaud.
export const PARFAITE = 7, CRAMEE = 9.5;
export const etatCuisson = (t) => t < PARFAITE ? 'crue' : t <= CRAMEE + 1e-9 ? 'parfaite' : 'cramee';
