import test from 'node:test'; import assert from 'node:assert/strict'; import { creerMusique } from '../js/ui/musique.js';
// Faux moteur audio : il compte ce qui reste branché.
function faux() {
  const branches = new Set(), sources = [], param = () => new Proxy({ value: 0 }, { get: (o, k) => k in o ? o[k] : () => {} });
  const noeud = () => { const n = { connect(x) { branches.add(n); return x; }, disconnect() { branches.delete(n); } }; for (const k of ['frequency', 'gain', 'detune', 'Q']) n[k] = param(); return n; };
  const source = () => { const n = noeud(); n.start = () => {}; n.stop = () => {}; sources.push(n); return n; };
  return { branches, sources, ctx: { currentTime: 0, sampleRate: 8000, destination: noeud(), createGain: noeud, createBiquadFilter: noeud, createOscillator: source, createBufferSource: source, createBuffer: (c, n) => ({ getChannelData: () => new Float32Array(n) }) } };
}
for (const h of ['calme', 'atelier', 'service', 'rush']) test(`musique « ${h} » : les notes finies ne restent pas branchées`, () => {
  const { ctx, branches, sources } = faux(), z = creerMusique(ctx, ctx.destination), base = branches.size;
  z.humeur(h); z.marche(true); z.avancer(60); assert.ok(sources.length > 100); assert.ok(branches.size > base);
  for (const s of sources) s.onended?.(); assert.equal(branches.size, base);
});
