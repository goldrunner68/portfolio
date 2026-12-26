// Mains du personnage : quelques poses dessinées avec soin, dans le style du visage (aplats, côté gauche à l'ombre, pas de contour).
// Repère : main droite de la personne, paume vers la caméra ; poignet en 0,0 ; doigts vers -y ; pouce vers +x ; 1 = longueur de la paume.
const K = { peau: '#cc8f73', lum: '#d8a085', ombre: '#b57659', pli: '#9d5f48', ongle: '#e3b39d', bout: '#efcfbf' };
const R = [[.17, .135, .125, .1], [.108, .102, .094, .08], [.11, .104, .096, .082], [.105, .099, .091, .078], [.092, .086, .079, .068]];
const PAUME = [[-.17, .2], [-.235, .1], [-.35, -.1], [-.47, -.42], [-.49, -.74], [-.39, -.93], [-.18, -1.03], [.06, -1.07], [.3, -1.02], [.42, -.88], [.42, -.62], [.42, -.34], [.31, -.08], [.24, .1], [.17, .2]];
const POUCE = { ouvert: [[.2, -.22], [.52, -.46], [.76, -.7], [.95, -.9]], pres: [[.2, -.22], [.47, -.5], [.58, -.78], [.6, -1.04]], croise: [[.2, -.24], [.42, -.4], [.3, -.6], [-.04, -.66]], leve: [[.22, -.34], [.5, -.62], [.84, -.7], [1.14, -.68]], cache: [[.2, -.22], [.42, -.42], [.44, -.62], [.34, -.78]] };
const D = [[.31, -.93], [.06, -.98], [-.18, -.94], [-.37, -.83]], L = [[.44, .27, .23], [.49, .3, .24], [.45, .28, .23], [.34, .21, .2]];
/** doigt tendu : a = écart, c = courbure par articulation (radians), l = longueur vue */
const tendu = (i, a, c = 0, l = 1) => { let [x, y] = D[i], g = a; const P = [[x, y]]; for (const k of L[i]) { x += Math.sin(g) * k * l; y -= Math.cos(g) * k * l; P.push([x, y]); g += c; } return P; };
/** doigt replié sur la paume : on voit la phalange du milieu, le bout rentre */
const replie = (i, bas = 0) => { const [x, y] = D[i], t = y - .02; return [[x, t], [x, t + .14], [x * .98, t + .28], [x * .95, t + .4 + bas]]; };
const V = [.13, .02, -.1, -.26];
export const POSES = {
  ouverte: { pouce: POUCE.ouvert, doigts: V.map((a, i) => tendu(i, a, -.015 * Math.sign(a))) },
  souple: { pouce: POUCE.pres, doigts: [.03, -.02, -.07, -.16].map((a, i) => tendu(i, a, -.1 - i * .03, .9 - i * .02)) },
  dos: { dos: 1, pouce: POUCE.ouvert, doigts: V.map((a, i) => tendu(i, a, 0)) },
  menton: { dos: 1, pouce: [[.2, -.25], [.5, -.58], [.6, -.92], [.62, -1.24]], doigts: [-.2, -.26, -.33, -.42].map((a, i) => tendu(i, a, -.13, .86 - i * .03)) },
  // Menton posé sur le poing souple, relevé sur la photo de Kamel (pixels de la photo, poignet en 320,930, paume de 210)
  appui: { appui: 1 },
  poing: { pouce: POUCE.croise, devant: 1, plies: [1, 1, 1, 1], doigts: [0, 1, 2, 3].map(i => replie(i)) },
  poingDos: { dos: 1, pouce: POUCE.cache, derriere: 1, plies: [1, 1, 1, 1], doigts: [0, 1, 2, 3].map(i => replie(i)) },
  index: { pouce: POUCE.croise, devant: 1, plies: [0, 1, 1, 1], doigts: [tendu(0, .04), ...[1, 2, 3].map(i => replie(i))] },
  deux: { pouce: [[.2, -.24], [.4, -.4], [.2, -.58], [-.14, -.64]], devant: 1, plies: [0, 0, 1, 1], doigts: [tendu(0, .17), tendu(1, -.09), replie(2), replie(3)] },
  trois: { pouce: [[.2, -.24], [.34, -.38], [.08, -.52], [-.24, -.58]], devant: 1, plies: [0, 0, 0, 1], doigts: [tendu(0, .16), tendu(1, 0), tendu(2, -.15), replie(3)] },
  indexDos: { dos: 1, pouce: POUCE.cache, derriere: 1, plies: [0, 1, 1, 1], doigts: [tendu(0, .04), ...[1, 2, 3].map(i => replie(i))] },
  deuxDos: { dos: 1, pouce: POUCE.cache, derriere: 1, plies: [0, 0, 1, 1], doigts: [tendu(0, .17), tendu(1, -.09), replie(2), replie(3)] },
  troisDos: { dos: 1, pouce: POUCE.cache, derriere: 1, plies: [0, 0, 0, 1], doigts: [tendu(0, .16), tendu(1, 0), tendu(2, -.15), replie(3)] },
  pouce: { pouce: POUCE.leve, plies: [1, 1, 1, 1], doigts: [0, 1, 2, 3].map(i => replie(i)) },
};
const vers = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
/** Courbe qui passe par tous les points. */
const lisse = (P, ferme, n = 6) => { const q = [], N = P.length, at = i => ferme ? P[(i + N) % N] : P[Math.min(N - 1, Math.max(0, i))]; for (let i = 0; i < (ferme ? N : N - 1); i++) for (let k = 0; k < n; k++) { const t = k / n, [a, b, c, d] = [at(i - 1), at(i), at(i + 1), at(i + 2)]; q.push([0, 1].map(j => .5 * (2 * b[j] + (c[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * t * t + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * t ** 3))); } if (!ferme) q.push(P[N - 1]); return q; };
const chemin = (P, dx = 0, dy = 0) => { const c = new Path2D(); P.forEach(([x, y], i) => c[i ? 'lineTo' : 'moveTo'](x + dx, y + dy)); c.closePath(); return c; };
/** Contour d'un doigt : axe courbe, épaisseur qui diminue, bout arrondi. */
const contour = (P, r, rond) => { const axe = lisse(P, false, 7), N = axe.length - 1, g = [], d = []; let dir;
  axe.forEach((p, i) => { const a = axe[Math.max(0, i - 1)], b = axe[Math.min(N, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; dir = [(b[0] - a[0]) / l, (b[1] - a[1]) / l]; const t = i / N * 3, k = Math.min(2, t | 0), e = r[k] + (r[k + 1] - r[k]) * (t - k); g.push([p[0] - dir[1] * e, p[1] + dir[0] * e]); d.push([p[0] + dir[1] * e, p[1] - dir[0] * e]); });
  const e = r[3], p = axe[N], tour = []; for (let k = 1; k < 9; k++) { const w = Math.PI * k / 9; tour.push([p[0] + (-dir[1] * Math.cos(w) + dir[0] * Math.sin(w) * 1.05) * e, p[1] + (dir[0] * Math.cos(w) + dir[1] * Math.sin(w) * 1.05) * e]); }
  const debut = []; if (rond) { const a = axe[0], b = axe[1], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, u = [(b[0] - a[0]) / l, (b[1] - a[1]) / l]; for (let k = 1; k < 9; k++) { const w = Math.PI * k / 9; debut.push([a[0] + (u[1] * Math.cos(w) - u[0] * Math.sin(w) * .9) * r[0], a[1] + (-u[0] * Math.cos(w) - u[1] * Math.sin(w) * .9) * r[0]]); } }
  return [...g, ...tour, ...d.reverse(), ...debut]; };

/** place : { x, y, s, angle, miroir } — miroir : -1 pour retourner la main. */
/** Contour d'un doigt replié : P, points de l'axe ; e, rayons ; u, échelle. */
const boudin = (P, e, u) => { const axe = lisse(P, false, 6), N = axe.length - 1, r = i => { const t = i / N * (e.length - 1), k = Math.min(e.length - 2, t | 0); return (e[k] + (e[k + 1] - e[k]) * (t - k)) * u; }; const g = [], d = []; let v; axe.forEach((p, i) => { const a = axe[Math.max(0, i - 1)], b = axe[Math.min(N, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; v = [(b[0] - a[0]) / l, (b[1] - a[1]) / l]; g.push([p[0] - v[1] * r(i), p[1] + v[0] * r(i)]); d.push([p[0] + v[1] * r(i), p[1] - v[0] * r(i)]); });
    const p = axe[N], bout = []; for (let k = 1; k < 8; k++) { const w = Math.PI * k / 8; bout.push([p[0] + (-v[1] * Math.cos(w) + v[0] * Math.sin(w)) * r(N), p[1] + (v[0] * Math.cos(w) + v[1] * Math.sin(w)) * r(N)]); } return [...g, ...bout, ...d.reverse()]; };
/** Menton posé sur le poing : quatre doigts repliés, empilés en biais, l'index juste sous le menton. */
const photo = P => P.map(([a, b]) => [(a - 320) / 210, (b - 930) / 210]);
const EMPILES = [
  [photo([[262, 706], [280, 655], [322, 626], [372, 642], [386, 668]]), [13, 27, 27, 25, 17]],
  [photo([[250, 742], [296, 692], [350, 658], [398, 684], [404, 716]]), [17, 29, 28, 25, 17]],
  [photo([[258, 780], [308, 734], [366, 700], [412, 728], [414, 762]]), [17, 29, 28, 25, 17]],
  [photo([[290, 822], [334, 778], [386, 746], [424, 776], [420, 812]]), [17, 28, 26, 23, 16]]];
const DOS = photo([[262, 676], [240, 712], [231, 760], [236, 806], [252, 860], [263, 905], [268, 950], [280, 968], [366, 968], [378, 950], [383, 905], [398, 862], [404, 822], [350, 800], [300, 750]]);
function dessinerAppui(x, TT, s) {
  const u = s / 210, peau = (F, dx, dy) => { x.save(); x.clip(chemin(F)); x.fillStyle = K.ombre; x.fill(chemin(F)); x.fillStyle = K.peau; x.fill(chemin(F, dx, dy)); x.restore(); };
  const trait = (P, l, col, al = 1) => { x.save(); x.globalAlpha *= al; x.strokeStyle = col; x.lineWidth = l; x.lineCap = 'round'; x.beginPath(); lisse(TT(photo(P)), false).forEach((p, i) => x[i ? 'lineTo' : 'moveTo'](...p)); x.stroke(); x.restore(); };
  const tache = (P, al = 1) => { x.save(); x.globalAlpha *= al; x.fillStyle = K.lum; x.fill(chemin(lisse(TT(photo(P)), true))); x.restore(); };
  const dos = lisse(TT(DOS), true), creux = lisse(TT(photo([[360, 690], [410, 700], [428, 760], [418, 830], [370, 830], [340, 770]])), true);
  const formes = EMPILES.map(([P, e]) => boudin(TT(P), e, u));
  x.save(); x.globalAlpha *= .7; x.fillStyle = K.pli; x.fill(chemin(formes[0], 0, -7 * u)); x.restore(); // ombre de contact sous le menton
  x.fillStyle = K.pli; x.fill(chemin(creux)); peau(dos, 9 * u, 0); // creux sombre entre les doigts repliés et la paume
  formes.forEach((F, i) => {
    if (i) { x.save(); const c = new Path2D(); for (const G of formes.slice(0, i)) c.addPath(chemin(G)); x.clip(c); x.fillStyle = K.ombre; x.fill(chemin(F, 1 * u, -8 * u)); x.restore(); } // ombre sur le doigt du dessus
    x.fillStyle = K.peau; x.fill(chemin(F));
    x.save(); x.clip(chemin(F)); x.fillStyle = K.ombre; const b = new Path2D(); b.addPath(chemin(F)); b.addPath(chemin(F, -5 * u, -7 * u)); x.fill(b, 'evenodd'); x.fillStyle = K.peau; x.fill(chemin(F, -5 * u, -7 * u)); x.restore(); // dessous à l'ombre
  });
  // Les doigts se fondent dans le dos de la main, à gauche
  x.save(); x.clip(chemin(dos)); x.fillStyle = K.peau; x.fill(chemin(lisse(TT(photo([[262, 700], [244, 722], [241, 765], [246, 806], [262, 850], [330, 850], [322, 806], [286, 778], [278, 745], [280, 708]])), true))); x.restore();
  trait([[272, 716], [286, 697], [303, 681]], 2.6 * u, K.pli, .85); trait([[276, 756], [294, 738], [314, 722]], 2.6 * u, K.pli, .85); trait([[300, 796], [318, 779], [338, 764]], 2.6 * u, K.pli, .85);
  // Jointures : reflet sur l'arrondi, petits plis
  tache([[298, 632], [322, 612], [350, 612], [342, 624], [318, 634]]); tache([[330, 666], [350, 644], [378, 648], [370, 660], [350, 672]]); tache([[344, 708], [366, 686], [394, 691], [386, 703], [364, 714]]); tache([[366, 752], [386, 733], [408, 738], [402, 749], [384, 758]]);
  for (const [a, b] of [[352, 618], [380, 652], [396, 694], [411, 742]]) { trait([[a - 4, b - 6], [a + 5, b + 3], [a + 5, b + 14]], 1.9 * u, K.ombre); trait([[a + 5, b - 2], [a + 13, b + 6], [a + 14, b + 16]], 1.7 * u, K.ombre, .8); }
  tache([[262, 800], [258, 830], [272, 868], [282, 868], [274, 832]], .8); tache([[298, 818], [298, 846], [310, 878], [318, 876], [312, 846]], .6);
}

export function dessinerMain(x, pose, { x: X, y: Y, s, angle = 0, miroir = 1, large = 1 }) {
  const c = Math.cos(angle), n = Math.sin(angle), T = ([a, b]) => { a *= miroir * large * s; b *= s; return [X + a * c - b * n, Y + a * n + b * c]; }, TT = P => P.map(T), pl = pose.plies ?? [0, 0, 0, 0];
  if (pose.appui) return dessinerAppui(x, TT, s);
  const haut = pl.filter(Boolean).length > 2 ? .1 : 0, paume = lisse(TT(PAUME.map(([a, b]) => [a, b < -.85 ? b + haut * (pl[0] || a < .2 ? 1 : 0) : b])), true), poids = s * .016, om = [s * .055, s * .012]; // lumière à droite : la peau est décalée, l'ombre reste à gauche
  const trait = (P, l = poids, col = K.pli, al = 1) => { x.save(); x.globalAlpha *= al; x.strokeStyle = col; x.lineWidth = l; x.lineCap = x.lineJoin = 'round'; x.beginPath(); lisse(P, false).forEach((p, i) => x[i ? 'lineTo' : 'moveTo'](...p)); x.stroke(); x.restore(); };
  const forme = (P, k = 1) => { x.save(); x.clip(chemin(P)); x.fillStyle = K.ombre; x.fill(chemin(P)); x.fillStyle = K.peau; x.fill(chemin(P, om[0] * k, om[1] * k)); x.restore(); };
  const tache = (P, col, al = 1) => { x.save(); x.globalAlpha *= al; x.fillStyle = col; x.fill(chemin(lisse(TT(P), true))); x.restore(); };
  const doigt = (i, P) => { const r = R[i].map((v, k) => v * (i && pl[i - 1] ? [1.12, 1.16, 1.12, 1][k] : 1) * s), Q = TT(P), F = contour(Q, r, i && pl[i - 1]); return { i, P, Q, r, F }; };
  const ongle = ({ Q, r, i }) => { const b = Q[3], a = Q[2], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, u = [(b[0] - a[0]) / l, (b[1] - a[1]) / l], v = [-u[1], u[0]], e = r[3] * (i ? .66 : .68), q = (h, w) => [b[0] + u[0] * h * r[3] + v[0] * w * e, b[1] + u[1] * h * r[3] + v[1] * w * e];
    x.fillStyle = K.ombre; x.fill(chemin(lisse([q(-.95, 0), q(-.75, .85), q(.1, 1.08), q(.62, .8), q(.78, 0), q(.62, -.8), q(.1, -1.08), q(-.75, -.85)], true)));
    x.fillStyle = K.ongle; x.fill(chemin(lisse([q(-.82, 0), q(-.66, .72), q(.1, .92), q(.55, .7), q(.68, 0), q(.55, -.7), q(.1, -.92), q(-.66, -.72)], true)));
    x.fillStyle = K.bout; x.fill(chemin(lisse([q(.38, .8), q(.56, .66), q(.68, 0), q(.56, -.66), q(.38, -.8), q(.5, 0)], true))); };
  const pli = ({ Q, r }, k, w = .5) => { const a = Q[k - 1], b = Q[k + 1] ?? Q[k], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, u = [(b[0] - a[0]) / l, (b[1] - a[1]) / l], v = [-u[1], u[0]], p = Q[k], q = (h, z) => [p[0] + u[0] * h * r[k] + v[0] * z * r[k], p[1] + u[1] * h * r[k] + v[1] * z * r[k]]; return [q(0, -w), q(.14, 0), q(0, w)]; };
  const portee = d => { x.save(); const dehors = new Path2D(); dehors.addPath(chemin(paume)); for (const o of posees) dehors.addPath(chemin(o.F)); x.clip(dehors); x.fillStyle = K.ombre; x.fill(chemin(d.F, -s * .035, s * .03)); x.restore(); }; // ombre portée sur la main
  const F = pose.doigts.map((P, i) => doigt(i + 1, P)), pouce = doigt(0, pose.pouce), posees = [];
  const poser = d => { portee(d); forme(d.F, d.r[1] / s / .11); posees.push(d); };
  const bandeauOmbre = () => { x.save(); x.clip(chemin(paume)); x.fillStyle = K.ombre; x.fill(chemin(paume)); x.fillStyle = K.peau; x.fill(chemin(paume, om[0] * 1.3, 0)); x.restore(); };

  if (pose.dos) {
    if (pose.derriere) { forme(pouce.F); }
    for (const d of [...F].reverse()) if (pl[d.i - 1]) forme(contour([.27, .18, .09, .05].map(h => T([d.P[0][0] * 1.02, d.P[0][1] + h])), d.r.map(() => s * .122)));
    if (!pose.derriere) poser(pouce);
    for (const d of [...F].reverse()) if (!pl[d.i - 1]) poser(d);
    bandeauOmbre();
    // Le dos de la main se fond dans les doigts et le pouce
    for (const d of [...F, ...(pose.derriere ? [] : [pouce])]) if (!pl[d.i - 1] || !d.i) { x.save(); const b = d.Q[0], a = d.Q[1], l = Math.hypot(a[0] - b[0], a[1] - b[1]), u = [(a[0] - b[0]) / l, (a[1] - b[1]) / l]; x.fillStyle = K.peau; x.fill(chemin(contour([vers(b, a, -.25), vers(b, a, -.05), vers(b, a, .12), vers(b, a, .24)], [.86, .95, .95, .7].map(v => v * d.r[0])), om[0] * .3)); x.restore(); }
    for (const d of F) { const [a, b] = d.P[0]; if (pl[d.i - 1]) { trait(TT([[a - .07, b + .13], [a - .01, b + .085], [a + .07, b + .12]]), poids * .9, K.pli, .75); tache([[a - .045, b + .02], [a, b - .02], [a + .055, b + .02], [a, b + .045]], K.lum); tache([[a * .97 - .012, b + .2], [a * .92, b + .34], [a * .84, b + .46], [a * .92 + .03, b + .34], [a * .97 + .014, b + .2]], K.lum, .6); } else { trait(TT([[a - .05, b + .0], [a, b - .035], [a + .05, b]]), poids * .8, K.ombre); tache([[a * .97 - .012, b + .1], [a * .9 - .02, b + .32], [a * .8, b + .5], [a * .9 + .02, b + .32], [a * .97 + .014, b + .1]], K.lum, .75); } }
    for (const d of F) if (!pl[d.i - 1]) { trait(pli(d, 1), poids * .8); trait(pli(d, 1, .3).map(p => [p[0] + (d.Q[2][0] - d.Q[1][0]) * .08, p[1] + (d.Q[2][1] - d.Q[1][1]) * .08]), poids * .7, K.ombre); trait(pli(d, 2, .42), poids * .7); ongle(d); }
    if (!pose.derriere) { trait(pli(pouce, 2, .45), poids * .8); ongle(pouce); }
  } else {
    for (const d of [...F].reverse()) if (!pl[d.i - 1]) poser(d);
    if (!pose.devant) poser(pouce);
    bandeauOmbre();
    for (const d of [...F, ...(pose.devant ? [] : [pouce])]) if (!pl[d.i - 1] || !d.i) { const b = d.Q[0], a = d.Q[1]; x.fillStyle = K.peau; x.fill(chemin(contour([vers(b, a, -.25), vers(b, a, -.05), vers(b, a, .1), vers(b, a, .2)], [.86, .95, .95, .7].map(v => v * d.r[0])), om[0] * .3)); }
    // Coussinets clairs et lignes de la main
    if (!pose.devant) tache([[.12, -.2], [.3, -.3], [.36, -.5], [.24, -.6], [.1, -.44]], K.lum); else tache([[.06, -.12], [.2, -.18], [.26, -.28], [.14, -.32], [.04, -.24]], K.lum, .7); if (!pl[2]) tache([[-.3, -.2], [-.18, -.26], [-.2, -.5], [-.34, -.6], [-.4, -.42]], K.lum, .8);
    if (!pose.devant && !pl[2]) trait(TT([[.4, -.72], [.18, -.62], [.05, -.42], [.03, -.14]]), poids * 1.05); if (!pl[1] && !pose.devant) trait(TT([[.38, -.74], [.1, -.68], [-.14, -.52], [-.26, -.36]]), poids * .9, K.pli, .8); if (!pl[3]) trait(TT([[-.44, -.68], [-.2, -.72], [.02, -.82], [.13, -.92]]), poids, K.pli, .9);
    for (const d of F) if (!pl[d.i - 1]) { trait(pli(d, 1, .62), poids * .75, K.ombre); trait(pli(d, 2, .55), poids * .75, K.ombre); const q = vers(d.Q[2], d.Q[3], .7); x.save(); x.globalAlpha = .9; x.fillStyle = K.lum; x.beginPath(); x.ellipse(q[0] + s * .012, q[1], d.r[3] * .5, d.r[3] * .85, Math.atan2(d.Q[3][1] - d.Q[2][1], d.Q[3][0] - d.Q[2][0]) + Math.PI / 2, 0, 7); x.fill(); x.restore(); }
    if (!pose.devant) trait(pli(pouce, 2, .55), poids * .75, K.ombre);
    for (const d of [...F].reverse()) if (pl[d.i - 1]) { poser(d); trait(pli(d, 1, .6), poids * .8); tache([[d.P[0][0] - .04, d.P[0][1] - .03], [d.P[0][0] + .02, d.P[0][1] - .07], [d.P[0][0] + .06, d.P[0][1] - .02], [d.P[0][0] + .02, d.P[0][1] + .06]], K.lum); }
    if (pose.devant) { poser(pouce); const b = pouce.Q[0], a = pouce.Q[1]; x.fillStyle = K.peau; x.fill(chemin(contour([vers(b, a, -.45), vers(b, a, -.2), vers(b, a, .15), vers(b, a, .45)], [.7, .92, .92, .6].map(v => v * pouce.r[0])), om[0] * .3)); trait(pli(pouce, 2, .5), poids * .8); ongle(pouce); }
  }
}

// --- Choix de la pose d'après les 21 points suivis, et animation d'une pose à l'autre
const borne = (v, a, b) => Math.min(b, Math.max(a, v)), d3 = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], ((a[2] || 0) - (b[2] || 0)) * .8);
// Doigts tendus (index à auriculaire) → pose vue côté paume, côté dos
const MODELES = [[[1, 1, 1, 1], 'ouverte', 'dos'], [[.7, .7, .7, .7], 'souple', 'menton'], [[0, 0, 0, 0], 'poing', 'poingDos'], [[1, 0, 0, 0], 'index', 'indexDos'], [[1, 1, 0, 0], 'deux', 'deuxDos'], [[1, 1, 1, 0], 'trois', 'troisDos']];
const TENIR = 220, CONFIRMER = 90, TOUR = 170; // ms : durée minimale d'une pose, geste confirmé, main qui se retourne
/** m : 21 points ; s : taille de la paume ; droite : main droite de la personne ; menton : { x, y } du personnage, ou null ; e : échelle ; bas : glissement d'entrée et de sortie.
 *  Rend { pose, place } pour dessinerMain. etat est gardé d'une image à l'autre. */
export function animerMain(etat, m, s, droite, menton, e, bas, t) {
  const dt = borne((t - (etat.t ?? t)) / 1000, 0, .1); etat.t = t; const vite = ms => 1 - Math.exp(-dt * 1000 / ms), moyen = i => i.reduce((a, k) => [a[0] + m[k][0] / i.length, a[1] + m[k][1] / i.length], [0, 0]);
  // Ce que fait la main
  const plie = [5, 9, 13, 17].map(k => borne((d3(m[k], m[k + 3]) / (d3(m[k], m[k + 1]) + d3(m[k + 1], m[k + 2]) + d3(m[k + 2], m[k + 3]) || 1) - .5) / .46, 0, 1)); etat.ext = etat.ext ? etat.ext.map((v, i) => v + (plie[i] - v) * vite(60)) : plie;
  const bout = moyen([5, 9, 13, 17]), axe = [bout[0] - m[0][0], bout[1] - m[0][1]], l = Math.hypot(...axe) || 1, v5 = [m[5][0] - m[0][0], m[5][1] - m[0][1]], v17 = [m[17][0] - m[0][0], m[17][1] - m[0][1]], croix = (v17[0] * v5[1] - v17[1] * v5[0]) / (s * s);
  if (etat.miroir === undefined || Math.abs(croix) > .16) etat.miroir = croix > 0 ? 1 : -1; const dos = (etat.miroir > 0) !== droite; // pouce à droite ou à gauche de la main
  const angle = Math.atan2(axe[0], -axe[1]); if (etat.angle === undefined) etat.angle = angle; else if (l > s * .4) etat.angle += Math.atan2(Math.sin(angle - etat.angle), Math.cos(angle - etat.angle)) * vite(45);
  // La pose la plus proche, avec une préférence pour celle qui est déjà là
  const ferme = etat.ext.reduce((a, b) => a + b) / 4, pouceHaut = (m[2][1] - m[4][1]) / s, sorti = d3(m[4], m[9]) / s; let nom, mieux = 1e9;
  for (const [f, paume, revers] of MODELES) { const n = dos ? revers : paume, c = f.reduce((a, v, i) => a + (v - etat.ext[i]) ** 2, 0) - (n === etat.nom ? .3 : 0); if (c < mieux) { mieux = c; nom = n; } }
  if (ferme < .4 && pouceHaut > (etat.nom === 'pouce' ? .22 : .34) && sorti > .65 && Math.abs(Math.sin(etat.angle)) > .35) nom = 'pouce';
  // Menton posé sur le poing : pose à part, calée sur le menton du personnage
  let pres = 1e9; if (menton) for (const k of [5, 6, 7, 9, 10, 11, 13, 14]) pres = Math.min(pres, Math.hypot(m[k][0] - menton.x, m[k][1] - menton.y)); const deja = etat.nom === 'appui';
  if (menton && ferme < (deja ? .72 : .55) && pres < (deja ? 125 : 80) * e && m[0][1] > menton.y + 40 * e && nom !== 'pouce') nom = 'appui';
  const cote = droite ? 1 : -1, sensDe = n => n === 'appui' ? cote : n === 'pouce' ? etat.miroir : POSES[n].dos ? -cote : cote; // sens du dessin, fixé avec la pose
  if (!etat.nom) { etat.nom = etat.face = nom; etat.depuis = t; etat.vise = sensDe(nom); }
  if (nom !== etat.nom) { if (etat.voulu !== nom) { etat.voulu = nom; etat.voulA = t; } if (t - etat.voulA > CONFIRMER && t - etat.depuis > TENIR) { etat.nom = nom; etat.depuis = t; etat.vise = sensDe(nom); } } else etat.voulu = null;
  // Paume, dos et menton : la main tourne sur elle-même, le dessin change au milieu ; les autres passages : les doigts glissent
  const genre = n => n === 'appui' ? 'a' : POSES[n].dos ? 'd' : 'p'; let sens = etat.sens ??= etat.vise;
  const autre = genre(etat.nom) !== genre(etat.face) || etat.vise !== etat.sens; if (autre && etat.tour === undefined) etat.tour = 0;
  if (etat.tour !== undefined) { etat.tour += dt * 1000 / TOUR; if (etat.tour >= .5 && !etat.tourne) { etat.face = etat.nom; etat.sens = etat.vise; etat.doigts = null; etat.tourne = true; } if (etat.tour >= 1) { etat.tour = undefined; etat.tourne = false; } } else etat.face = etat.nom;
  sens = etat.sens; const large = etat.tour === undefined ? 1 : Math.max(.45, Math.abs(Math.cos(Math.PI * etat.tour))), P = POSES[etat.face];
  let pose = P; if (!P.appui) {
    const but = [P.pouce, ...P.doigts], v = vite(65), pl = P.plies ?? [0, 0, 0, 0]; etat.doigts = etat.doigts ? etat.doigts.map((d, i) => d.map((q, k) => vers(q, but[i][k], v))) : but.map(d => d.map(q => [...q]));
    // Un doigt change d'aspect (tendu ou replié) quand il est à mi-chemin
    const loin = (i, n) => etat.doigts[i].reduce((a, q, k) => a + Math.hypot(q[0] - n[i][k][0], q[1] - n[i][k][1]), 0); etat.pl = (etat.pl ?? pl).map((a, i) => a === pl[i] || loin(i + 1, but) < .55 ? pl[i] : a);
    pose = { ...P, pouce: etat.doigts[0], doigts: etat.doigts.slice(1), plies: etat.pl };
  }
  // Place : centre de la paume suivi ; pour le menton, l'index juste dessous
  const w = etat.appui = borne((etat.appui ?? (etat.face === 'appui' ? 1 : 0)) + (etat.nom === 'appui' ? dt / .2 : -dt / .2), 0, 1), k = w * w * (3 - 2 * w), z = s + (150 * e - s) * k, a = etat.angle * (1 - k) + borne(etat.angle * .5, -.22, .22) * k, c = Math.cos(a), n = Math.sin(a);
  const depuis = (o, u, h) => [o[0] - (u * c - h * n) * z, o[1] - (u * n + h * c) * z], centre = vers(m[0], bout, .6), libre = depuis(centre, -.02 * sens, -.55); let q = libre;
  if (menton && k) { const cale = depuis([menton.x, menton.y - 66 * e + bas], 0, -1.575); q = vers(libre, cale, k); etat.cale = cale; }
  return { pose, place: { x: q[0], y: q[1], s: z, angle: a, miroir: sens, large } };
}

// --- Deux mains croisées, doigts entrelacés (relevé sur une photo de Kamel, en pixels de la photo ; repère : haut de l'index en 880,588)
const CROISES = [ // doigts de la main de gauche de l'image, par-dessus l'autre main
  [[[752, 690], [800, 640], [868, 612], [930, 640], [978, 696]], [16, 33, 31, 28, 21]],
  [[[790, 742], [832, 694], [888, 662], [946, 682], [990, 722]], [18, 33, 31, 28, 21]],
  [[[812, 794], [848, 752], [900, 730], [938, 738], [962, 756]], [18, 31, 29, 25, 19]]];
const GAUCHE = [[770, 655], [728, 690], [700, 745], [690, 800], [668, 846], [650, 882], [662, 914], [708, 944], [752, 922], [806, 882], [842, 838], [860, 790], [850, 720]];
const DROITE = [[884, 800], [915, 768], [960, 745], [996, 742], [1022, 780], [1048, 832], [1080, 882], [1068, 914], [1022, 944], [976, 920], [908, 886], [872, 850]];
export const POIGNETS = { gauche: [690, 922], droite: [1040, 922], haut: [880, 581], paume: 168 };
/** place : { x, y } du haut de l'index, u : pixels par pixel de la photo. */
export function dessinerCroisees(x, { x: X, y: Y, u }) {
  const T = P => P.map(([a, b]) => [X + (a - POIGNETS.haut[0]) * u, Y + (b - POIGNETS.haut[1]) * u]), forme = P => lisse(T(P), true);
  const remplir = (F, col, dx = 0, dy = 0) => { x.fillStyle = col; x.fill(chemin(F, dx * u, dy * u)); }, dans = (F, f) => { x.save(); x.clip(chemin(F)); f(); x.restore(); };
  const trait = (P, l = 3, col = K.pli, al = .85) => { x.save(); x.globalAlpha *= al; x.strokeStyle = col; x.lineWidth = l * u; x.lineCap = 'round'; x.beginPath(); lisse(T(P), false).forEach((p, i) => x[i ? 'lineTo' : 'moveTo'](...p)); x.stroke(); x.restore(); };
  const tache = (P, al = 1) => { x.save(); x.globalAlpha *= al; remplir(forme(P), K.lum); x.restore(); };
  const doigts = CROISES.map(([P, e]) => boudin(T(P), e, u)), g = forme(GAUCHE), d = forme(DROITE);
  x.save(); x.globalAlpha *= .7; remplir(doigts[0], K.pli, 0, -7); x.restore(); // ombre de contact sous le menton
  // Main de droite, dessous : dos éclairé, dessous à l'ombre
  remplir(d, K.ombre); dans(d, () => { remplir(d, K.peau, 7, -9); x.fillStyle = K.ombre; for (const F of doigts.slice(1)) x.fill(chemin(F, 4 * u, 15 * u)); });
  tache([[985, 790], [1006, 822], [1036, 866], [1026, 872], [992, 832]], .8); tache([[950, 812], [972, 846], [1000, 884], [990, 888], [960, 856]], .55);
  // Bouts des doigts de la main de droite, dans le creux
  const creux = forme([[850, 780], [905, 768], [930, 790], [905, 830], [892, 862], [866, 866], [838, 838]]); remplir(creux, K.pli);
  for (const [P, e] of [[[[918, 800], [892, 808], [868, 820]], [9, 18, 17]], [[[912, 836], [886, 845], [860, 853]], [9, 18, 16]]]) { const F = boudin(T(P), e, u); remplir(F, K.ombre); dans(F, () => remplir(F, K.peau, 2, -5)); }
  // Main de gauche : dos, puis doigts empilés
  remplir(g, K.ombre); dans(g, () => remplir(g, K.peau, 10, -3));
  doigts.forEach((F, i) => { if (i) { x.save(); const c = new Path2D(); for (const G of doigts.slice(0, i)) c.addPath(chemin(G)); x.clip(c); remplir(F, K.ombre, 1, -9); x.restore(); } remplir(F, K.ombre); dans(F, () => remplir(F, K.peau, -4, -8)); });
  dans(g, () => remplir(forme([[772, 672], [738, 702], [712, 752], [704, 806], [716, 862], [770, 872], [822, 838], [838, 806], [806, 790], [800, 742], [782, 706]]), K.peau));
  trait([[768, 702], [786, 678], [808, 660]]); trait([[806, 752], [826, 728], [850, 708]]); trait([[822, 806], [842, 780], [866, 764]]);
  // Reflets et plis des jointures, ongle du majeur
  tache([[838, 612], [866, 596], [898, 602], [888, 616], [860, 624]]); tache([[860, 664], [886, 646], [918, 654], [906, 668], [880, 676]]); tache([[876, 732], [900, 716], [926, 722], [916, 734], [894, 742]]);
  for (const [a, b] of [[912, 612], [932, 662]]) { trait([[a - 4, b - 7], [a + 6, b + 3], [a + 6, b + 15]], 2.2, K.ombre, 1); trait([[a + 6, b - 3], [a + 15, b + 6], [a + 16, b + 17]], 2, K.ombre, .8); }
  tache([[742, 742], [730, 792], [738, 836], [750, 838], [746, 794]], .8); tache([[784, 772], [776, 808], [782, 840], [794, 838], [792, 806]], .6);
}
