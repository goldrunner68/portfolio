# Portfolio — Kamel LEKCIR

Portfolio d'infographiste print & digital : impression 3D, vidéos, affiches et graphisme, livre photo noir & blanc, projets web, parcours et compétences.

Site statique en HTML / CSS / JavaScript, sans dépendance ni étape de build, hébergé sur **GitHub Pages** : <https://goldrunner68.github.io/portfolio/>

## Organisation

| Chemin | Contenu |
|--------|---------|
| `index.html` | Tout le contenu de la page (textes, sections, liens) |
| `crt-overlay.html`, `4d-pinball.html` | Pages de Player CRT Overlay et de 4D Pinball (présentation, test fermé, questions) |
| `plan-du-site.html`, `sitemap.xml` | Plan du site pour les visiteurs (lien en pied de page) et pour Google. À compléter à chaque nouvelle page |
| `mentions-legales.html` | Éditeur, hébergeur, données personnelles et droits (texte validé par Kamel le 31/12/2026) |
| `style.css` | L'apparence commune à toutes les pages : couleurs, mise en page, thème clair/sombre, mobile |
| `accueil.css` | Styles propres à l'accueil : avatar, écrans qui défilent de gauche à droite (ordinateur), flèches, suivi des sections |
| `bon-a-tirer.css` | Design « Bon à tirer » commun à toutes les pages (police, encres cyan/magenta/jaune, traits de coupe, fond perdu), chargé après `style.css` et `accueil.css` |
| `bon-a-tirer-accueil.css`, `bon-a-tirer-pages.css` | La suite du design : l'accueil sur ordinateur, et les pages CRT Overlay et 4D Pinball |
| `fonts/` | Police Archivo hébergée dans le site (aucun appel à Google) et sa licence libre `OFL.txt` |
| `script.js` | Thème, menu mobile, livre photo, variantes d'affiches, comparateur avant/après, vidéos YouTube au clic, animations |
| `js/accueil-avatar.js`, `js/avatar.js`, `js/mains.js` | Avatar dessiné qui salue à l'accueil (dessin repris du projet Pièce virtuelle). Sur ordinateur, une fois par visite : il tire le texte par le R, puis redresse la lettre ; un clic, une touche ou la molette passe à la fin |
| `js/navigation.js` | Ordinateur : passage d'un écran à l'autre (molette, clavier, flèches rondes, suivi des sections) |
| `images/3d/` | Photos des modèles imprimés en 3D (MakerWorld) |
| `images/affiches/` | Affiches, étiquette, logos, publicité revisitée |
| `images/livre-nb/` | Pages du livre photo noir & blanc (+ `mini/` pour les miniatures) |
| `images/projets/` | Captures des sites web et de Pièce virtuelle |
| `images/anciens/` | Anciens projets mis en situation |
| `images/4d-pinball/`, `images/videos/` | Images du jeu 4D Pinball et miniature de sa vidéo |
| `images/mbdg-dev_horizontal_fond-clair.svg`, `mbdg-dev_horizontal_fond-sombre.svg` | Logo MBDG (en-tête, carte du contact), copié de `MBDG logo/logo/svg/` : ne pas redessiner |
| `images/favicon.png`, `apple-touch-icon.png` | Icônes du site |

## Règle pour modifier le site

Pour toute modification HTML, CSS ou JavaScript, **toujours utiliser le plugin `modern-web-guidance`** (guide de l'équipe Chrome de Google) : consulter ses conseils avant d'écrire le code, puis vérifier le résultat (décision de Kamel, 23/12/2026). Choix gardés malgré le guide : thème sombre par défaut.

Pour la mise en page et les visuels, suivre aussi les skills `design-soigne`, `mise-en-page-web` et `choisir-couleurs` (`creer-logo` pour un logo) (décision de Kamel, 31/12/2026). L'identité actuelle du site, déjà validée, reste.

## Sections de l'accueil

Sur ordinateur (au moins 1081 × 560 px), chaque section occupe un écran et on avance de gauche à droite. Une section longue porte la classe `decoupe` et contient plusieurs blocs `<div class="ecran">` : un bloc = un écran. Sur téléphone et tablette, la page reste verticale. Tous les écrans partagent le même **cadre de composition invisible** (largeur `--cl`, hauteur `--ch`, proportions du nombre d'or, réglés dans `accueil.css`) : le contenu va d'un bord à l'autre et les titres sont au même endroit. Pour afficher ce cadre, ajouter la classe `voir-cadre` à `<body>`. Le suivi des sections se construit tout seul à partir des `<section>` de la page.

Sur ordinateur, le changement d'écran imite une feuille qui arrive du côté où l'on va et se pose sur le tas : mouvement et durée à la fin d'`accueil.css` (`cote-pose`, `--duree`), déclenchement dans `aller()` de `js/navigation.js`. Sans effet si le visiteur a demandé moins d'animations.

## Ajouter une réalisation

- **Une vidéo ou un modèle 3D** : dans `#videos` ou `#impression-3d`, ajouter une vignette (`<button>` dans `.variants`) et sa fiche (`<div data-fiche inert>`), dans le même ordre. Les fiches sont superposées : la place ne change pas d'un texte à l'autre. Pour une vidéo, `data-video` est l'identifiant YouTube.
- **Une affiche ou un visuel** : copier un bloc `<div class="ecran">` avec son `<article class="feature">` dans la section `#affiches` d'`index.html`, puis changer l'identifiant, l'image et le texte, et ajouter sa vignette dans la liste `sommaire`. Ajouter `feature-reverse` à la classe pour placer l'image à droite : les images alternent droite/gauche d'un écran à l'autre (zigzag), garder cette alternance. `feature-large` donne une grande image en largeur ; `data-variants` active les vignettes qui changent l'image et sa légende.
- **Les étapes d'une création** : voir la fiche `#g-indiana` : une vignette par étape dans `variants variants-etapes`, avec sa légende dans `data-legende`.
- **Un modèle 3D** : copier un bloc `<article class="card">` dans la section `#impression-3d`.
- **Une vidéo YouTube** : copier un bloc `<figure class="video">` dans la section `#videos` et remplacer l'identifiant de la vidéo (`data-youtube` et l'adresse de la miniature).
- **L'adresse mail** ne doit jamais être écrite en clair dans les pages (robots à spam) : elle est codée dans `data-mail` (adresse à l'envers, puis base64) et `script.js` l'affiche au clic.
- **`images/partage.jpg`** : image montrée quand on partage le lien de l'accueil (1200 × 630).

Les images sont à exporter en JPEG, autour de 1400 px de large maximum, pour garder un site rapide.

## Voir le site en local

Ouvrir un terminal dans ce dossier et lancer :

```powershell
python -m http.server 8000
```

puis aller sur <http://localhost:8000>.

## Mise en ligne

Le site est publié depuis le dépôt <https://github.com/goldrunner68/portfolio> (branche `main`, dossier racine) à l'adresse :

**<https://goldrunner68.github.io/portfolio/>**

Pour publier une modification :

```powershell
git add -A
```
```powershell
git commit -m "Description de la modification"
```
```powershell
git push
```

GitHub Pages met le site à jour automatiquement une ou deux minutes après chaque `git push`.

## Droits

Les fan arts et exercices de formation présentés (Indiana Jones, The Joke, Suzie et les Suzettes, Armani « Attitude »…) sont des créations personnelles non officielles, sans but commercial. Les marques, personnages, photos et logos cités appartiennent à leurs propriétaires respectifs.
