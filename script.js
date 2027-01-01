// Année dans le pied de page
document.getElementById("year").textContent = new Date().getFullYear();

// Thème clair / sombre : thème de départ appliqué dans le <head>, choix mémorisé dans le navigateur
const root = document.documentElement;

// Le navigateur (barre d'adresse, barres de défilement) suit le même thème que la page
function setTheme(theme) {
  root.dataset.theme = theme;
  document.querySelector('meta[name="color-scheme"]').content = theme;
  document.querySelector('meta[name="theme-color"]').content = getComputedStyle(root).getPropertyValue("--bg").trim();
}
document.querySelector(".theme-toggle").addEventListener("click", () => {
  setTheme(root.dataset.theme === "dark" ? "light" : "dark");
  localStorage.setItem("theme", root.dataset.theme);
});
// Thème changé dans un autre onglet du site
addEventListener("storage", (e) => {
  if (e.key === "theme") setTheme(e.newValue === "dark" ? "dark" : "light");
});

// Adresse mail protégée des robots : absente du code en clair, elle n'est reconstituée qu'au clic du visiteur
document.querySelectorAll("[data-mail]").forEach((btn) =>
  btn.addEventListener("click", () => {
    const adresse = [...atob(btn.dataset.mail)].reverse().join("");
    const lien = document.createElement("a");
    lien.className = btn.className;
    lien.href = "mailto:" + adresse;
    lien.textContent = adresse;
    btn.replaceWith(lien);
    lien.focus();
  })
);

// Menu mobile
const toggle = document.querySelector(".nav-toggle");
const links = document.querySelector(".nav-links");
toggle.addEventListener("click", () => {
  const open = links.classList.toggle("open");
  toggle.setAttribute("aria-expanded", open);
});
links.querySelectorAll("a").forEach((a) =>
  a.addEventListener("click", () => {
    links.classList.remove("open");
    toggle.setAttribute("aria-expanded", false);
  })
);
document.addEventListener("keydown", (e) => {
  if (e.key !== "Escape" || !links.classList.contains("open")) return;
  links.classList.remove("open");
  toggle.setAttribute("aria-expanded", false);
  toggle.focus();
});

// Livre photo
const pages = [
  "Couverture",
  "Portrait",
  "De la couleur au noir & blanc",
  "Pride",
  "Smile",
  "Natural",
  "Woman",
  "Wild",
  "Nature Wild",
  "Montagnes",
  "Great Wild Space",
  "Quatrième de couverture",
];
const book = document.querySelector("[data-book]");
if (book) {
  const img = book.querySelector("[data-book-img]");
  const titleEl = book.querySelector("[data-book-title]");
  const countEl = book.querySelector("[data-book-count]");
  const prev = book.querySelector("[data-prev]");
  const next = book.querySelector("[data-next]");
  const thumbs = book.querySelector("[data-book-thumbs]");
  const src = (i, mini) => `images/livre-nb/${mini ? "mini/" : ""}page-${String(i + 1).padStart(2, "0")}.jpg`;
  let current = 0;

  pages.forEach((title, i) => {
    const li = document.createElement("li");
    li.innerHTML = `<button aria-label="Aller à : ${title}"><img src="${src(i, true)}" alt="" loading="lazy" width="360" height="255"></button>`;
    li.firstChild.addEventListener("click", () => show(i));
    thumbs.appendChild(li);
  });
  const buttons = thumbs.querySelectorAll("button");

  function show(i) {
    if (i < 0 || i >= pages.length) return;
    current = i;
    img.classList.add("fading");
    const loader = new Image();
    loader.src = src(i);
    loader.onload = () => {
      img.src = loader.src;
      img.alt = `${pages[i]} — livre photo noir & blanc, page ${i + 1}`;
      img.classList.remove("fading");
    };
    titleEl.textContent = pages[i];
    countEl.textContent = `${i + 1} / ${pages.length}`;
    prev.disabled = i === 0;
    next.disabled = i === pages.length - 1;
    buttons.forEach((b, j) => b.setAttribute("aria-current", j === i));
    buttons[i].scrollIntoView({ block: "nearest", inline: "center", behavior: "smooth" });
    new Image().src = src(Math.min(i + 1, pages.length - 1)); // préchargement
  }

  prev.addEventListener("click", () => show(current - 1));
  next.addEventListener("click", () => show(current + 1));
  document.addEventListener("keydown", (e) => {
    const r = book.getBoundingClientRect();
    if (r.bottom < 0 || r.top > innerHeight || r.right <= 0 || r.left >= innerWidth || document.querySelector("dialog[open]")) return;
    if (e.key === "ArrowLeft") show(current - 1);
    if (e.key === "ArrowRight") show(current + 1);
  });
  let startX = null;
  const stage = book.querySelector(".book-stage");
  stage.addEventListener("touchstart", (e) => (startX = e.touches[0].clientX), { passive: true });
  stage.addEventListener("touchend", (e) => {
    if (startX === null) return;
    const dx = e.changedTouches[0].clientX - startX;
    if (Math.abs(dx) > 40) show(current + (dx < 0 ? 1 : -1));
    startX = null;
  });

  prev.disabled = true;
  buttons[0].setAttribute("aria-current", true);
}

// Variantes d'une même création (miniatures qui changent l'image principale)
document.querySelectorAll("[data-variants]").forEach((block) => {
  const img = block.querySelector("[data-variant-img]");
  const link = block.querySelector("[data-variant-link]");
  const legende = block.querySelector("[data-variant-legende]");
  const fiches = block.querySelectorAll("[data-fiche]"); // textes superposés : un seul visible, la place ne change pas
  const video = block.querySelector("[data-youtube]");
  const buttons = block.querySelectorAll(".variants button");
  buttons.forEach((btn, i) =>
    btn.addEventListener("click", () => {
      if (btn.getAttribute("aria-pressed") === "true") return;
      buttons.forEach((b) => b.setAttribute("aria-pressed", b === btn));
      fiches.forEach((f, j) => (f.inert = j !== i));
      if (video) {
        arreterVideo(video);
        video.dataset.youtube = btn.dataset.video;
        video.setAttribute("aria-label", `Lire la vidéo : ${btn.dataset.titre}`);
      }
      img.classList.add("fading");
      setTimeout(() => {
        if (btn.dataset.srcset) img.srcset = btn.dataset.srcset;
        img.src = btn.dataset.src;
        img.alt = btn.dataset.alt;
        if (link) link.href = btn.dataset.full;
        if (legende) legende.textContent = btn.dataset.legende;
        img.onload = () => img.classList.remove("fading");
        if (img.complete) img.classList.remove("fading");
      }, 200);
    })
  );
});

// Vidéos YouTube : chargées seulement au clic (plus léger, plus respectueux de la vie privée)
const affiches = new WeakMap();
function arreterVideo(btn) {
  if (!affiches.has(btn)) return;
  btn.setAttribute("aria-label", "Lire la vidéo : " + btn.querySelector("iframe").title);
  btn.replaceChildren(...affiches.get(btn));
  affiches.delete(btn);
  btn.style.cursor = "";
}
document.querySelectorAll("[data-youtube]").forEach((btn) =>
  btn.addEventListener("click", () => {
    if (affiches.has(btn)) return;
    document.querySelectorAll("[data-youtube]").forEach(arreterVideo); // une seule vidéo à la fois
    affiches.set(btn, [...btn.childNodes]);
    const iframe = document.createElement("iframe");
    iframe.src = `https://www.youtube-nocookie.com/embed/${btn.dataset.youtube}?autoplay=1&rel=0`;
    iframe.title = btn.getAttribute("aria-label").replace("Lire la vidéo : ", "");
    iframe.allow = "accelerometer; autoplay; encrypted-media; gyroscope; picture-in-picture; fullscreen";
    iframe.allowFullscreen = true;
    btn.replaceChildren(iframe);
    btn.removeAttribute("aria-label");
    btn.style.cursor = "default";
  })
);

// Comparateurs avant / après
document.querySelectorAll(".compare").forEach((c) => {
  const input = c.querySelector("input");
  input.addEventListener("input", () => c.style.setProperty("--pos", input.value + "%"));
});

// Apparition des sections au défilement
const observer = new IntersectionObserver(
  (entries) =>
    entries.forEach((e) => {
      if (e.isIntersecting) {
        e.target.classList.add("visible");
        observer.unobserve(e.target);
      }
    }),
  // Distance fixe, pas un pourcentage : une section plus haute que l'écran ne l'atteindrait jamais
  { rootMargin: "0px 0px -60px 0px" }
);
document.querySelectorAll(".section, .card").forEach((el) => {
  el.classList.add("reveal");
  observer.observe(el);
});

// Visionneuse d'images : fermer, précédent / suivant, clavier et glisser.
// Une image à vignettes fait défiler ses vignettes ; les liens de même groupe (data-lightbox="nom", ou sans nom) se suivent.
const lbLinks = [...document.querySelectorAll("[data-lightbox]")];
if (lbLinks.length) {
  const box = document.createElement("dialog");
  box.className = "lightbox";
  box.setAttribute("aria-label", "Visionneuse d'images");
  box.innerHTML = `
    <figure class="lb-figure">
      <img class="lb-img" alt="">
      <figcaption><span class="lb-caption"></span><span class="lb-count"></span></figcaption>
    </figure>
    <button class="lb-btn lb-close" aria-label="Fermer">×</button>
    <button class="lb-btn lb-prev" aria-label="Image précédente">‹</button>
    <button class="lb-btn lb-next" aria-label="Image suivante">›</button>`;
  document.body.appendChild(box);
  const img = box.querySelector(".lb-img");
  const caption = box.querySelector(".lb-caption");
  const count = box.querySelector(".lb-count");
  const prev = box.querySelector(".lb-prev");
  const next = box.querySelector(".lb-next");
  let images = [];
  let current = 0;

  const depuisLien = (a) => ({
    src: a.href,
    alt: a.querySelector("img")?.alt || "",
    titre: a.dataset.caption || a.closest("figure")?.querySelector("figcaption")?.textContent || a.closest("article")?.querySelector("h3")?.textContent || "",
  });
  const depuisVignette = (b) => ({ src: b.dataset.full, alt: b.dataset.alt, titre: b.dataset.legende || b.textContent.trim() });

  const show = (i) => {
    current = (i + images.length) % images.length;
    const { src, alt, titre } = images[current];
    img.src = src;
    img.alt = alt;
    caption.textContent = titre;
    count.textContent = images.length > 1 ? `${current + 1} / ${images.length}` : "";
    if (images.length > 1) new Image().src = images[(current + 1) % images.length].src; // préchargement
  };

  lbLinks.forEach((a) =>
    a.addEventListener("click", (e) => {
      if (e.ctrlKey || e.metaKey || e.shiftKey) return; // nouvel onglet demandé par le visiteur
      e.preventDefault();
      const vignettes = a.matches("[data-variant-link]") ? [...a.closest("[data-variants]").querySelectorAll(".variants button")] : [];
      const seule = !vignettes.length && a.matches(".feature-media");
      const groupe = seule ? [a] : lbLinks.filter((l) => l.dataset.lightbox === a.dataset.lightbox && !l.matches(".feature-media"));
      images = vignettes.length ? vignettes.map(depuisVignette) : groupe.map(depuisLien);
      prev.hidden = next.hidden = images.length < 2;
      show(vignettes.length ? vignettes.findIndex((b) => b.getAttribute("aria-pressed") === "true") : groupe.indexOf(a));
      box.showModal();
    })
  );
  box.querySelector(".lb-close").addEventListener("click", () => box.close());
  prev.addEventListener("click", () => show(current - 1));
  next.addEventListener("click", () => show(current + 1));
  box.addEventListener("click", (e) => { if (e.target === box) box.close(); }); // clic sur le fond
  box.addEventListener("keydown", (e) => {
    if (e.key === "ArrowLeft") show(current - 1);
    if (e.key === "ArrowRight") show(current + 1);
  });
  let startX = null;
  box.addEventListener("touchstart", (e) => (startX = e.touches[0].clientX), { passive: true });
  box.addEventListener("touchend", (e) => {
    if (startX === null) return;
    const dx = e.changedTouches[0].clientX - startX;
    if (Math.abs(dx) > 40) show(current + (dx < 0 ? 1 : -1));
    startX = null;
  });
}

// Boutons qui ouvrent une fenêtre de texte (« En savoir plus sur moi »)
document.querySelectorAll("[data-fenetre]").forEach((bouton) => {
  const fenetre = document.getElementById(bouton.dataset.fenetre);
  bouton.addEventListener("click", () => fenetre.showModal());
  // Safari : clic à côté de la fenêtre pour la fermer (ailleurs, closedby="any" s'en charge)
  if (!("closedBy" in HTMLDialogElement.prototype)) {
    fenetre.addEventListener("click", (e) => {
      const r = fenetre.getBoundingClientRect();
      const dedans = e.clientX >= r.left && e.clientX <= r.right && e.clientY >= r.top && e.clientY <= r.bottom;
      if (e.target === fenetre && !dedans) fenetre.close();
    });
  }
});
