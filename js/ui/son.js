// Petits bruitages fabriqués sur place, sans fichier.
import { creerMusique, debrancher } from './musique.js';
let ctx, actif = true, zik = null, veut = { musique: true, humeur: 'calme', pause: false, sourd: false };
const appliquer = () => { if (!zik) return; zik.humeur(veut.humeur); zik.etouffer(veut.sourd); zik.marche(actif && veut.musique && !veut.pause); };
export const activer = (v) => { actif = v; appliquer(); };
// La musique s'adapte : { musique, humeur, pause, sourd }.
export function musique(o) { if (Object.entries(o).every(([k, v]) => veut[k] === v)) return; Object.assign(veut, o); appliquer(); }
export function reveiller() {
  try { ctx ??= new AudioContext(); if (ctx.state !== 'running') ctx.resume(); } catch { return; /* pas de son */ }
  if (!zik) { zik = creerMusique(ctx, ctx.destination); setInterval(() => { if (ctx.state === 'running') zik.avancer(); }, 80); appliquer(); }
}
function note(f, t0, duree, vol = .12, type = 'triangle', f2 = f) {
  if (!actif || !ctx || ctx.state !== 'running') return;
  const o = ctx.createOscillator(), g = ctx.createGain(), t = ctx.currentTime + t0;
  o.type = type; o.frequency.setValueAtTime(f, t); o.frequency.exponentialRampToValueAtTime(f2, t + duree);
  g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + .008); g.gain.exponentialRampToValueAtTime(.0008, t + duree);
  o.connect(g).connect(ctx.destination); o.start(t); o.stop(t + duree + .02); debrancher(o, g);
}
function souffle(duree, freq, vol) {
  if (!actif || !ctx || ctx.state !== 'running') return;
  const n = ctx.sampleRate * duree, b = ctx.createBuffer(1, n, ctx.sampleRate), d = b.getChannelData(0); for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / n);
  const s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain(); s.buffer = b; f.type = 'bandpass'; f.frequency.value = freq; g.gain.value = vol; s.connect(f).connect(g).connect(ctx.destination); s.start(); debrancher(s, f, g);
}
export const son = {
  touche: () => note(520, 0, .07, .08), pose: () => note(260, 0, .1, .14, 'sine', 150), four: () => souffle(.35, 700, .3), feu: () => souffle(.22, 420, .4),
  frotte: () => souffle(.09, 2400, .06), client: () => { note(880, 0, .12, .07); note(1175, .1, .22, .07); },
  super: () => { zik?.baisser(.5); [659, 784, 988, 1319].forEach((f, i) => note(f, i * .07, .18, .1)); }, bof: () => { note(440, 0, .14, .1); note(392, .12, .2, .1); },
  minuteur: () => { for (let i = 0; i < 3; i++) note(2349, i * .09, .08, .07); },
  cafe: () => { note(1319, 0, .1, .06); note(1760, .09, .25, .06); }, rate: () => { zik?.baisser(.7); note(233, 0, .2, .1, 'sawtooth', 196); note(175, .18, .35, .1, 'sawtooth', 130); }, sonnerie: () => { zik?.baisser(1.1); for (let i = 0; i < 6; i++) note(i % 2 ? 1250 : 1000, i * .06, .07, .07, 'square'); },
  roulement: () => { zik?.baisser(3); for (let i = 0; i < 26; i++) note(110 + (i % 2) * 14, i * .05, .06, .03 + i * .004, 'square', 80); },
  moteur: () => { note(55, 0, 1.3, .12, 'sawtooth', 150); souffle(1.2, 160, .25); },
  klaxon: () => { for (const t of [0, .22]) { note(392, t, t ? .4 : .16, .1, 'square'); note(494, t, t ? .4 : .16, .08, 'square'); } },
  fanfare: () => { zik?.baisser(3.5); [[523, 0], [659, .14], [784, .28], [1047, .46], [784, .74], [1047, .9]].forEach(([f, t], i) => { const d = i === 5 ? .9 : .22; note(f, t, d, .13); note(f / 2, t, d, .09, 'square'); note(f * 1.5, t, d, .04); }); },
  petard: () => { souffle(.4, 900 + Math.random() * 1600, .22); },
  lance: () => souffle(.28, 1300, .22), boing: () => note(170, 0, .22, .16, 'sine', 560), plaf: () => { souffle(.14, 300, .5); note(140, 0, .12, .16, 'sine', 70); }, monte: (n) => { const f = 523 * 2 ** (Math.min(n, 12) / 12 * 1.2); note(f, 0, .12, .12); note(f * 1.5, .07, .2, .1); },
  caisse: () => { note(1568, 0, .09, .09, 'square'); note(2093, .07, .3, .07); },
};
