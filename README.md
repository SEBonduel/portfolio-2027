# Portfolio 2027

Mon portfolio de développeur web. Il existe en deux versions, au choix dès l'arrivée sur le site.

- **L'essentiel** est une page classique avec le parcours, les projets, les compétences et un formulaire de contact.
- **L'aventure** est un petit monde 3D où l'on pilote un robot, Bip, d'île en île pour découvrir le même contenu en jouant.

En ligne sur [sebastiendemange.netlify.app](https://sebastiendemange.netlify.app).

![Aperçu du site](public/og.jpg)

## Avec quoi c'est fait

Du JavaScript sans framework, [Vite](https://vite.dev) pour le build et [Three.js](https://threejs.org) pour la 3D. C'est la seule bibliothèque embarquée dans le navigateur. Le routeur, la traduction, les collisions, la caméra et les mini-jeux sont écrits à la main.

Quelques choix que j'assume.

- Tout le contenu vit dans `src/data.js`. La page classique, le monde 3D et le CV lisent ce fichier, donc je ne modifie un projet qu'à un seul endroit.
- La 3D n'est téléchargée que sur l'accueil et dans le monde. La page classique pèse une trentaine de kilo-octets de JavaScript.
- Le site est en français et en anglais, chaque texte porte ses deux versions côte à côte.
- Les sons du jeu sont synthétisés avec Web Audio, il n'y a aucun fichier audio.
- Pas de cookie ni d'outil de statistiques. La progression du jeu, la langue et le thème restent dans le `localStorage` du visiteur.
- Le CV est une page HTML au format A4, exportée en PDF.

La page [Comment ce site est fait](https://sebastiendemange.netlify.app/#/coulisses) détaille tout ça, scores Lighthouse compris.

## Lancer le projet

Il faut Node 20 ou plus récent.

```bash
npm install
npm run dev
```

Le site tourne ensuite sur `http://localhost:5173`.

```bash
npm run build     # génère le dossier dist
npm run preview   # sert le build en local
```

## Organisation

```
index.html          accueil, page classique, coulisses et monde 3D
cv.html             le CV
src/
  data.js           tout le contenu, en français et en anglais
  main.js           routeur et changement de vue
  classic.js        page classique
  making.js         page des coulisses
  landing.js        scène 3D de l'accueil
  cv.js             rendu du CV
  i18n.js           choix de la langue
  theme.js          mode sombre
  world/            le jeu (niveau, robot, défis, sons, badge)
scripts/
  pdf.mjs           exporte le CV en PDF
  qr.mjs            génère le QR code du CV
public/             images, captures des projets et PDF du CV
```

## Mettre à jour le CV

Le CV se modifie dans `src/data.js`, comme le reste. Pour régénérer les deux PDF, il faut Playwright (`npm i -D playwright` puis `npx playwright install chromium`) et le serveur de développement lancé sur le port 5183.

```bash
npm run dev -- --port 5183
node scripts/pdf.mjs public
```

## Déploiement

Netlify reconstruit et publie le site à chaque envoi sur `main`. Le formulaire de contact passe par Netlify Forms, il n'y a pas de serveur à maintenir.

## Réutilisation

Le code est là pour être lu. Vous pouvez vous en inspirer, mais merci de ne pas reprendre mes textes, ma photo ni mon CV.
