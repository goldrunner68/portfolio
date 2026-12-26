// Portrait fixe de la section « À propos » : le même personnage que l'accueil, sans animation.
import { dessinerAvatar } from './avatar.js';
const toile = document.querySelector('[data-portrait]');
new ResizeObserver(() => {
  const r = toile.getBoundingClientRect(), d = Math.min(devicePixelRatio, 2), W = toile.width = Math.round(r.width * d), H = toile.height = Math.round(r.height * d);
  if (W) dessinerAvatar(toile.getContext('2d'), W, H, { x: W / 2, y: H * .4, echelle: W / 660, sourire: 1 });
}).observe(toile);
