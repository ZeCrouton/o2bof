// Petits bruitages fabriqués sur place, sans fichier.
let ctx, actif = true;
export const activer = (v) => { actif = v; };
export function reveiller() { try { ctx ??= new AudioContext(); if (ctx.state === 'suspended') ctx.resume(); } catch { /* pas de son */ } }
function note(f, t0, duree, vol = .12, type = 'triangle', f2 = f) {
  if (!actif || !ctx || ctx.state !== 'running') return;
  const o = ctx.createOscillator(), g = ctx.createGain(), t = ctx.currentTime + t0;
  o.type = type; o.frequency.setValueAtTime(f, t); o.frequency.exponentialRampToValueAtTime(f2, t + duree);
  g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + .008); g.gain.exponentialRampToValueAtTime(.0008, t + duree);
  o.connect(g).connect(ctx.destination); o.start(t); o.stop(t + duree + .02);
}
function souffle(duree, freq, vol) {
  if (!actif || !ctx || ctx.state !== 'running') return;
  const n = ctx.sampleRate * duree, b = ctx.createBuffer(1, n, ctx.sampleRate), d = b.getChannelData(0); for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / n);
  const s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain(); s.buffer = b; f.type = 'bandpass'; f.frequency.value = freq; g.gain.value = vol; s.connect(f).connect(g).connect(ctx.destination); s.start();
}
export const son = {
  touche: () => note(520, 0, .07, .08), pose: () => note(260, 0, .1, .14, 'sine', 150), four: () => souffle(.35, 700, .3), feu: () => souffle(.22, 420, .4),
  frotte: () => souffle(.09, 2400, .06), client: () => { note(880, 0, .12, .07); note(1175, .1, .22, .07); },
  super: () => [659, 784, 988, 1319].forEach((f, i) => note(f, i * .07, .18, .1)), bof: () => { note(440, 0, .14, .1); note(392, .12, .2, .1); },
  rate: () => { note(233, 0, .2, .1, 'sawtooth', 196); note(175, .18, .35, .1, 'sawtooth', 130); }, sonnerie: () => { for (let i = 0; i < 6; i++) note(i % 2 ? 1250 : 1000, i * .06, .07, .07, 'square'); },
  caisse: () => { note(1568, 0, .09, .09, 'square'); note(2093, .07, .3, .07); },
};
