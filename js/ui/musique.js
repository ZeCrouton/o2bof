// Musique de fond jouée note à note, sans fichier : une petite tarentelle qui suit l'humeur du service.
// Humeurs : calme (accueil, boutique, soir), atelier (four, pâte, ménage), service, rush.
const HUMEURS = {
  calme: { tempo: 58, vol: .5, basse: .8, guitare: .75, chant: .8, accordeon: 0, tambourin: 0, repos: 2 },
  atelier: { tempo: 70, vol: .55, basse: 1, guitare: .9, chant: .75, accordeon: 0, tambourin: 0, repos: 1 },
  service: { tempo: 84, vol: .5, basse: 1, guitare: 1, chant: .7, accordeon: .5, tambourin: .35, repos: 1 },
  rush: { tempo: 106, vol: .62, basse: 1.15, guitare: 1, chant: .9, accordeon: .8, tambourin: 1, repos: 0 },
};
const ACCORDS = { Lam: [45, 57, 60, 64], Rem: [50, 57, 62, 65], Mi: [40, 56, 59, 64], Do: [48, 55, 60, 64], Sol: [43, 55, 59, 62], Fa: [41, 57, 60, 65], La7: [45, 55, 61, 64] };
// Quatre phrases de huit mesures à 6/8. Mélodie : [croche de départ dans la mesure, note, durée en croches].
const PHRASES = [
  { a: ['Lam', 'Lam', 'Rem', 'Rem', 'Mi', 'Mi', 'Lam', 'Lam'], m: [[[0, 69, 2], [2, 72, 1], [3, 76, 3]], [[0, 74, 1], [1, 72, 1], [2, 71, 1], [3, 69, 3]], [[0, 65, 2], [2, 69, 1], [3, 74, 3]], [[0, 72, 1], [1, 70, 1], [2, 69, 1], [3, 65, 3]], [[0, 68, 2], [2, 71, 1], [3, 74, 2], [5, 72, 1]], [[0, 71, 3], [3, 68, 3]], [[0, 69, 1], [1, 71, 1], [2, 72, 1], [3, 76, 2], [5, 72, 1]], [[0, 69, 5]]] },
  { a: ['Do', 'Sol', 'Sol', 'Do', 'Fa', 'Do', 'Sol', 'Do'], m: [[[0, 67, 1], [1, 72, 1], [2, 76, 1], [3, 79, 3]], [[0, 77, 2], [2, 74, 1], [3, 71, 3]], [[0, 74, 1], [1, 76, 1], [2, 77, 1], [3, 74, 2], [5, 71, 1]], [[0, 72, 5]], [[0, 77, 2], [2, 76, 1], [3, 72, 2], [5, 69, 1]], [[0, 76, 2], [2, 72, 1], [3, 67, 3]], [[0, 71, 1], [1, 72, 1], [2, 74, 1], [3, 77, 2], [5, 71, 1]], [[0, 72, 5]]] },
  { a: ['Rem', 'Lam', 'Mi', 'Lam', 'Rem', 'Lam', 'Mi', 'Lam'], m: [[[0, 77, 3], [3, 74, 2], [5, 77, 1]], [[0, 76, 3], [3, 72, 3]], [[0, 74, 1], [1, 71, 1], [2, 68, 1], [3, 71, 3]], [[0, 72, 2], [2, 71, 1], [3, 69, 3]], [[0, 74, 2], [2, 77, 1], [3, 81, 3]], [[0, 79, 1], [1, 77, 1], [2, 76, 1], [3, 72, 3]], [[0, 71, 2], [2, 74, 1], [3, 68, 2], [5, 71, 1]], [[0, 69, 5]]] },
  { a: ['Fa', 'Do', 'Sol', 'Do', 'La7', 'Rem', 'Mi', 'Lam'], m: [[[0, 72, 3], [3, 69, 1], [4, 72, 1], [5, 77, 1]], [[0, 76, 5]], [[0, 74, 3], [3, 71, 1], [4, 74, 1], [5, 79, 1]], [[0, 76, 5]], [[0, 73, 2], [2, 76, 1], [3, 79, 3]], [[0, 77, 2], [2, 74, 1], [3, 69, 3]], [[0, 68, 1], [1, 71, 1], [2, 74, 1], [3, 76, 2], [5, 71, 1]], [[0, 69, 5]]] },
];
const hz = (n) => 440 * 2 ** ((n - 69) / 12);

// Une note finie doit être débranchée : sinon le téléphone continue de la calculer, et au bout de quelques minutes le son grésille.
export const debrancher = (source, ...noeuds) => { source.onended = () => { for (const n of [source, ...noeuds]) n.disconnect(); }; };

export function creerMusique(ctx, sortie) {
  const voile = ctx.createBiquadFilter(), gain = ctx.createGain(); voile.type = 'lowpass'; voile.frequency.value = 6500; gain.gain.value = 0; voile.connect(gain).connect(sortie);
  const bruit = ctx.createBuffer(1, ctx.sampleRate * .12, ctx.sampleRate), d = bruit.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / d.length) ** 2;
  let humeur = 'calme', prochain = 0, croche = 0, suite = 0, phrase = 0, chante = true, joue = false, tempo = HUMEURS.calme.tempo;

  function pince(n, t, vol, duree, brillance = 2600, type = 'triangle') { // guitare et mandoline
    const o = ctx.createOscillator(), h = ctx.createOscillator(), f = ctx.createBiquadFilter(), g = ctx.createGain(), k = ctx.createGain();
    o.type = type; h.type = 'sawtooth'; o.frequency.value = hz(n); h.frequency.value = hz(n) * 1.003; k.gain.value = .22; f.type = 'lowpass'; f.frequency.setValueAtTime(brillance, t); f.frequency.exponentialRampToValueAtTime(500, t + duree);
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + .006); g.gain.exponentialRampToValueAtTime(.0006, t + duree);
    o.connect(f); h.connect(k).connect(f); f.connect(g).connect(voile); o.start(t); h.start(t); o.stop(t + duree + .02); h.stop(t + duree + .02); debrancher(o, h, k, f, g);
  }
  function souffle(n, t, vol, duree) { // accordéon, en retrait
    const g = ctx.createGain(), f = ctx.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 1300; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + .05); g.gain.setValueAtTime(vol, t + duree * .7); g.gain.linearRampToValueAtTime(0, t + duree);
    for (const x of [-5, 5]) { const o = ctx.createOscillator(); o.type = 'square'; o.frequency.value = hz(n); o.detune.value = x; o.connect(f); o.start(t); o.stop(t + duree + .02); debrancher(o, ...(x > 0 ? [f, g] : [])); } f.connect(g).connect(voile);
  }
  function tape(t, vol, aigu) { const s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain(); s.buffer = bruit; f.type = 'highpass'; f.frequency.value = aigu; g.gain.value = vol; s.connect(f).connect(g).connect(voile); s.start(t); debrancher(s, f, g); }

  function jouer(t, pas) {
    const h = HUMEURS[humeur], P = PHRASES[phrase], mesure = Math.floor(croche / 6), c = croche % 6, A = ACCORDS[P.a[mesure]], v = .9 + Math.random() * .2;
    if (c === 0) pince(A[0], t, .2 * h.basse * v, 1.1, 700, 'sine'); if (c === 3) pince(A[0] + (mesure % 2 ? 7 : 0), t, .14 * h.basse * v, .8, 700, 'sine');
    if (humeur === 'calme') { if (c) pince(A[1 + (c - 1) % 3], t, .042 * h.guitare * v, .9, 1700); } // arpège
    else if (c === 2 || c === 5 || (humeur === 'rush' && (c === 1 || c === 4))) A.slice(1).forEach((n, i) => pince(n, t + i * .008, .036 * h.guitare * v * (c === 2 || c === 5 ? 1 : .6), .3, 2200));
    if (h.accordeon && c === 0) A.slice(1).forEach((n) => souffle(n, t, .0075 * h.accordeon, pas * 5.4));
    if (h.tambourin) { tape(t, (c % 3 ? .03 : .06) * h.tambourin, 6500); if (c === 0) tape(t, .05 * h.tambourin, 900); }
    if (chante) for (const [q, n, l] of P.m[mesure]) if (q === c) {
      const vol = .085 * h.chant * v, oct = humeur === 'calme' ? 0 : 12;
      if (l >= 3) { const pasTr = pas / 3; for (let i = 0; i < l * 3 - 1; i++) pince(n + oct, t + i * pasTr, vol * (i ? .42 : 1) * (1 - i / (l * 3) * .5), .16, 3200); } // trémolo de mandoline
      else pince(n + oct, t, vol, .16 + l * .16, 3200);
    }
    if (++croche === 48) { croche = 0; suite++; const r = h.repos; // le chant se tait régulièrement, pour ne jamais lasser
      chante = r === 0 ? suite % 4 !== 3 : suite % (r + 1) === 0; phrase = (phrase + (Math.random() < .7 ? 1 : 2)) % PHRASES.length; }
  }
  const viser = (v, duree) => { const t = ctx.currentTime, g = gain.gain; g.cancelScheduledValues(t); g.setTargetAtTime(v, t, duree / 3); };
  return {
    // À appeler souvent : prépare les notes du prochain quart de seconde.
    avancer(jusque = ctx.currentTime + .3) { if (!joue) return; if (prochain < ctx.currentTime) prochain = ctx.currentTime + .05; while (prochain < jusque) { const but = HUMEURS[humeur].tempo; tempo += (but - tempo) * .04; const pas = 60 / tempo / 3; jouer(prochain, pas); prochain += pas; } },
    humeur(h) { if (h === humeur) return; humeur = h; if (joue) viser(HUMEURS[h].vol, 1.6); },
    marche(oui) { if (oui === joue) return; joue = oui; viser(oui ? HUMEURS[humeur].vol : 0, oui ? 1.2 : .35); },
    etouffer(oui) { voile.frequency.setTargetAtTime(oui ? 420 : 6500, ctx.currentTime, .25); },   // four en panne : tout s'assourdit
    baisser(duree = .9) { if (!joue) return; const v = HUMEURS[humeur].vol; viser(v * .4, .15); gain.gain.setTargetAtTime(v, ctx.currentTime + duree, .5); }, // laisse passer un bruitage important
  };
}
