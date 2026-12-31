// Ordinateur : la molette, le clavier et la barre du bas font passer d'un écran à l'autre, de gauche à droite
const large = matchMedia('(min-width: 1081px) and (min-height: 560px)');
const main = document.querySelector('main'), barre = document.querySelector('.panneaux');
// Une section découpée compte plusieurs écrans ; les points du bas représentent les sections
const groupes = [...main.children].filter(s => s.matches('section'));
const sections = groupes.flatMap(s => s.matches('.decoupe') ? [...s.children] : [s]);
const groupe = e => groupes.indexOf(e.closest('section')), rang = i => sections.slice(0, i).filter(e => groupe(e) === groupe(sections[i])).length + 1;
const noms = groupes.map(s => s.id === 'accueil' ? 'Accueil' : s.querySelector('h2').textContent.split(' — ')[0]);
const titre = barre.querySelector('.titre'), prec = document.querySelector('.fleche-prec'), suiv = document.querySelector('.fleche-suiv');
const points = noms.map((nom, g) => { const b = document.createElement('button'); b.type = 'button'; b.className = 'point'; b.title = nom; b.setAttribute('aria-label', nom); b.addEventListener('click', () => aller(sections.findIndex(e => groupe(e) === g))); barre.querySelector('.points').append(b); return b; });
const liens = [...document.querySelectorAll('.nav-links a[href^="#"]')];
let actuel = 0;
function afficher(i) {
  actuel = i; if (large.matches) [i - 1, i + 1].forEach(j => sections[j] && images(sections[j])); // images voisines prêtes avant d'arriver
  const g = groupe(sections[i]), total = sections.filter(e => groupe(e) === g).length;
  titre.textContent = noms[g] + (total > 1 ? `  ${rang(i)} / ${total}` : ''); prec.disabled = i === 0; suiv.disabled = i === sections.length - 1;
  const marque = (el, oui) => oui ? el.setAttribute('aria-current', 'true') : el.removeAttribute('aria-current');
  points.forEach((p, j) => marque(p, j === g)); liens.forEach(a => marque(a, large.matches && a.hash === '#' + groupes[g].id));
}
// Effet « feuille posée sur le tas » : l'écran suivant arrive du côté où l'on va et se pose sur l'écran actuel (accueil.css)
const calme = matchMedia('(prefers-reduced-motion: reduce)');
let vol = null;
const images = s => [...s.querySelectorAll('img')].map(im => { im.loading = 'eager'; return im.decode().catch(() => {}); });
function aller(i) {
  if (!sections[i]) return;
  const sens = i < actuel ? 'gauche' : 'droite', reste = i === actuel;
  const placer = () => { main.scrollTo({ left: main.scrollLeft + sections[i].getBoundingClientRect().left, behavior: 'instant' }); afficher(i); };
  if (reste || !large.matches || calme.matches || !document.startViewTransition) return placer();
  document.documentElement.dataset.sens = sens;
  const t = vol = document.startViewTransition(async () => { placer(); await Promise.race([Promise.all(images(sections[i])), new Promise(r => setTimeout(r, 200))]); });
  t.ready.catch(() => {}); t.finished.finally(() => { if (vol === t) vol = null; });
}
// Pendant que la feuille se pose, la molette n'en envoie pas une deuxième
addEventListener('wheel', e => { if (vol) { e.preventDefault(); e.stopPropagation(); dernier = e.timeStamp; fait = true; } }, { passive: false, capture: true });
// Les liens du menu et des vignettes utilisent le même effet
document.addEventListener('click', e => {
  const a = e.target.closest('a[href^="#"]'); if (!a || !large.matches || a.hash.length < 2 || e.ctrlKey || e.metaKey || e.shiftKey) return;
  const but = document.querySelector(a.hash), i = but ? sections.indexOf(but.matches('.decoupe') ? but.children[0] : but.closest('.ecran') || but.closest('main > section')) : -1;
  if (i >= 0) { e.preventDefault(); aller(i); sections[i].focus({ preventScroll: true }); }
});
prec.addEventListener('click', () => aller(actuel - 1)); suiv.addEventListener('click', () => aller(actuel + 1));
// Sur ordinateur seulement : sur téléphone, le navigateur dessinait un cadre blanc autour de la section ouverte
const focaliser = () => sections.forEach(s => { if (large.matches) s.tabIndex = -1; else s.removeAttribute('tabindex'); });
focaliser(); large.addEventListener('change', focaliser);
const io = new IntersectionObserver(es => { for (const e of es) if (e.isIntersecting && large.matches) { afficher(sections.indexOf(e.target)); history.replaceState(null, '', actuel ? '#' + (e.target.id || e.target.closest('section').id) : location.pathname + location.search); } }, { root: main, threshold: .6 });
sections.forEach(s => io.observe(s));
afficher(0);

// Molette : la section défile d'abord vers le bas ; arrivé au bout, un nouveau geste passe à la suivante
const auBout = (s, sens) => sens > 0 ? s.scrollTop + s.clientHeight >= s.scrollHeight - 2 : s.scrollTop <= 1;
let dernier = 0, pret = false, fait = false;
main.addEventListener('wheel', e => {
  if (!large.matches || e.ctrlKey || !e.deltaY && !e.deltaX) return;
  if (Math.abs(e.deltaX) > Math.abs(e.deltaY)) { e.preventDefault(); const neuf = e.timeStamp - dernier > 160; dernier = e.timeStamp; if (neuf) { fait = true; aller(actuel + Math.sign(e.deltaX)); } return; } // pavé tactile : glisser de côté
  const s = sections[actuel], sens = Math.sign(e.deltaY), nouveau = e.timeStamp - dernier > 160; dernier = e.timeStamp;
  if (nouveau) { fait = false; pret = auBout(s, sens); }
  if (fait) { e.preventDefault(); return; }
  if (pret && auBout(s, sens)) { e.preventDefault(); fait = true; const but = sections[actuel + sens]; if (but) { but.scrollTop = sens > 0 ? 0 : but.scrollHeight; aller(actuel + sens); } }
}, { passive: false });

// Clavier : gauche et droite changent de section (dans le livre photo, elles tournent les pages), haut et bas font défiler la section
addEventListener('keydown', e => {
  if (!large.matches || e.defaultPrevented || e.ctrlKey || e.altKey || e.metaKey || document.querySelector('dialog[open]') || e.target.closest('input, textarea, select, iframe')) return;
  const s = sections[actuel], libre = e.target === document.body, saut = { ArrowDown: 80, ArrowUp: -80, PageDown: s.clientHeight * .85, PageUp: -s.clientHeight * .85 }[e.key] ?? (e.key === ' ' && libre ? s.clientHeight * .85 * (e.shiftKey ? -1 : 1) : 0);
  if ((e.key === 'ArrowRight' || e.key === 'ArrowLeft') && s.id !== 'livre') { e.preventDefault(); aller(actuel + (e.key === 'ArrowRight' ? 1 : -1)); }
  else if (saut && (libre || s.contains(e.target))) { e.preventDefault(); if (auBout(s, Math.sign(saut)) && !e.key.startsWith('Arrow')) aller(actuel + Math.sign(saut)); else s.scrollBy({ top: saut, behavior: e.key.startsWith('Arrow') ? 'auto' : 'smooth' }); }
});

// Une feuille arrive déjà complète : pas d'apparition progressive de son contenu sur ordinateur
if (large.matches) document.querySelectorAll('.reveal').forEach(e => e.classList.add('visible'));
