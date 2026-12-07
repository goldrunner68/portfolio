# Portfolio — Kamel Lekcir

Portfolio d'infographiste print & digital : impression 3D, vidéos, affiches et graphisme, livre photo noir & blanc, projets web, parcours et compétences.

Site statique en HTML / CSS / JavaScript, sans dépendance ni étape de build, hébergé sur **GitHub Pages**.

## Organisation

| Chemin | Contenu |
|--------|---------|
| `index.html` | Tout le contenu de la page (textes, sections, liens) |
| `style.css` | L'apparence : couleurs, mise en page, thème clair/sombre, mobile |
| `script.js` | Thème, menu mobile, livre photo, variantes d'affiches, comparateur avant/après, vidéos YouTube au clic, animations |
| `images/3d/` | Photos des modèles imprimés en 3D (MakerWorld) |
| `images/affiches/` | Affiches, étiquette, logos, publicité revisitée |
| `images/livre-nb/` | Pages du livre photo noir & blanc (+ `mini/` pour les miniatures) |
| `images/projets/` | Captures des sites web |
| `images/logo-ampoule.png`, `favicon.png`, `apple-touch-icon.png` | Logo et icônes du site |

## Ajouter une réalisation

- **Une affiche ou un visuel** : copier un bloc `<article class="feature">` dans la section `#affiches` d'`index.html`, puis changer l'image et le texte. Ajouter `feature-reverse` à la classe pour placer l'image à droite.
- **Un modèle 3D** : copier un bloc `<article class="card">` dans la section `#impression-3d`.
- **Une vidéo YouTube** : copier un bloc `<figure class="video">` dans la section `#videos` et remplacer l'identifiant de la vidéo (`data-youtube` et l'adresse de la miniature).

Les images sont à exporter en JPEG, autour de 1400 px de large maximum, pour garder un site rapide.

## Voir le site en local

Ouvrir un terminal dans ce dossier et lancer :

```powershell
python -m http.server 8000
```

puis aller sur <http://localhost:8000>.

## Mise en ligne sur GitHub Pages

1. Créer un dépôt **public** vide sur GitHub (sans README), par exemple `ton-pseudo.github.io` pour avoir l'adresse `https://ton-pseudo.github.io/`.
   Avec un autre nom (ex. `portfolio`), le site sera à `https://ton-pseudo.github.io/portfolio/`.
2. Relier ce dossier au dépôt et envoyer les fichiers :
   ```powershell
   git remote add origin https://github.com/ton-pseudo/NOM-DU-DEPOT.git
   ```
   ```powershell
   git push -u origin main
   ```
3. Sur GitHub : **Settings → Pages → Build and deployment** → Source : **Deploy from a branch**, Branch : **main** / **(root)** → **Save**.
4. Après une ou deux minutes, le site est en ligne à l'adresse affichée sur cette page.

Chaque nouveau `git push` met le site à jour automatiquement.

## Droits

Les fan arts et exercices de formation présentés (Indiana Jones, The Joke, Suzie et les Suzettes, Armani « Attitude »…) sont des créations personnelles non officielles, sans but commercial. Les marques, personnages, photos et logos cités appartiennent à leurs propriétaires respectifs.
