// Dessins des ingrédients.
export const svg = (d) => `<svg viewBox="0 0 40 40" aria-hidden="true">${d}</svg>`;
export const INGREDIENTS = {
  tomate: ['Tomate', svg('<circle cx="20" cy="22" r="14" fill="#e8343f"/><path d="M20 12l-7-4 5 1 2-5 2 5 5-1z" fill="#3f8f2f"/><ellipse cx="14" cy="18" rx="3" ry="4" fill="#ff7a7a"/>')],
  mozza: ['Mozza', svg('<circle cx="20" cy="20" r="14" fill="#fff" stroke="#d9d2ea" stroke-width="2"/><ellipse cx="15" cy="15" rx="4" ry="3" fill="#f1edfa"/>')],
  basilic: ['Basilic', svg('<path d="M20 36C6 28 8 10 20 4c12 6 14 24 0 32z" fill="#3f9a34"/><path d="M20 8v26M20 18l-6-4M20 18l6-4M20 26l-6-4M20 26l6-4" stroke="#2a6e24" stroke-width="2" fill="none"/>')],
  jambon: ['Jambon', svg('<path d="M6 20C6 9 20 5 29 10s7 20-3 23S6 32 6 20z" fill="#f29a9a" stroke="#fff" stroke-width="3"/><circle cx="24" cy="19" r="4" fill="#fff"/>')],
  champignon: ['Champi', svg('<path d="M4 21C4 10 12 6 20 6s16 4 16 15z" fill="#c9a77f"/><rect x="14" y="20" width="12" height="15" rx="5" fill="#f3e6d2"/>')],
  olive: ['Olive', svg('<ellipse cx="20" cy="20" rx="14" ry="12" fill="#39402c"/><circle cx="24" cy="18" r="5" fill="#e8343f"/>')],
  chevre: ['Chèvre', svg('<path d="M5 15h30v12c0 4-30 4-30 0z" fill="#efe9da"/><ellipse cx="20" cy="15" rx="15" ry="6" fill="#fffdf6" stroke="#e2dac6"/>')],
  bleu: ['Bleu', svg('<path d="M4 28L30 8l6 6v16H4z" fill="#eef1f5" stroke="#c5cfdd"/><g fill="#5f86bd"><circle cx="16" cy="25" r="2.5"/><circle cx="25" cy="18" r="3"/><circle cx="29" cy="26" r="2"/></g>')],
  emmental: ['Emmental', svg('<path d="M4 28L30 8l6 6v16H4z" fill="#ffd45c"/><g fill="#e0a92e"><circle cx="16" cy="26" r="3"/><circle cx="26" cy="18" r="3.5"/><circle cx="30" cy="27" r="2"/></g>')],
  creme: ['Crème', svg('<ellipse cx="20" cy="24" rx="16" ry="11" fill="#fffdf3" stroke="#e2d9bf" stroke-width="2"/><path d="M10 23c4-5 7 4 11 0s6-3 9 0" stroke="#e2d9bf" stroke-width="2.5" fill="none"/>')],
  anchois: ['Anchois', svg('<path d="M3 20c8-9 18-9 25 0-7 9-17 9-25 0z" fill="#7f93a8"/><path d="M27 20l10-7v14z" fill="#66798d"/><circle cx="9" cy="18" r="2" fill="#241a4d"/><path d="M12 24c5 2 9 1 13-2" stroke="#c8d3de" stroke-width="2" fill="none"/>')],
  chorizo: ['Chorizo', svg('<circle cx="20" cy="20" r="15" fill="#8f1d17"/><circle cx="20" cy="20" r="12" fill="#cf3a26"/><g fill="#f6b8a0"><circle cx="15" cy="16" r="2.4"/><circle cx="25" cy="17" r="2"/><circle cx="18" cy="26" r="2.2"/><circle cx="26" cy="25" r="1.7"/></g>')],
  poivron: ['Poivron', svg('<path d="M9 14c-4 10 1 21 7 21 2 0 2-2 4-2s2 2 4 2c6 0 11-11 7-21-3-5-8-3-11-1-3-2-8-4-11 1z" fill="#f0a020"/><path d="M20 13c0-4 1-7 4-8" stroke="#3f8f2f" stroke-width="4" stroke-linecap="round" fill="none"/>')],
  ananas: ['Ananas', svg('<path d="M20 3a17 17 0 1 0 .1 0zm0 11a6 6 0 1 1-.1 0z" fill="#ffd23f" fill-rule="evenodd"/><g stroke="#e0a010" stroke-width="2"><path d="M20 4v8M20 28v8M4 20h8M28 20h8M9 9l6 6M25 25l6 6M31 9l-6 6M15 25l-6 6"/></g>')],
  miel: ['Miel', svg('<path d="M20 4c8 11 12 16 12 21a12 12 0 0 1-24 0c0-5 4-10 12-21z" fill="#f0a41c"/><path d="M14 24c0 5 3 7 6 8" stroke="#ffe0a0" stroke-width="3" stroke-linecap="round" fill="none"/>')],
  roquette: ['Roquette', svg('<path d="M20 37c-1-8-2-12-7-13 4-1 3-5-1-7 5 0 5-4 2-8 5 1 6-1 6-6 0 5 1 7 6 6-3 4-3 8 2 8-4 2-5 6-1 7-5 1-6 5-7 13z" fill="#4c9a2e"/><path d="M20 10v24" stroke="#2f6e1c" stroke-width="2"/>')],
  thon: ['Thon', svg('<path d="M6 13h28v13c0 6-28 6-28 0z" fill="#8fa3b8"/><ellipse cx="20" cy="13" rx="14" ry="6" fill="#e9b9a2"/><path d="M11 13c3-3 6 2 9 0s6-1 9 0" stroke="#c98a72" stroke-width="2" fill="none"/>')],
  oignon: ['Oignon', svg('<g fill="none" stroke-width="3"><circle cx="20" cy="20" r="15" stroke="#a04a8c" fill="#fbeef8"/><circle cx="20" cy="20" r="10" stroke="#c98abb"/><circle cx="20" cy="20" r="5" stroke="#c98abb"/></g>')],
  oeuf: ['Œuf', svg('<path d="M7 22c-4-8 5-17 14-15 8 1 16 8 13 17-2 8-8 10-15 9-5 0-10-5-12-11z" fill="#fff" stroke="#dcd6ea" stroke-width="2"/><circle cx="20" cy="20" r="7" fill="#ffb020"/><circle cx="18" cy="18" r="2" fill="#ffe1a0"/>')],
  saumon: ['Saumon', svg('<path d="M4 24C8 10 26 6 36 12c-1 12-14 22-32 12z" fill="#ff8a65"/><g stroke="#ffd2c0" stroke-width="2.4" fill="none"><path d="M11 25c1-6 5-11 10-14M18 27c1-7 5-12 11-15M25 25c1-5 4-9 8-11"/></g>')],
  patate: ['Patate', svg('<ellipse cx="20" cy="21" rx="16" ry="12" fill="#e2b45c" transform="rotate(-14 20 21)"/><g fill="#b98836"><circle cx="13" cy="19" r="1.7"/><circle cx="23" cy="25" r="1.7"/><circle cx="27" cy="16" r="1.7"/></g>')],
  truffe: ['Truffe', svg('<path d="M6 22c-1-9 7-16 15-15 9 0 15 8 13 16-2 9-9 12-16 11-6-1-11-5-12-12z" fill="#3a2a24"/><path d="M13 17c4 3 8-3 12 1M12 25c5-2 8 3 14 0" stroke="#7a6254" stroke-width="2.4" fill="none"/>')],
};
// Les rayons de la boutique et les coups de main.
export const ICONES = {
  carte: svg('<path d="M20 37L4 9c10-6 22-6 32 0z" fill="currentColor"/><g fill="#e8343f"><circle cx="15" cy="14" r="3.4"/><circle cx="25" cy="15" r="3.4"/><circle cx="20" cy="24" r="3.4"/></g>'),
  aides: svg('<path d="M9 21V11a3 3 0 0 1 6 0V7a3 3 0 0 1 6 0v2a3 3 0 0 1 6 0v4a3 3 0 0 1 6 0v11c0 8-5 13-12 13-6 0-9-3-12-8l-4-6c-2-4 2-6 4-2z" fill="currentColor"/>'),
  materiel: svg('<circle cx="14" cy="14" r="11" fill="currentColor"/><path d="M20 20l14 14" stroke="currentColor" stroke-width="7" stroke-linecap="round"/>'),
  camion: svg('<path d="M2 9h22v20H2zM26 15h7l5 7v7H26z" fill="currentColor"/><g fill="currentColor" stroke="#e4dff4" stroke-width="2.5"><circle cx="11" cy="30" r="5"/><circle cx="30" cy="30" r="5"/></g>'),
  deco: svg('<path d="M20 4C10 4 3 11 3 20s7 16 16 16c4 0 4-3 3-5-2-4 0-6 4-6h4c5 0 7-3 7-7C37 10 30 4 20 4z" fill="currentColor"/><g fill="#e4dff4"><circle cx="11" cy="19" r="3"/><circle cx="17" cy="11" r="3"/><circle cx="27" cy="12" r="3"/></g>'),
};
export const ICONES_AIDES = {
  antiseche: svg('<rect x="7" y="4" width="26" height="32" rx="3" fill="#ffc93a"/><path d="M12 13h16M12 20h16M12 27h10" stroke="#241a4d" stroke-width="3" stroke-linecap="round"/>'),
  olives: svg('<path d="M4 20h32c0 9-7 15-16 15S4 29 4 20z" fill="#5fb0d0"/><g fill="#6f8f2e"><circle cx="13" cy="16" r="6"/><circle cx="26" cy="16" r="6"/><circle cx="20" cy="11" r="6"/></g><g fill="#e8343f"><circle cx="14" cy="15" r="2"/><circle cx="27" cy="15" r="2"/><circle cx="21" cy="9" r="2"/></g>'),
  repondeur: svg('<rect x="4" y="12" width="32" height="22" rx="5" fill="#241a4d"/><path d="M8 9c6-5 18-5 24 0" stroke="#e8343f" stroke-width="6" stroke-linecap="round" fill="none"/><g fill="#d9f23c"><circle cx="13" cy="23" r="4"/><circle cx="27" cy="23" r="4"/></g>'),
  minuteur: svg('<rect x="16" y="2" width="8" height="6" rx="2" fill="#a81d33"/><circle cx="20" cy="22" r="15" fill="#e8343f"/><circle cx="20" cy="22" r="10" fill="#fff"/><path d="M20 15v7l5 3" stroke="#241a4d" stroke-width="3" stroke-linecap="round" fill="none"/>'),
  base: svg('<circle cx="20" cy="20" r="17" fill="#f0c070"/><circle cx="20" cy="20" r="13" fill="#e8343f"/><g fill="#fff"><circle cx="14" cy="16" r="4"/><circle cx="25" cy="15" r="4"/><circle cx="20" cy="26" r="4"/></g>'),
  patons: svg('<g fill="#fbe6bd" stroke="#dcb977" stroke-width="2"><circle cx="20" cy="13" r="8"/><circle cx="11" cy="25" r="8"/><circle cx="29" cy="25" r="8"/></g>'),
};
