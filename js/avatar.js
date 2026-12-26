// Personnage de Kamel, dessiné à plat (repris du projet Pièce virtuelle, avec l'option sansBras pour le salut).
/** Dessine sur ctx, taille W × H. x, y : point entre les yeux ; echelle : 1 = taille des photos ; tourne : [hoche, lacet, penche] en radians ; profil : 1 vers la droite, -1 vers la gauche. */
/** Formes de bouche par famille de sons. w : demi-largeur, h : ouverture, rond : 0 en amande, 1 ronde, m : mâchoire (0 à 1), hl et bl : épaisseur des lèvres du haut et du bas,
 *  haut et bas : dents visibles, serre : dents fermées, langue, mord : dents du haut sur la lèvre du bas, avance : lèvres en avant (profil). Que des nombres : on passe de l'une à l'autre en les mélangeant. */
export const BOUCHES = {
  sil: { w: 42, h: 0, rond: 0, m: 0, hl: 1, bl: 1.05, haut: 0, bas: 0, serre: 0, langue: 0, mord: 0, avance: 0 },
  c: { w: 40, h: 11, rond: .45, m: .22, hl: .95, bl: .95, haut: .8, bas: 0, serre: 0, langue: .4, mord: 0, avance: 0 },
  e: { w: 46, h: 25, rond: .5, m: .6, hl: .9, bl: .85, haut: 1, bas: .2, serre: 0, langue: .7, mord: 0, avance: 0 },
  mbp: { w: 38, h: 0, rond: 0, m: 0, hl: .55, bl: .6, haut: 0, bas: 0, serre: 0, langue: 0, mord: 0, avance: 0 },
  a: { w: 40, h: 42, rond: .75, m: 1.05, hl: .95, bl: .95, haut: 1, bas: 0, serre: 0, langue: 1, mord: 0, avance: 0 },
  i: { w: 53, h: 16, rond: .35, m: .25, hl: .8, bl: .75, haut: 1, bas: .8, serre: 0, langue: .25, mord: 0, avance: 0 },
  o: { w: 18, h: 25, rond: 1, m: .5, hl: 1.25, bl: 1.2, haut: 0, bas: 0, serre: 0, langue: 0, mord: 0, avance: 1 },
  f: { w: 40, h: 9, rond: .45, m: .08, hl: .9, bl: .7, haut: 1, bas: 0, serre: 0, langue: 0, mord: 1, avance: 0 },
  s: { w: 37, h: 15, rond: .7, m: .12, hl: 1.05, bl: 1, haut: 1, bas: 1, serre: 1, langue: 0, mord: 0, avance: .45 },
};

export function dessinerAvatar(ctx, W, H, { x: X0 = W / 2, y: Y0 = H * .4, echelle = 1, parle = 0, sourire = 0, cligne = [0, 0], sourcils = 0, moue = 0, pince = 0, grimace = 0, son = null, regard = [0, 0], tourne = [0, 0, 0], tenue = 'chemise', profil = 0, ecrase = 1, sansBras = false } = {}) {
  const x = ctx, E = 171 * echelle; x.setTransform(1, 0, 0, 1, 0, 0); x.clearRect(0, 0, W, H); x.setTransform(E, 0, 0, -E, X0, Y0 + .1 * E); x.lineJoin = x.lineCap = 'round';
  // Relevé sur les photos de Kamel : p(a, b) en pixels de la photo de face.
  const U = 171, p = (a, b) => [(a - 910) / U, .1 - (b - 410) / U];
  const courbe = (pts, ferme = true) => { const q = pts.map(v => p(...v)), n = q.length, g = k => ferme ? q[(k + n) % n] : q[Math.min(n - 1, Math.max(0, k))]; x.moveTo(...q[0]);
    for (let k = 0; k < (ferme ? n : n - 1); k++) { const [a, b, d, e] = [g(k - 1), g(k), g(k + 1), g(k + 2)]; x.bezierCurveTo(b[0] + (d[0] - a[0]) / 6, b[1] + (d[1] - a[1]) / 6, d[0] - (e[0] - b[0]) / 6, d[1] - (e[1] - b[1]) / 6, ...d); } };
  const droit = pts => { pts.forEach((v, k) => x[k ? 'lineTo' : 'moveTo'](...p(...v))); x.closePath(); };
  const F = (col, d) => { x.fillStyle = col; x.beginPath(); d(); x.fill(); }, Z = (col, pts) => F(col, () => courbe(pts)), P = (col, pts) => F(col, () => droit(pts));
  const L = (col, l, pts, ferme = false) => { x.strokeStyle = col; x.lineWidth = l / U; x.beginPath(); courbe(pts, ferme); x.stroke(); };
  const dans = (pts, d) => { x.save(); x.beginPath(); courbe(pts); x.clip(); d(); x.restore(); }, rond = (col, a, b, r) => F(col, () => { const [u, v] = p(a, b); x.arc(u, v, r / U, 0, 7); });
  const hasard = k => { const v = Math.sin(k * 127.1) * 43758.5453; return v - Math.floor(v); };
  const K = { peau: '#cc8f73', lum: '#d8a085', ombre: '#b57659', pli: '#935540', cou: '#a96a50', haut: '#25232c', col: '#34313d', haut2: '#19181f', blanc: '#dfe1e6', blanc2: '#b9bdc8', chev: '#cfccc6', chev2: '#a9a49d', chev3: '#efede8', barbe: '#a79488', poil: '#d8d0c8', levre: '#b87462' };
  // Tenues : « derriere » passe sous le cou, « devant » par-dessus. Une nouvelle tenue = une entrée de plus.
  const TENUES = { chemise: {
    derriere() { if (profil) Z('#121116', [[768, 690], [782, 622], [826, 596], [1000, 596], [1036, 622], [1052, 690], [910, 730]]);
      const buste = [...(sansBras ? [[634, 1260], [640, 1000], [630, 900], [562, 806], [620, 722]] : [[480, 1260], [515, 960], [555, 815], [620, 722]]), [735, 672], [910, 650], [1085, 672], [1205, 722], [1272, 815], [1310, 960], [1340, 1260], [1350, 1900], [sansBras ? 626 : 470, 1900]];
      Z('#1f1e25', buste); dans(buste, () => { if (!sansBras) Z('#15141a', [[440, 1900], [450, 800], [570, 780], [642, 860], [640, 1010], [610, 1900]]); L('#121116', 5, [[1196, 850], [1180, 980], [1190, 1890]]); L('#121116', 4, [[700, 900], [728, 960], [736, 1040]]); }); },
    devant() { P('#1f1e25', [[822, 700], [908, 836], [1000, 700], [1040, 760], [960, 900], [860, 900], [790, 760]]);
      Z(K.cou, [[828, 690], [846, 745], [872, 795], [908, 838], [944, 795], [972, 745], [996, 690]]); Z(K.peau, [[990, 690], [972, 745], [946, 790], [934, 802], [950, 740]]); L(K.pli, 3, [[872, 768], [890, 778], [906, 776]]);
      L('#121116', 5, [[892, 850], [891, 1000], [891, 1890]]); L('#34323c', 2.5, [[925, 850], [926, 1000], [926, 1890]]);
      for (const y of [885, 985, 1085, 1185, 1285]) { rond('#4b4955', 909, y, 5.5); rond('#15141a', 909, y, 2); }
      for (const s of [-1, 1]) { const g = l => l.map(([a, b]) => [909 + s * a, b]); const col = [[86, 604], [96, 600], [108, 622], [132, 662], [146, 692], [104, 866], [54, 846], [2, 832], [50, 768], [72, 712], [84, 650]];
        P('#0d0c11', g(col.map(([a, b], n) => n > 3 && n < 8 ? [a + (n < 7 ? 5 : 0), b + 7] : [a, b]))); P('#2f2d38', g(col)); P('#24222b', g([[86, 604], [96, 600], [108, 622], [98, 690], [74, 762], [2, 832], [50, 768], [72, 712], [84, 650]])); L('#4b4956', 1.8, g([[139, 694], [119, 780], [100, 857]])); L('#4b4956', 1.8, g([[100, 857], [54, 838], [14, 828]])); } } },
    polaire: {
    derriere() { Z(K.haut2, [[752, 640], [770, 575], [815, 548], [1010, 548], [1052, 580], [1075, 650], [910, 720]]);
      const buste = [[470, 1260], [505, 950], [545, 800], [610, 700], [730, 650], [910, 640], [1090, 650], [1215, 700], [1285, 800], [1320, 950], [1350, 1260], [1360, 1900], [460, 1900]];
      Z(K.haut, buste); dans(buste, () => { Z(K.haut2, [[440, 1900], [450, 800], [560, 760], [640, 840], [640, 1000], [600, 1900]]); L(K.haut2, 6, [[1205, 830], [1185, 960], [1195, 1890]]); });
      P(K.blanc, [[826, 730], [1000, 725], [990, 800], [889, 996], [846, 850]]); P(K.blanc2, [[834, 780], [905, 822], [889, 996], [846, 850]]); },
    devant() { L(K.blanc, 9, [[838, 785], [868, 812], [903, 828], [942, 806], [998, 742]]);
      P(K.col, [[822, 590], [812, 660], [815, 720], [848, 850], [782, 772], [718, 655], [765, 600]]); P(K.col, [[1010, 590], [1026, 650], [1018, 700], [988, 792], [1025, 788], [1140, 742], [1105, 640], [1060, 590]]);
      L('#6a6675', 2.4, [[815, 700], [800, 740], [780, 768]]); L('#6a6675', 2.4, [[1017, 705], [1018, 745], [1026, 784]]); L('#0f0e13', 8, [[822, 745], [846, 850], [889, 994]], false); L('#0f0e13', 8, [[1006, 740], [985, 800], [889, 994]]); L('#0f0e13', 7, [[889, 994], [889, 1890]]); P('#8d8995', [[884, 992], [894, 992], [893, 1040], [885, 1040]]); } } };
  const habits = TENUES[tenue] || TENUES.chemise; habits.derriere();
  // Repère du profil : pixels de la photo de profil, ramenés à l'échelle de la photo de face
  const q = l => l.map(([a, b]) => [910 + (profil || 1) * (a - 810) * 1.15, 410 + (b - 462) * 1.15]);
  if (profil) Z(K.cou, q([[690, 560], [702, 630], [716, 690], [760, 730], [840, 745], [884, 700], [890, 640], [850, 560]]));
  Z(K.cou, [[856, 540], [832, 594], [818, 630], [820, 670], [832, 745], [862, 805], [900, 824], [945, 800], [1000, 735], [1008, 670], [1002, 630], [988, 594], [968, 540]]); Z(K.peau, [[990, 678], [1001, 655], [1007, 680], [992, 735], [950, 788], [932, 795], [958, 735]]); L(K.pli, 3, [[868, 768], [890, 778], [904, 776]]);
  habits.devant();
  // Tête : tourner = faire glisser les traits, d'autant plus qu'ils sont en avant
  const [hoche, lacet, penche] = tourne, dx = Math.sin(lacet) * .5, dy = Math.sin(hoche) * .35; x.save(); x.translate(0, -1); x.rotate(penche); x.scale(ecrase, 1); x.translate(dx * .22, 1);
  const avec = (q, d) => { x.save(); x.translate(dx * q, dy * q); d(); x.restore(); }, m = (son ? son.m : parle) * 20 - 13 * Math.max(moue, grimace * .8), k = sourire, j = 13 * sourire;
  if (profil) {
    const k = sourire, av = son ? son.avance * 11 : 0, m = (parle = son ? son.h / 44 : parle) * (son ? 19 : 13), f = cligne[0], h = sourcils * 6;
    // Visage : front, nez long, lèvres, menton
    const face = q([[720, 480], [760, 400], [840, 330], [885, 322], [908, 330], [926, 350], [940, 382], [950, 408], [957, 424], [956, 440], [963, 453], [981, 471], [1001, 496], [1015, 514], [1017, 525], [1008, 533], [988, 536], [976, 543], [976 + av * .5, 553], [980 + av, 563], [975 + av, 573], [973 + av * .8, 577 + m * .4], [980 + av, 584 + m], [978 + av * .9, 593 + m], [969 + av * .3, 599 + m], [974, 612 + m], [971, 628 + m], [961, 646 + m], [944, 659 + m], [922, 664 + m], [890, 667 + m * .6], [850, 652 + m * .3], [815, 625], [795, 595], [745, 590], [715, 560]]);
    Z(K.peau, face); dans(face, () => {
      Z(K.ombre, q([[700, 470], [810, 480], [812, 560], [850, 610], [905, 640 + m], [950, 662 + m], [900, 700], [700, 680]])); Z(K.lum, q([[872, 350], [905, 346], [928, 372], [938, 402], [905, 408], [876, 390]])); Z(K.lum, q([[880, 500], [915, 492], [935, 508], [925, 530], [895, 532]]));
      x.globalAlpha = .6; Z(K.barbe, q([[925, 622 + m], [942, 634 + m], [955, 622 + m], [966, 606 + m], [985, 610 + m], [980, 650 + m], [940, 675 + m], [912, 668 + m], [914, 640 + m]])); x.globalAlpha = 1;
      dans(q([[925, 624 + m], [942, 636 + m], [955, 624 + m], [966, 608 + m], [985, 610 + m], [980, 650 + m], [940, 672 + m], [914, 666 + m], [916, 642 + m]]), () => { for (let n = 0; n < 90; n++) { const u = 912 + hasard(n) * 66, v = 606 + m + hasard(n + 70) * 60; L(n % 3 ? K.poil : '#8d7668', 1.2, q([[u, v], [u + 1, v + 2.5], [u + 1, v + 5]])); } });
      for (let n = 0; n < 34; n++) { const u = 948 + hasard(n + 5) * 29, v = 545 + hasard(n + 90) * 12 + (977 - u) * .3; L(n % 3 ? '#8b6b5c' : K.poil, 1.1, q([[u, v], [u - 1.5, v + 2], [u - 2.5, v + 4]])); }
      // Bouche
      const c = 577 - 5 * k, A = P => P.map(([a, b]) => [a + av * Math.min(1, Math.max(0, (a - 944) / 26)), b]); if (av) Z(K.levre, q(A([[952, 566], [972, 557], [987, 561], [987, 578 + m], [990, 588 + m], [980, 598 + m], [958, 592 + m]]))); Z(K.levre, q(A([[944 - 4 * k, c], [960, 567], [972, 560], [984, 565], [977, 575], [962, 576]]))); if (parle > .06) Z('#4a1a1b', q(A([[946 - 4 * k, c], [962, 575], [980, 573], [980, 580 + m], [960, 580 + m * .9]])));
      Z(K.levre, q(A([[944 - 4 * k, c], [962, 577 + m * .8], [976, 577 + m], [985, 584 + m], [978, 595 + m], [964, 593 + m], [952, 585 + m * .6]]))); L('#74352b', 2.6, q(A([[942 - 4 * k, c - 1], [958, 576 + m * .5], [976, 575 + m * .8]]))); L('#a0644b', 2.4 + k, q([[956, 526], [940, 536 - k], [932 - 4 * k, 556], [934 - 5 * k, 576]]));
      // Nez : aile fine et narine
      L(K.pli, 2.6, q([[962, 508], [955, 518], [957, 530], [968, 533]])); L('#643526', 4, q([[972, 531], [982, 527], [994, 530]])); Z(K.lum, q([[968, 468], [984, 484], [1002, 508], [1002, 516], [990, 508], [974, 488]]));
    });
    // Œil et sourcil
    Z('#ad6f54', q([[902, 462], [925, 446], [948, 446], [946, 474], [925, 484], [905, 478]])); if (f < .85) { const o = 1 - f; dans(q([[908, 472], [922, 466 - 3 * o], [939, 462 - 4 * o], [942, 468], [938, 473 + 3 * o], [922, 474 + 2 * o]]), () => { P('#d9c8bc', q([[900, 450], [950, 450], [950, 485], [900, 485]])); const [[a, b]] = q([[935 + regard[0] * 3, 468 - regard[1] * 3]]); F('#2b1a13', () => { const [u, v] = p(a, b); x.ellipse(u, v, 5 / U, 9 / U, 0, 0, 7); }); }); }
    L('#24150f', 4, q(f < .85 ? [[904, 473], [920, 466], [940, 459]] : [[904, 473], [921, 477], [941, 474]])); L(K.pli, 2.2, q([[908, 486], [922, 488], [936, 482]])); L(K.pli, 2, q([[900, 468], [890, 462], [882, 453]])); L(K.pli, 2, q([[900, 474], [889, 476], [880, 482]]));
    Z('#7a5a4b', q([[898, 442 - h], [915, 429 - h], [938, 421 - h], [956, 422 - h], [957, 430 - h], [938, 429 - h], [917, 436 - h]]));
    // Cheveux : ras derrière, bouclés dessus et devant
    const ch = q([[690, 592], [672, 556], [652, 522], [633, 486], [620, 450], [617, 410], [622, 370], [630, 352], [634, 336], [650, 328], [660, 314], [680, 312], [694, 299], [716, 301], [732, 290], [752, 294], [768, 283], [790, 287], [806, 280], [826, 287], [844, 279], [864, 285], [882, 278], [898, 283], [909, 289], [912, 298], [921, 306], [916, 315], [919, 327], [908, 331], [899, 327], [882, 329], [862, 334], [850, 352], [862, 376], [860, 400], [849, 425], [846, 452], [832, 472], [806, 478], [770, 470], [742, 480], [732, 510], [736, 560], [718, 592]]);
    Z(K.chev, ch); dans(ch, () => { Z(K.chev2, q([[600, 380], [640, 370], [672, 430], [700, 500], [742, 520], [740, 600], [680, 610], [600, 480]])); Z('#bdb9b2', q([[640, 365], [700, 385], [760, 440], [800, 455], [845, 440], [850, 480], [740, 490], [690, 480]]));
      for (let n = 0; n < 46; n++) { const u = 650 + hasard(n + 3) * 190, v = 330 + hasard(n + 60) * 125; L(n % 2 ? K.chev3 : K.chev2, 2.6, q([[u, v], [u + 7, v + 9], [u + 9, v + 21]])); } });
    for (const [t, l, v] of [[K.chev3, 5, [[700, 312], [718, 306], [734, 312], [738, 326]]], [K.chev3, 5, [[752, 304], [772, 296], [788, 304], [790, 318]]], [K.chev3, 5, [[808, 296], [828, 294], [840, 304], [838, 318]]], [K.chev3, 5, [[864, 296], [882, 290], [896, 298], [896, 312]]], [K.chev3, 4, [[902, 298], [910, 306], [910, 318]]], [K.chev2, 4, [[736, 302], [748, 312], [752, 328]]], [K.chev2, 4, [[792, 296], [804, 308], [806, 324]]], [K.chev2, 4, [[846, 294], [858, 304], [858, 320]]], [K.chev2, 4, [[660, 334], [676, 326], [690, 332]]], [K.chev2, 4, [[822, 350], [836, 362], [842, 380]]]]) L(t, l, q(v));
    // Lunettes, puis oreille par-dessus la branche
    const N = '#17161c'; L(N, 8, q([[738, 492], [760, 468], [790, 462], [880, 461], [972, 460]])); Z('rgb(205 208 214 / .55)', q([[974, 434], [984, 436], [986, 468], [983, 502], [975, 506], [971, 470]])); L(N, 6.5, q([[982, 435], [973, 434], [969, 450], [969, 490], [974, 505], [981, 505]])); L(N, 3, q([[982, 435], [986, 450], [986, 488], [981, 505]]));
    Z(K.peau, q([[731, 508], [737, 486], [752, 471], [770, 468], [788, 476], [798, 490], [800, 508], [797, 524], [801, 545], [805, 566], [803, 580], [793, 589], [780, 583], [757, 562], [741, 541], [733, 524]])); L(K.pli, 2.4, q([[797, 528], [801, 545], [805, 566], [803, 580], [793, 589], [780, 583], [757, 562], [741, 541], [733, 524], [731, 508], [737, 486], [752, 471]]));
    Z('#a8593f', q([[748, 508], [752, 491], [768, 482], [784, 487], [788, 497], [776, 494], [764, 498], [757, 512], [757, 530], [750, 522]])); Z('#a8593f', q([[764, 520], [776, 508], [790, 512], [794, 528], [788, 543], [776, 545], [765, 536]])); L(K.lum, 3, q([[760, 545], [757, 518], [765, 503], [780, 502]]));
  } else {
  // Oreilles : ourlet, creux au milieu, lobe étroit
  avec(-.1, () => { const o = (f, t, [peau, creux, clair]) => { const g = l => l.map(([a, b]) => [f(a), b + t]);
      Z(peau, g([[1004, 440], [1022, 432], [1036, 427], [1047, 428], [1055, 438], [1056, 453], [1051, 472], [1044, 488], [1036, 502], [1029, 515], [1022, 525], [1013, 529], [1004, 525], [994, 512], [992, 480]]));
      Z(creux, g([[1034, 441], [1042, 437], [1049, 441], [1051, 453], [1048, 470], [1045, 474], [1045, 460], [1042, 447]])); Z(creux, g([[1028, 463], [1035, 460], [1041, 466], [1042, 479], [1037, 490], [1030, 492], [1032, 480]])); L(clair, 2.2, g([[1033, 446], [1040, 451], [1043, 464], [1044, 480], [1039, 493]])); };
    o(a => a, 0, [K.peau, '#a8593f', K.lum]); o(a => 1817 - a, 3, [K.ombre, '#8a4a36', '#c58667']); });
  // Côtés des cheveux, blancs et ras
  avec(-.08, () => { const q = [[789, 430], [778, 385], [777, 335], [790, 290], [815, 250], [905, 225], [995, 255], [1020, 300], [1036, 350], [1037, 400], [1030, 432], [1000, 420], [905, 300], [815, 420]]; Z(K.chev, q); dans(q, () => Z(K.chev2, [[770, 440], [768, 330], [800, 270], [806, 300], [794, 350], [797, 440]])); });
  const visage = [[798, 380], [806, 318], [832, 278], [905, 262], [975, 276], [1010, 318], [1021, 380], [1020 + j * .3, 455], [1004 + j, 522 + m * .2], [979 + j * .9, 580 + m * .6], [947 + j * .5, 627 + m], [910, 647 + m], [873 - j * .5, 628 + m], [840 - j * .9, 582 + m * .6], [815 - j, 524 + m * .2], [799 - j * .3, 455]];
  Z(K.peau, visage); dans(visage, () => { const d = dx * 60; Z(K.ombre, [[780, 250], [818 + d, 290], [812 + d, 380], [818 + d, 470], [838 + d, 545], [868 + d, 600 + m], [905 + d, 650 + m], [780, 680]]);
    avec(.4, () => { Z(K.lum, [[868, 300], [915, 288], [965, 302], [985, 335], [945, 350], [880, 350], [850, 330]]); { const a = -7 * grimace; Z(K.lum, [[958, 478 + a], [985, 470 + a], [1003, 484 + a], [992, 512 + a], [968, 508 + a]]); if (grimace > .05) { x.globalAlpha = grimace; Z(K.lum, [[826, 480], [845, 470], [856, 480], [846, 502], [832, 500]]); x.globalAlpha = 1; } }
      // barbe rase, grise, sur le menton
      x.globalAlpha = .6; Z(K.barbe, [[862, 590 + m], [885, 602 + m], [912, 606 + m], [938, 598 + m], [952, 578 + m], [968, 590 + m], [972, 622 + m], [912, 655 + m], [856, 630 + m]]); x.globalAlpha = 1; dans([[860, 594 + m], [885, 606 + m], [912, 610 + m], [938, 602 + m], [954, 582 + m], [968, 594 + m], [970, 622 + m], [912, 648 + m], [858, 628 + m]], () => { for (let n = 0; n < 150; n++) { const u = 856 + hasard(n) * 116, v = 584 + m + hasard(n + 70) * 60; L(n % 3 ? K.poil : '#8d7668', 1.2, [[u, v], [u + (u - 912) * .02, v + 2.5], [u + (u - 912) * .04, v + 5]]); } }); }); });
  // Dessus : boucles blanches, plus hautes à droite du milieu
  avec(.1, () => { const h = [[806, 322], [790, 312], [791, 288], [802, 272], [806, 252], [824, 244], [832, 226], [850, 224], [862, 210], [880, 212], [895, 201], [912, 206], [930, 198], [948, 205], [960, 214], [976, 220], [984, 236], [998, 246], [1000, 264], [1014, 278], [1016, 300], [1026, 318], [1014, 328], [1002, 302], [982, 284], [955, 270], [930, 266], [905, 262], [875, 264], [845, 274], [822, 294]];
    Z(K.chev, h); dans(h, () => { Z(K.chev2, [[790, 325], [800, 285], [840, 258], [905, 250], [965, 258], [1005, 290], [1025, 330], [905, 300]]); Z(K.chev, [[815, 290], [845, 264], [905, 254], [960, 264], [995, 290], [950, 250], [900, 240], [840, 248]]); });
    for (const [q, l, v] of [[K.chev3, 5, [[838, 244], [852, 232], [868, 236], [874, 248]]], [K.chev3, 5, [[884, 222], [900, 214], [914, 222], [916, 236]]], [K.chev3, 5, [[930, 214], [946, 214], [956, 226], [950, 240]]], [K.chev3, 5, [[968, 236], [982, 244], [986, 260], [976, 268]]], [K.chev2, 4, [[862, 226], [876, 230], [886, 244]]], [K.chev2, 4, [[912, 212], [926, 224], [930, 242]]], [K.chev2, 4, [[958, 222], [966, 238], [962, 252]]], [K.chev2, 4, [[814, 262], [826, 258], [836, 262]]], [K.chev3, 4, [[804, 296], [812, 280], [824, 274]]], [K.chev2, 4, [[992, 272], [1002, 286], [1006, 300]]]]) L(q, l, v); });
  const cx = 908; avec(.5, () => { L(K.ombre, 2.6, [[868, 322 - sourcils * 4], [910, 317 - sourcils * 5], [955, 322 - sourcils * 4]]); L(K.ombre, 3.2, [[905, 352], [907, 366], [904, 380]]);
    const f = Math.max(moue, grimace); if (f > .05) { x.globalAlpha = f; L(K.ombre, 3, [[919, 356], [917, 368], [921, 380]]); L(K.ombre, 2.4, [[880, 336], [908, 331], [938, 336]]); x.globalAlpha = 1; }
    if (grimace > .05) { x.globalAlpha = grimace; for (const [a, b] of [[393, 9], [401, 11]]) L(K.pli, 2.4, [[cx - b, a + 3], [cx, a - 1], [cx + b, a + 3]]); x.globalAlpha = 1; } });
  // Yeux sombres, paupières lourdes, cernes
  avec(.6, () => [-1, 1].forEach((s, i) => { const g = (a, b) => [cx + s * (a - cx) * Math.cos(lacet), b], f = cligne[i], o = 1 - f, h = 7.5 - k * 1.5 - grimace * 4.5;
    Z('#ad6f54', [g(926, 402), g(940, 389), g(965, 385), g(990, 397), g(996, 412), g(985, 426), g(958, 434), g(935, 426)]);
    if (f < .85) { const w = [g(932, 414), g(943, 412 - h * .8 * o), g(958, 411 - h * o), g(973, 412 - h * .7 * o), g(984, 414), g(970, 414 + (6 - 4 * grimace) * o), g(950, 414 + (7 - 4.5 * grimace) * o)]; dans(w, () => { P('#d9c8bc', [g(925, 395), g(990, 395), g(990, 425), g(925, 425)]); const [a, b] = [g(957, 0)[0] + regard[0] * 8, 411 - regard[1] * 4]; rond('#2b1a13', a, b, 9.8); rond('#0d0908', a, b, 5.5); rond('#fff', a + 3, b - 3.5, 2); }); }
    const y = f > .85 ? 419 : 411 - h * o; L('#24150f', 4.2, [g(930, 414), g(943, f > .85 ? 418 : y + 2), g(958, y), g(973, f > .85 ? 418 : y + 2.5), g(987, 415)]); if (f < .85) L(K.pli, 2.2, [g(932, 404), g(950, 396), g(970, 397), g(988, 406)]); L(K.pli, 2.2 + grimace, [g(936, 430 - 4 * grimace), g(956, 437 - 6 * grimace), g(978, 431 - 4 * grimace)]); if (grimace > .1) { x.globalAlpha = grimace; for (const v of [-7, 0, 7]) L(K.pli, 2, [g(990, 414 + v * .5), g(1001, 413 + v * 1.3)]); x.globalAlpha = 1; }
    const e = 384 - sourcils * 9 + grimace * 7, i0 = moue * 7 - grimace * 4; Z('#7a5a4b', [g(922 - 3 * grimace, e + 1 - i0), g(938, e - 8 - i0 * .7), g(962, e - 11), g(985, e - 4), g(998, e + 6), g(982, e + 2), g(960, e - 3), g(938, e + 1 - i0 * .7), g(924 - 3 * grimace, e + 6 - i0)]); }));
  // Plis, bouche, moustache rase
  avec(.75, () => { const w = 42 + 12 * k - 9 * parle + 2 * moue - 9 * pince + 5 * grimace, y = 531 - 7 * k + 8 * moue - 7 * grimace, b = 536 + 34 * parle, ouv = !son && parle > .06 + .2 * Math.max(moue, grimace), S = s => (a, d) => [cx + s * a, d];
    x.globalAlpha = .28; Z('#8a6455', [[cx, 500], [cx - 30, 502], [cx - 56, 512], [cx - 60, 524], [cx - 38, 517], [cx, 512], [cx + 38, 517], [cx + 60, 524], [cx + 56, 512], [cx + 30, 502]]); x.globalAlpha = .22; Z('#8a6455', [[cx - 24, 569 + m * .8], [cx, 565 + m * .8], [cx + 24, 569 + m * .8], [cx + 14, 578 + m * .8], [cx, 582 + m * .8], [cx - 14, 578 + m * .8]]); x.globalAlpha = 1;
    for (const s of [-1, 1]) { const g = S(s); for (let n = 0; n < 34; n++) { const u = 6 + hasard(n + s) * 48, v = 502 + u * .16 + hasard(n + 50 + s) * 7; L(n % 3 ? '#8b6b5c' : K.poil, 1.1, [g(u, v), g(u + 1.5, v + 1.8), g(u + 3, v + 3)]); } L('#a0644b', 2.2 + k + 2.6 * grimace + .8 * moue, [g(36 - 2 * grimace, 482 - 5 * grimace), g(50 + 4 * k + 5 * grimace, 494 - 5 * grimace), g(62 + 9 * k + 6 * grimace, 511 - 3 * grimace), g(66 + 10 * k + 4 * grimace - 4 * moue, 530 + 4 * moue)]);
      if (moue > .05) { x.globalAlpha = moue; L(K.ombre, 3, [g(w + 3, y - 3), g(w + 10, y + 5), g(w + 9, y + 18)]); L(K.pli, 2.2, [g(w + 14, y + 12), g(w + 12, y + 26), g(w + 2, y + 38)]); x.globalAlpha = 1; }
      if (grimace > .05) { x.globalAlpha = grimace; L(K.ombre, 3, [g(w + 5, y - 6), g(w + 9, y + 1), g(w + 5, y + 9)]); x.globalAlpha = 1; } if (k > .5) L(K.ombre, 3, [g(w + 6, y - 7), g(w + 11, y), g(w + 8, y + 9)]); }
    if (son) {
      const { h, rond: ro, hl, bl } = son, W = son.w + 7 * k * (1 - .5 * ro), yc = 531 - 7 * k + h * .3, n = Math.min(1, h / 5), t = 527 + 2 * k + 3 * (1 - n), bb = t + h, f = .5 + .32 * ro;
      const dedans_ = [[cx - W, yc], [cx - W * .72, yc + (t - yc) * f * 1.15], [cx - W * .3, t], [cx, t + 1], [cx + W * .3, t], [cx + W * .72, yc + (t - yc) * f * 1.15], [cx + W, yc], [cx + W * .74, yc + (bb - yc) * f], [cx + W * .32, bb - .5], [cx, bb], [cx - W * .32, bb - .5], [cx - W * .74, yc + (bb - yc) * f]];
      const c = son.avance, ex = 3.5 + 6 * c, hh = hl * (1 - .15 * c), bas_ = bl * (1 - .3 * c); // lèvres arrondies : anneau d'épaisseur presque égale
      Z(K.levre, [[cx - W - ex, yc], [cx - W * (.55 + .4 * c), t - 8 * hh + 2 * c], [cx - 8, t - 13 * hh], [cx, t - 11 * hh], [cx + 8, t - 13 * hh], [cx + W * (.55 + .4 * c), t - 8 * hh + 2 * c], [cx + W + ex, yc], [cx + W * (.82 + .35 * c), yc + (bb - yc) * .72 + 7 * bas_], [cx + W * (.36 + .3 * c), bb + 16 * bas_], [cx, bb + 17 * bas_], [cx - W * (.36 + .3 * c), bb + 16 * bas_], [cx - W * (.82 + .35 * c), yc + (bb - yc) * .72 + 7 * bas_]]);
      Z('#c98571', [[cx - W * .5, bb + 5 * bas_], [cx, bb + 6 * bas_], [cx + W * .5, bb + 5 * bas_], [cx + W * .26, bb + 12.5 * bas_], [cx, bb + 13.5 * bas_], [cx - W * .26, bb + 12.5 * bas_]]);
      if (n > .1) {
        Z('#4a1a1b', dedans_); dans(dedans_, () => {
          if (son.langue > .05) { x.globalAlpha = Math.min(1, son.langue * 1.5); Z('#c0605c', [[cx - W * .62, bb + 6], [cx - W * .35, bb - 11 * son.langue], [cx, bb - 13 * son.langue], [cx + W * .35, bb - 11 * son.langue], [cx + W * .62, bb + 6]]); }
          const mi = t + h * .52; // là où les dents se touchent
          if (son.bas > .05) { x.globalAlpha = son.bas; const d = son.serre > .5 ? mi : bb - 5; Z('#e6dac6', [[cx - W, d], [cx, d], [cx + W, d], [cx + W, bb + 9], [cx - W, bb + 9]]); }
          if (son.haut > .05) { x.globalAlpha = son.haut; const d = son.mord > .5 ? bb - 1.5 : son.serre > .5 ? mi : t + Math.min(h * .55, 9); Z('#f3e9d8', [[cx - W, 505], [cx + W, 505], [cx + W, d - 3], [cx + W * .5, d], [cx, d + .5], [cx - W * .5, d], [cx - W, d - 3]]); }
          x.globalAlpha = 1; if (son.serre > .5) { L('#a98f7c', 1.8, [[cx - W, mi - 1.5], [cx, mi], [cx + W, mi - 1.5]]); for (const a of [-25, -15, -5, 5, 15, 25]) L('#d3c3ae', 1.2, [[cx + a, t], [cx + a, bb]]); }
          else if (son.mord > .5) for (const a of [-20, -10, 0, 10, 20]) L('#d3c3ae', 1.2, [[cx + a, t], [cx + a, bb]]);
        });
      }
      L('#74352b', 2.6, dedans_.slice(0, 7)); if (n <= .1) L('#74352b', 3, [[cx - W, yc], [cx - W * .5, t + 2], [cx, t + 3], [cx + W * .5, t + 2], [cx + W, yc]]);
    } else if (ouv) { const bo = [[cx - w, y], [cx - w * .5, 524], [cx, 526], [cx + w * .5, 524], [cx + w, y], [cx + w * .7, b - 8], [cx, b], [cx - w * .7, b - 8]]; Z(K.levre, [[cx - w - 3, y], [cx - w * .4, 515], [cx, 518], [cx + w * .4, 515], [cx + w + 3, y], [cx + w * .78, b + 4], [cx, b + 17], [cx - w * .78, b + 4]]); Z('#4a1a1b', bo); dans(bo, () => { Z('#f3e9d8', [[cx - w, 505], [cx + w, 505], [cx + w * .85, y + 7], [cx, 538], [cx - w * .85, y + 7]]); if (parle > .5) Z('#c0605c', [[cx - 20, b + 3], [cx, b - 11], [cx + 20, b + 3]]); }); }
    else { const u = 533 + 4 * k - 1 * moue - 11 * grimace, hl = 1 + .15 * moue + .1 * pince - .5 * grimace, bl = 1 + .4 * moue + .2 * pince - .2 * grimace;
      const f = Math.max(moue, grimace * .8); if (f > .05) { // menton remonté : ombre sous la lèvre, boule du menton plissée
        x.globalAlpha = f * .85; Z(K.ombre, [[cx - w * .7, u + 15 * bl], [cx, u + 19 * bl], [cx + w * .7, u + 15 * bl], [cx + w * .5, u + 21 * bl + 5], [cx, u + 19 * bl + 11], [cx - w * .5, u + 21 * bl + 5]]);
        for (const [a, b, l] of [[-17, 582, 5], [-4, 578, 6], [9, 580, 5], [20, 584, 5], [-10, 590, 5], [4, 589, 6], [15, 592, 5]]) L(K.pli, 2.2, [[cx + a - l, b + 2], [cx + a, b - 1], [cx + a + l, b + 2]]); x.globalAlpha = 1; }
      Z(K.levre, [[cx - w, y], [cx - w * .45, u - 11 * hl], [cx - 8, u - 14 * hl], [cx, u - 12 * hl], [cx + 8, u - 14 * hl], [cx + w * .45, u - 11 * hl], [cx + w, y], [cx + w * (.62 + .18 * moue), u + 11 * bl], [cx + w * (.3 + .16 * moue), u + 18 * bl], [cx, u + 19 * bl], [cx - w * (.3 + .16 * moue), u + 18 * bl], [cx - w * (.62 + .18 * moue), u + 11 * bl]]); Z('#c98571', [[cx - w * .52, u + 6 * bl], [cx, u + 6 * bl], [cx + w * .52, u + 6 * bl], [cx + w * (.26 + .14 * moue), u + 14 * bl], [cx, u + 15 * bl], [cx - w * (.26 + .14 * moue), u + 14 * bl]]);
      if (pince > .1) { x.globalAlpha = pince * .8; for (const a of [-12, -4, 5, 13]) L('#9c4f44', 1.8, [[cx + a, u + 3], [cx + a * 1.1, u + 9]]); x.globalAlpha = 1; } L('#74352b', 3, [[cx - w, y], [cx - w * .5, u - 1 - moue + 3 * grimace], [cx, u + 1 - 2 * moue], [cx + w * .5, u - 1 - moue + 3 * grimace], [cx + w, y]]); } });
  // Nez fort, arête droite et longue
  avec(1, () => { const e = k * 2.5 + grimace * 4; Z(K.ombre, [[896, 402], [892, 440], [886, 468], [878 - e, 484], [880 - e, 496], [892, 500], [907, 509], [922, 500], [933 + e, 495], [935 + e, 483], [927, 467], [921, 438], [918, 402]]);
    Z(K.lum, [[902, 408], [900, 445], [895, 474], [896, 492], [908, 500], [919, 491], [919, 470], [914, 440], [913, 408]]); L(K.pli, 2.4, [[880 - e, 480], [877 - e, 489], [882, 497], [893, 501], [907, 509], [921, 501], [931, 497], [936 + e, 488], [934 + e, 480]]); L('#643526', 3.2, [[891, 501], [896, 498], [901, 501]]); L('#643526', 3.2, [[913, 501], [918, 498], [923, 500]]); });
  // Lunettes aviateur : barre droite en haut, second pont, verres en goutte
  avec(.72, () => { const n = Math.cos(lacet), N = '#17161c'; for (const s of [-1, 1]) { const e = Math.max(.72, 1 + s * dx * .3) * n, g = (a, b) => [cx + s * a * e, b], v = [g(15, 402), g(24, 393), g(60, 390), g(92, 392), g(108, 402), g(114, 418), g(110, 448), g(98, 465), g(66, 472), g(42, 466), g(28, 448), g(18, 422)];
      Z('rgb(255 240 225 / .1)', v); dans(v, () => P('rgb(255 255 255 / .16)', [g(62, 385), g(82, 385), g(52, 480), g(34, 480)])); L(N, 5.5, v, true); L(N, 7.5, [g(0, 387), g(50, 386), g(90, 388), g(110, 399), g(117, 412)]); const [a, b] = p(...g(117, 412)), q = p(cx + s * 134, 422); x.strokeStyle = N; x.lineWidth = 11 / U; x.beginPath(); x.moveTo(a, b); x.lineTo(q[0] - dx * .95, q[1]); x.stroke(); if (n > .97) L('#b9bcc6', 2.4, [g(120, 409), g(127, 412)]); }
    L(N, 6, [[892, 408], [900, 404], [cx, 403], [916, 404], [924, 408]]); });
  }
  x.restore();
}
