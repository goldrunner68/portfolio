// Avatar de l'accueil : il lève la main et salue, puis suit le pointeur. Aucune webcam.
import { dessinerAvatar } from './avatar.js';
import { POSES, dessinerMain } from './mains.js';
const grand = matchMedia('(min-width: 1081px) and (min-height: 560px)'); // cadre d'ordinateur : tête plus haute, buste plus long
const calme = matchMedia('(prefers-reduced-motion: reduce)');
const bloc = document.querySelector('[data-salut]'), toile = bloc.querySelector('canvas'), bouton = bloc.querySelector('button'), bulle = bloc.querySelector('.bulle'), ctx = toile.getContext('2d');
const DUREE = 4200, doux = v => { v = Math.min(1, Math.max(0, v)); return v * v * (3 - 2 * v); };
const cible = { x: 0, y: 0 }, vue = { x: 0, y: 0, s: .4, c: 0 };
let salut = 0, visible = false, pause = calme.matches, image = 0, avant = 0, clin = 1800, dernier = -1e9;
// Bras qui salue, en pixels de la photo d'origine (visage centré en 910, 410). k = 0 : le long du corps, 1 : levé ; onde : balancement.
// L'avant-bras passe devant le buste, puis la main se retourne : on voit le dos, puis la paume.
const mel = (a, b, t) => a + (b - a) * t, teinte = (a, b, t) => `rgb(${a.map((v, i) => Math.round(mel(v, b[i], t)))})`;
function bras(e, X, Y, k, onde) {
  if (k <= 0) return;
  const x = ctx, P = (a, b) => [X + (a - 910) * e, Y + (b - 410) * e], epaule = P(634, 814), coude = P(mel(548, 428, k) + onde * 6, mel(1230, 1015, k));
  const angle = mel(Math.PI, .13, k) + onde * .17, l = mel(420, 365, k) * (1 - .4 * Math.sin(Math.PI * k)) * e, d = [Math.sin(angle), -Math.cos(angle)], p = [coude[0] + d[0] * l, coude[1] + d[1] * l];
  const pt = (h, w) => [p[0] - d[0] * h * e - d[1] * w * e, p[1] - d[1] * h * e + d[0] * w * e], boule = (q, r, c) => { x.fillStyle = c; x.beginPath(); x.arc(...q, r * e, 0, 7); x.fill(); };
  const tronc = (A, ra, B, rb, c) => { const v = [B[0] - A[0], B[1] - A[1]], z = Math.hypot(...v) || 1, n = [-v[1] / z * e, v[0] / z * e]; x.fillStyle = c; x.beginPath(); [[A, ra], [B, rb], [B, -rb], [A, -ra]].forEach(([q, r], i) => x[i ? 'lineTo' : 'moveTo'](q[0] + n[0] * r, q[1] + n[1] * r)); x.closePath(); x.fill(); };
  x.setTransform(1, 0, 0, 1, 0, 0);
  const T = [31, 30, 37], tissu = teinte(T, T, 0), manche = teinte([21, 20, 26], T, k), bord = '#0d0c11', haut = x.createLinearGradient(...epaule, ...coude), fin = pt(46, 0), debut = [0, 1].map(i => mel(epaule[i], coude[i], .38));
  haut.addColorStop(0, tissu); haut.addColorStop(.35, manche); haut.addColorStop(1, manche);
  tronc(debut, 72.5, coude, 73, bord); boule(coude, 73, bord); boule(epaule, 75, tissu); tronc(epaule, 75, coude, 69, haut); boule(coude, 69, manche); // haut du bras, fondu dans l'épaule
  tronc(pt(70, 0), 36, p, 34, '#cc8f73'); tronc(coude, 73, fin, 58, bord); boule(coude, 69, manche); tronc(coude, 69, fin, 54, manche); // avant-bras
  tronc(pt(82, 0), 59, fin, 58, '#34323d'); x.strokeStyle = '#4b4956'; x.lineWidth = 2.5 * e; for (const h of [82, 46]) { x.beginPath(); x.moveTo(...pt(h, -57)); x.lineTo(...pt(h, 57)); x.stroke(); }
  const tour = Math.cos(Math.PI * doux((k - .55) / .35)), paume = tour < 0;
  dessinerMain(x, paume ? POSES.ouverte : POSES.dos, { x: p[0], y: p[1], s: 150 * e, angle: angle + onde * .16, miroir: paume ? 1 : -1, large: Math.max(.22, Math.abs(tour)) });
}
function dessiner() {
  const W = toile.width, H = toile.height; if (!W) return; const e = W * bloc.clientWidth / toile.clientWidth / 1120, X = 675 * e, Y = (grand.matches ? 226 : 245) * e;
  const t = calme.matches ? .5 : salut / DUREE, k = doux(t / .2) * (1 - doux((t - .82) / .18)), onde = k * Math.sin((t - .2) * DUREE / 1000 * 2 * Math.PI * 1.35) * doux((t - .17) / .08), r = calme.matches ? 0 : onde;
  bulle.classList.toggle('visible', k > .75);
  dessinerAvatar(ctx, W, H, { x: X, y: Y, echelle: e, sansBras: k > 0, sourire: Math.max(vue.s, k), sourcils: k * .5, cligne: [vue.c, vue.c], regard: [vue.x, vue.y], tourne: [vue.y * .28, vue.x * .38, vue.x * .04 - k * .05] });
  bras(e, X, Y, k, r);
}
const boucle = t => { image = requestAnimationFrame(boucle); const dt = Math.min(50, t - avant); avant = t;
  if (salut < DUREE) { salut = Math.min(DUREE, salut + dt); if (t - dernier > 2500) cible.x = cible.y = 0; } else if (t - dernier > 2500) { cible.x = Math.sin(t / 2600) * .35; cible.y = Math.sin(t / 3700) * .15; }
  const k = 1 - Math.exp(-dt / 140); vue.x += (cible.x - vue.x) * k; vue.y += (cible.y - vue.y) * k;
  clin -= dt; vue.c = clin < 0 ? Math.sin(Math.min(1, -clin / 170) * Math.PI) : 0; if (clin < -170) clin = 2200 + Math.random() * 3200;
  dessiner(); };
const regler = () => { cancelAnimationFrame(image); bouton.textContent = pause ? 'Animer' : 'Pause'; if (visible && !pause) { avant = performance.now(); image = requestAnimationFrame(boucle); } else dessiner(); };
addEventListener('pointermove', ev => { const r = toile.getBoundingClientRect(), borne = v => Math.max(-1, Math.min(1, v)); dernier = performance.now(); cible.x = borne((ev.clientX - r.left - r.width * .59) / 420); cible.y = borne(-(ev.clientY - r.top - r.height * .26) / 320); }, { passive: true });
toile.addEventListener('pointerenter', () => { if (salut >= DUREE) salut = 0; });
bouton.addEventListener('click', () => { pause = !pause; if (!pause && salut >= DUREE) salut = 0; regler(); });
calme.addEventListener('change', () => { pause = calme.matches; regler(); });
new ResizeObserver(() => { const r = toile.getBoundingClientRect(), d = Math.min(devicePixelRatio, 2); toile.width = Math.round(r.width * d); toile.height = Math.round(r.height * d); dessiner(); }).observe(toile);
new IntersectionObserver(([v]) => { visible = v.isIntersecting; regler(); }).observe(toile);
