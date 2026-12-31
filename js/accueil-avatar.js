// Avatar de l'accueil : il lève la main et salue, puis suit le pointeur. Aucune webcam.
import { dessinerAvatar } from './avatar.js';
import { POSES, dessinerMain } from './mains.js';
const grand = matchMedia('(min-width: 1081px) and (min-height: 560px)'); // cadre d'ordinateur : tête plus haute
const calme = matchMedia('(prefers-reduced-motion: reduce)');
const bloc = document.querySelector('[data-salut]'), toile = bloc.querySelector('canvas'), bouton = bloc.querySelector('button'), bulle = bloc.querySelector('.bulle'), ctx = toile.getContext('2d');
const DUREE = 4200, doux = v => { v = Math.min(1, Math.max(0, v)); return v * v * (3 - 2 * v); };
const cible = { x: 0, y: 0 }, vue = { x: 0, y: 0, s: .4, c: 0 };
let salut = 0, visible = false, pause = calme.matches, image = 0, avant = 0, clin = 1800, dernier = -1e9;
// Bras qui salue, en pixels de la photo d'origine (visage centré en 910, 410). k = 0 : le long du corps, 1 : levé ; onde : balancement.
// L'avant-bras passe devant le buste, puis la main se retourne : on voit le dos, puis la paume.
const mel = (a, b, t) => a + (b - a) * t;
function bras(e, X, Y, k, onde) {
  if (k <= 0) return;
  const P = (a, b) => [X + (a - 910) * e, Y + (b - 410) * e], epaule = P(634, 814), coude = P(mel(548, 428, k) + onde * 6, mel(1230, 1015, k));
  const angle = mel(Math.PI, .13, k) + onde * .17, l = mel(420, 365, k) * (1 - .4 * Math.sin(Math.PI * k)) * e, d = [Math.sin(angle), -Math.cos(angle)], p = [coude[0] + d[0] * l, coude[1] + d[1] * l];
  const tour = Math.cos(Math.PI * doux((k - .55) / .35));
  tracerBras(ctx, e, epaule, coude, p, d, 'rgb(31 30 37)', tour < 0 ? POSES.ouverte : POSES.dos, angle + onde * .16, tour < 0 ? 1 : -1, Math.max(.22, Math.abs(tour)));
}
function tracerBras(x, e, epaule, coude, p, d, manche, pose, angle, miroir, large) {
  const pt = (h, w) => [p[0] - d[0] * h * e - d[1] * w * e, p[1] - d[1] * h * e + d[0] * w * e], boule = (q, r, c) => { x.fillStyle = c; x.beginPath(); x.arc(...q, r * e, 0, 7); x.fill(); };
  const tronc = (A, ra, B, rb, c) => { const v = [B[0] - A[0], B[1] - A[1]], z = Math.hypot(...v) || 1, n = [-v[1] / z * e, v[0] / z * e]; x.fillStyle = c; x.beginPath(); [[A, ra], [B, rb], [B, -rb], [A, -ra]].forEach(([q, r], i) => x[i ? 'lineTo' : 'moveTo'](q[0] + n[0] * r, q[1] + n[1] * r)); x.closePath(); x.fill(); };
  x.setTransform(1, 0, 0, 1, 0, 0);
  const tissu = 'rgb(31 30 37)', bord = '#0d0c11', haut = x.createLinearGradient(...epaule, ...coude), fin = pt(46, 0), debut = [0, 1].map(i => mel(epaule[i], coude[i], .38));
  haut.addColorStop(0, tissu); haut.addColorStop(.35, manche); haut.addColorStop(1, manche);
  tronc(debut, 72.5, coude, 73, bord); boule(coude, 73, bord); boule(epaule, 75, tissu); tronc(epaule, 75, coude, 69, haut); boule(coude, 69, manche); // haut du bras, fondu dans l'épaule
  tronc(pt(70, 0), 36, p, 34, '#cc8f73'); tronc(coude, 73, fin, 58, bord); boule(coude, 69, manche); tronc(coude, 69, fin, 54, manche); // avant-bras
  tronc(pt(82, 0), 59, fin, 58, '#34323d'); x.strokeStyle = '#4b4956'; x.lineWidth = 2.5 * e; for (const h of [82, 46]) { x.beginPath(); x.moveTo(...pt(h, -57)); x.lineTo(...pt(h, 57)); x.stroke(); }
  dessinerMain(x, pose, { x: p[0], y: p[1], s: 150 * e, angle, miroir, large });
}
// Entrée : il se penche, va chercher le panneau (nom, texte, boutons) hors de l'écran et le tire à sa place
const panneau = document.querySelector('.hero-text'), scene = document.querySelector('.hero-salut'), racine = document.documentElement;
const devant = scene.appendChild(document.createElement('canvas')), dctx = devant.getContext('2d'), corps = document.createElement('canvas'), cctx = corps.getContext('2d');
devant.className = 'bras-panneau'; devant.setAttribute('aria-hidden', 'true');
const nom = panneau.querySelector('h1 span'), mot = nom.textContent; // le R final reste de travers, puis il le redresse du doigt
const FIN = 4550; let entree = FIN, mesure = null;
const ressort = v => v <= 0 ? 0 : v >= 1 ? 1 : 1 - Math.exp(-5.2 * v) * Math.cos(5.4 * v) * (1 - v * v * v);
function lancer() {
  panneau.style.transform = ''; nom.innerHTML = `${mot.slice(0, -1)}<b class="lettre">${mot.at(-1)}</b>`; const s = scene.getBoundingClientRect(), p = panneau.getBoundingClientRect(), b = toile.getBoundingClientRect(), dpr = Math.min(devicePixelRatio, 2);
  mesure = { dpr, bord: p.right - s.left + 2, haut: p.top - s.top, x: b.left - s.left, y: b.top - s.top, gauche: p.left - s.left };
  const l = nom.lastChild.getBoundingClientRect(); mesure.lettre = nom.lastChild; mesure.r = { x: l.left - s.left, y: l.top - s.top, l: l.width, h: l.height };
  devant.width = Math.round(s.width * dpr); devant.height = Math.round(s.height * dpr); entree = 0; salut = DUREE; vue.x = vue.y = 0; scene.classList.add('tire'); placer(); delete racine.dataset.panneau;
}
function finir() { if (entree >= FIN && !scene.classList.contains('tire')) return; entree = FIN; panneau.style.transform = ''; nom.textContent = mot; scene.classList.remove('tire'); dctx.clearRect(0, 0, devant.width, devant.height); salut = DUREE * .2; }
const PENCHE_R = .33, pencheR = () => PENCHE_R * doux((entree - 1130) / 380) * (entree < 3560 ? 1 : 1 - ressort((entree - 3560) / 620));
/** Point du bord droit du R, à la hauteur h (0 en haut, 1 en bas), une fois la lettre penchée */
function bordR(h) { const { x, y, l, h: H } = mesure.r, a = pencheR(), u = l * .38, v = (h - .95) * H; return [x + l * .55 + u * Math.cos(a) - v * Math.sin(a), y + H * .95 + u * Math.sin(a) + v * Math.cos(a)]; }
const tirage = () => ressort(Math.max(0, (entree - 1120) / 1400) ** 1.45);
function placer() { const t = tirage(), m = mesure, dx = -(m.bord + 8) * (1 - t), v = doux((entree - 1120) / 250) * Math.exp(-Math.max(0, entree - 1600) / 330) * Math.cos((entree - 1120) / 190);
  panneau.style.transformOrigin = `${m.bord - m.gauche}px 50%`; panneau.style.transform = `translateX(${dx}px) rotate(${(v * 4).toFixed(3)}deg)`; m.lettre.style.transform = `rotate(${pencheR().toFixed(4)}rad)`; return dx; }
function dessinerEntree(W, H, e, X, Y) {
  const t = entree, m = mesure, r = m.dpr, va = doux((t - 250) / 720), tire = doux((t - 1150) / 1000), lache = doux((t - 2420) / 380), voit = doux((t - 2780) / 200), pousse = doux((t - 3060) / 420), leve = doux((t - 3930) / 580), penche = -.74 * (va - tire * 1.05 + doux((t - 1950) / 450) * .05) - .09 * pousse * (1 - leve);
  // Corps penché : dessiné plus haut que le cadre puis tourné autour du bas du buste
  corps.width = W; corps.height = Math.round(H * 1.4);
  dessinerAvatar(cctx, W, corps.height, { x: X, y: Y, echelle: e, sansBras: true, sourire: .4 + .6 * tire - .8 * voit * (1 - doux((t - 3600) / 300)), sourcils: .5 * va * (1 - tire) + .9 * voit * (1 - pousse) + .5 * leve, cligne: [vue.c, vue.c], regard: [-va * (1 - doux((t - 1900) / 400)) - voit * (1 - leve), -.25 * voit * (1 - leve)], tourne: [0, -.36 * va * (1 - doux((t - 1800) / 500)) - .36 * voit * (1 - leve), -penche * .4 - .05 * leve] });
  // Petit écran : le texte est loin, il avance vers lui pour que le bras garde une longueur presque normale
  const ep = m.x * r + X - 276 * e, rx = (m.r.x + m.r.l) * r, g1 = Math.min(380 * e, Math.max(0, ep - 430 * e - (rx - (m.bord + 8) * r) - 1080 * e)), g2 = Math.max(0, ep - rx - 830 * e), gx = -(g1 * va * (1 - tire) + g2 * tire * (1 - leve));
  const px = X + 10 * e, py = 1400 * e, co = Math.cos(penche), si = Math.sin(penche); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.clearRect(0, 0, W, H);
  ctx.translate(px + gx, py); ctx.rotate(penche); ctx.translate(-px, -py); ctx.drawImage(corps, 0, 0); ctx.setTransform(1, 0, 0, 1, 0, 0);
  // Bras : dans le repère de l'écran entier, pour sortir du cadre
  const dx = placer(), P = (a, b) => [m.x * r + X + (a - 910) * e, m.y * r + Y + (b - 410) * e], tourne = ([a, b]) => { const u = a - m.x * r - px, v = b - m.y * r - py; return [m.x * r + px + gx + u * co - v * si, m.y * r + py + u * si + v * co]; };
  const epaule = tourne(P(634, 814)), repos = [P(548, 1230), P(548, 1650)], salue = [P(428, 1015), P(428 + Math.sin(.13) * 365, 1015 - Math.cos(.13) * 365)], prend = bordR(.5), prise = [(prend[0] + dx) * r + 52 * e, prend[1] * r + 20 * e];
  const lerp = (a, b, k) => [mel(a[0], b[0], k), mel(a[1], b[1], k)], repli = lerp(prise, salue[1], .62), bout = bordR(.3), AD = -1.2, s = 150 * e, sd = Math.sin(AD), cd = Math.cos(AD);
  const doigt = [bout[0] * r + 8 * e - (.35 * cd + 1.87 * sd) * s, bout[1] * r - (.35 * sd - 1.87 * cd) * s]; // poignet, pour que le bout de l'index touche le R
  const main = lerp(lerp(lerp(lerp(repos[1], prise, va), repli, lache), doigt, pousse), salue[1], leve); main[1] -= Math.sin(Math.PI * va) * 60 * e;
  const D = Math.hypot(main[0] - epaule[0], main[1] - epaule[1]), pli = Math.max(24 * e, Math.sqrt(Math.max(0, (415 * e) ** 2 - (D / 2) ** 2)) * .75), milieu = lerp(epaule, main, .5); milieu[1] += pli;
  const coude = lerp(lerp(repos[0], milieu, doux(va * 1.6)), salue[0], leve), l = Math.hypot(main[0] - coude[0], main[1] - coude[1]) || 1, d = [(main[0] - coude[0]) / l, (main[1] - coude[1]) / l];
  dctx.setTransform(1, 0, 0, 1, 0, 0); dctx.clearRect(0, 0, devant.width, devant.height);
  // Le corps qui dépasse du cadre à gauche
  dctx.save(); dctx.beginPath(); dctx.rect(0, 0, Math.round(m.x * r) + 1, m.y * r + H); dctx.clip(); dctx.translate(m.x * r + px + gx, m.y * r + py); dctx.rotate(penche); dctx.translate(-px, -py); dctx.drawImage(corps, 0, 0); dctx.restore();
  dctx.save(); dctx.beginPath(); dctx.rect(0, 0, devant.width, m.y * r + H); dctx.clip(); // le bras est coupé au même niveau que le buste
  tracerBras(dctx, e, epaule, coude, main, d, 'rgb(31 30 37)', t > 1000 && t < 2480 ? POSES.poing : t > 3130 && t < 4060 ? POSES.index : POSES.ouverte, mel(Math.atan2(d[0], -d[1]), AD, pousse * (1 - leve)), 1, 1); dctx.restore();
}
function dessiner() {
  const W = toile.width, H = toile.height; if (!W) return; const e = W * bloc.clientWidth / toile.clientWidth / 1120, X = 675 * e, Y = (grand.matches ? 226 : 245) * e;
  if (entree < FIN && mesure) { bulle.classList.remove('visible'); return dessinerEntree(W, H, e, X, Y); }
  const t = calme.matches ? .5 : salut / DUREE, k = doux(t / .2) * (1 - doux((t - .82) / .18)), onde = k * Math.sin((t - .2) * DUREE / 1000 * 2 * Math.PI * 1.35) * doux((t - .17) / .08), r = calme.matches ? 0 : onde;
  bulle.classList.toggle('visible', k > .75);
  dessinerAvatar(ctx, W, H, { x: X, y: Y, echelle: e, sansBras: k > 0, sourire: Math.max(vue.s, k), sourcils: k * .5, cligne: [vue.c, vue.c], regard: [vue.x, vue.y], tourne: [vue.y * .28, vue.x * .38, vue.x * .04 - k * .05] });
  bras(e, X, Y, k, r);
}
const boucle = t => { image = requestAnimationFrame(boucle); const dt = Math.min(50, t - avant); avant = t;
  if (entree < FIN) { entree += dt; if (entree >= FIN) finir(); }
  else if (salut < DUREE) { salut = Math.min(DUREE, salut + dt); if (t - dernier > 2500) cible.x = cible.y = 0; } else if (t - dernier > 2500) { cible.x = Math.sin(t / 2600) * .35; cible.y = Math.sin(t / 3700) * .15; }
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

// Une seule fois par visite, sur ordinateur ; un clic, une touche ou la molette met tout de suite le panneau en place
for (const type of ['pointerdown', 'keydown', 'wheel']) addEventListener(type, finir, { capture: true, passive: true });
addEventListener('resize', finir);
if (racine.dataset.panneau) document.fonts.ready.then(() => { if (racine.dataset.panneau) { sessionStorage.setItem('entree', 'vue'); lancer(); } });
