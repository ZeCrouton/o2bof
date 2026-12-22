// Un seul doigt suivi à la fois. Sortie d'écran, second doigt ou appel entrant : le geste se termine proprement.
export function suivre(el, { debut, bouge, fin }) {
  let id = null, x = 0, y = 0;
  const stop = () => { if (id === null) return; id = null; fin?.(); };
  const surDown = (e) => { if (id !== null || e.button > 0) return; id = e.pointerId; x = e.clientX; y = e.clientY; try { el.setPointerCapture(id); } catch { /* pointeur déjà parti */ } debut?.(x, y); };
  const surMove = (e) => { if (e.pointerId !== id) return; const d = Math.hypot(e.clientX - x, e.clientY - y); x = e.clientX; y = e.clientY; bouge?.(x, y, d); };
  const surFin = (e) => { if (e.pointerId === id) stop(); };
  el.addEventListener('pointerdown', surDown); el.addEventListener('pointermove', surMove);
  for (const n of ['pointerup', 'pointercancel', 'lostpointercapture']) el.addEventListener(n, surFin);
  addEventListener('blur', stop);
  return () => { el.removeEventListener('pointerdown', surDown); el.removeEventListener('pointermove', surMove); for (const n of ['pointerup', 'pointercancel', 'lostpointercapture']) el.removeEventListener(n, surFin); removeEventListener('blur', stop); id = null; };
}
