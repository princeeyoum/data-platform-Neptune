# Portail CAP100 : Neptune Holding Co.

Point d'entrée unique vers les tableaux de bord du Groupe (Neptune Oil, PSL, ABC Finance,
CTF, TITIMA SA, Maithé Food), aux couleurs de Neptune Holding Co.

Deux pages :

| Page | Adresse | Contenu |
| --- | --- | --- |
| Connexion | `/connexion` | Compte professionnel Microsoft (Entra ID) ; accès de démonstration |
| Accueil | `/` | Bandeau d'accueil, les entités, organisation du Groupe, favoris et récemment consultés (vides pour l'instant) |

## Lancer en local

Prérequis : Node.js 22.12 ou plus récent.

```powershell
npm install
copy .env.example .env
npm run dev
```

Le portail s'ouvre sur <http://localhost:3100>.

## Connexion

- **Compte Microsoft** : tous les utilisateurs se connectent avec leur compte professionnel.
  Le bouton reste grisé tant que `VITE_ENTRA_TENANT_ID` et `VITE_ENTRA_CLIENT_ID` sont vides
  dans `.env` : ces valeurs viennent de l'inscription d'application que la DSI crée dans
  Entra ID (type « Application monopage (SPA) », URI de redirection `https://<adresse du
  portail>/` et `http://localhost:3100/` pour le poste de développement).
- **Compte de démonstration** : identifiant et mot de passe dans `.env`
  (`VITE_DEMO_IDENTIFIANT`, `VITE_DEMO_MOT_DE_PASSE`). Il ne donne accès à aucune donnée.
  La page de connexion affiche ces paramètres en clair au-dessus du formulaire :
  **videz-les avant toute mise en ligne** (l'encadré et le formulaire disparaissent alors).
- **Langue** : bouton FR | EN en haut à droite (connexion et accueil), mémorisé dans le
  navigateur. Textes dans `src/i18n/fr.js` et `src/i18n/en.js` (mêmes clés).

## Organisation du code

```text
src/
  index.jsx              point d'entrée (police, charte, traductions, application)
  App.jsx                les deux pages et la redirection selon la connexion
  styles.css             charte Neptune Holding Co. : couleurs, police, règles communes
  pages/                 une page = un .jsx + son .css (Connexion, Accueil)
  composants/            éléments réutilisés : Icone, SelecteurLangue, Signature, Organigramme
  donnees/               le contenu métier, sans affichage
    entites.js           les entités du Groupe : nom, logo, couleur (dans l'ordre d'affichage)
    organisation.js      Direction Générale et directions de chaque entité
  auth/                  connexion : Microsoft (MSAL), démonstration, personne connectée
  hooks/                 logique React partagée (défilement figé sous un menu ou un panneau)
  i18n/                  traductions : fr.js et en.js, avec exactement les mêmes clés
  assets/                logos et photo
```

Règles suivies :

- **Aucun texte en dur dans les composants** : tout passe par `t('…')` et les dictionnaires.
- **Les données sont séparées de l'affichage** (`src/donnees/`) : ajouter une entité ou une
  direction ne touche à aucun composant.
- **Un composant = un fichier `.jsx` + son `.css`** ; les classes CSS portent le préfixe de
  leur composant (`cnx-`, `acc-`, `org-`, `langue-`).
- Imports depuis la racine : `src/…` (alias défini dans `vite.config.mjs`).

## Modifications courantes

| Pour… | Modifier |
| --- | --- |
| Ajouter une entité | une ligne dans `src/donnees/entites.js`, son logo dans `src/assets/entites/`, son activité dans `activites` (`src/i18n/fr.js` et `en.js`) |
| Renseigner les directions d'une entité | une entrée dans `ORGANISATION` (`src/donnees/organisation.js`), le nom de chaque direction dans `organisation.directions` des deux dictionnaires |
| Changer un texte | `src/i18n/fr.js` et `src/i18n/en.js` (même clé dans les deux) |
| Ajouter un pictogramme | ses tracés dans `TRACES` (`src/composants/Icone.jsx`), puis `<Icone nom="…" />` |
| Changer une couleur de la charte | les variables en tête de `src/styles.css` |

## Vérifier avant un commit

```powershell
npm run lint
npm run build
```

## Note technique

`package.json` fixe Rollup en 4.63.3 (`overrides`) : sur ce poste, la stratégie de
contrôle des applications bloque le binaire natif des versions plus récentes.
