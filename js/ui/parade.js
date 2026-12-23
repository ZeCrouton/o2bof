// La fête du nouveau véhicule : bannière, confettis, feux d'artifice.
import { PARADE } from '../regles/parade.js';

const COULEURS = ['#ffc93a', '#e8343f', '#2f86e0', '#5fae2e', '#f57fae', '#ffffff'];
const hasard = (a, b) => a + Math.random() * (b - a), une = () => COULEURS[Math.floor(Math.random() * COULEURS.length)];

export function ouvrirParade(nom, avantages) {
  const el = document.createElement('div'); el.id = 'parade'; el.setAttribute('role', 'dialog'); el.setAttribute('aria-modal', 'true');
  el.innerHTML = `<canvas></canvas><div class="eclair"></div><div class="titre"><p>Nouveau véhicule !</p><h2>${nom}</h2></div>
    <div class="bas"><ul>${avantages.map((a) => `<li>${a}</li>`).join('')}</ul><button class="action large" data-a="enRoute">En route !</button></div>`;
  document.body.append(el);
  const toile = el.querySelector('canvas'), c = toile.getContext('2d'), l = toile.width = innerWidth, h = toile.height = innerHeight;
  let grains = [], prochain = 0;
  const eclater = (x, y, n, force, poids, c1) => { for (let i = 0; i < n; i++) { const a = hasard(0, Math.PI * 2), v = hasard(.3, 1) * force; grains.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, g: poids, vie: hasard(.9, 1.6), c: c1 ?? une(), t: hasard(3, 6), r: hasard(0, 6) }); } };
  const canon = (x, sens) => { for (let i = 0; i < 90; i++) grains.push({ x, y: h * .72, vx: sens * hasard(40, 420), vy: -hasard(250, 900), g: 700, vie: hasard(2, 3.4), c: une(), t: hasard(6, 11), r: hasard(0, 6), papier: true }); };
  return {
    el, voir: (classe) => el.classList.add(classe),
    exploser: () => { canon(0, 1); canon(l, -1); },
    // Un pas d'animation ; t est le temps écoulé depuis le début.
    dessiner(dt, t) {
      if (t >= PARADE.stop && t < PARADE.fin && (prochain -= dt) <= 0) { prochain = hasard(.22, .45); eclater(hasard(l * .12, l * .88), hasard(h * .12, h * .4), 46, 260, 160, une()); }
      c.clearRect(0, 0, l, h);
      grains = grains.filter((p) => (p.vie -= dt) > 0 && p.y < h + 20);
      for (const p of grains) {
        const frein = p.papier ? .985 : .97; p.vx *= frein; p.vy = p.vy * frein + p.g * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.r += dt * 8;
        c.globalAlpha = Math.min(1, p.vie * 1.6); c.fillStyle = p.c;
        if (p.papier) { c.save(); c.translate(p.x, p.y); c.rotate(p.r); c.fillRect(-p.t / 2, -p.t / 3, p.t, p.t * .66 * Math.abs(Math.cos(p.r * .7)) + 1); c.restore(); }
        else { c.beginPath(); c.arc(p.x, p.y, p.t / 2, 0, 7); c.fill(); }
      }
      c.globalAlpha = 1;
    },
    fermer: () => el.remove(),
  };
}
