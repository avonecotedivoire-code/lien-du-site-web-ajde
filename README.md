# lien-du-site-web-ajde

Fichiers de travail du site de l'AJDE (Association des Jeunes Dames Entreprenantes) : https://ajde-site-amber.vercel.app

## Contenu

### `site-en-ligne/`
**La version en ligne du site**, telle que déployée sur Vercel (projet « ajde-site », déploiement de production `dpl_8XAVDNQHZ9y19t9VFc2aSNzctzdW` du 20 décembre 2026), copiée le 23 décembre 2026. C'est elle qui sert de référence.

- `index.html`, `404.html` et les pages `blog/`, `activites/`, `devenir-membre/`, `soutenir-ajde/`, `presidente/`, `contact/`, `femcash-express/`.
- `ajde-ameliorations.js` et `ajde-pied.js` : les scripts ajoutés à la copie du site Framer.
- `api/assistant.js` : la fonction de l'assistant FEMCASH EXPRESS. Ses clés (`GEMINI_API_KEY`, `ANTHROPIC_API_KEY`) sont réglées dans Vercel, elles ne sont pas dans ce dépôt.
- `framerusercontent.com-mirror/`, `framer.com-mirror/`, `fonts.gstatic.com-mirror/` : les fichiers de Framer copiés (scripts, images, polices).
- `package.json`, `.vercelignore` : réglages du projet Vercel.

Si le site est modifié en ligne, ce dossier doit être mis à jour : le site en ligne reste la version qui fait foi.

### Anciens fichiers de travail

Les deux dossiers suivants datent du 19 décembre 2026, avant la mise en ligne, et sont dépassés.

### `refonte-devenir-membre/`
Première version de la refonte « Devenir membre », préparée et testée mais pas mise en ligne telle quelle.

- `index.html` : copie de l'accueil (site Framer copié et hébergé sur Vercel), avec le script `ajde-membre.js` en plus.
- `ajde-membre.js` : changements de l'accueil (photo du haut, photo de « Qui sommes nous », bouton « Devenir membre », photos qui défilent sans arrêt, FAQ, liste de diffusion).
- `ajde-ameliorations.js` : script existant du site, avec le bloc de la présidente désactivé et la nouvelle page ajoutée aux liens.
- `devenir-membre/index.html` : page « Devenir membre » (adhésion à 25 000 FCFA / an, ce qui est inclus, qui sont nos membres, étapes, FAQ).
- `img/qui-sommes-nous.jpg` : photo de groupe pour « Qui sommes nous ».
- `apercus/` : captures d'écran des tests.

### `apercu-accueil/`
Premier aperçu d'une nouvelle page d'accueil, inspiré de abidjanaisesintech.ci. Il n'a pas été retenu : l'AJDE a préféré garder le design actuel.
