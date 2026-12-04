# Portail CAP100 : Neptune Holding Co.

Point d'entrée unique vers les tableaux de bord du Groupe (Neptune Oil, PSL, ABC Finance,
CTF, TITIMA SA, Maithé Food), aux couleurs de Neptune Holding Co.

| Page                | Adresse                                  | Contenu                                                                                                                                                              |
| ------------------- | ---------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Connexion           | `/connexion`                             | Compte professionnel Microsoft (Entra ID) ; accès de démonstration                                                                                                   |
| Accueil             | `/`                                      | Bandeau d'accueil, puis les entités du Groupe (accès à leur espace)                                                                                                  |
| Organisation        | `/organisation/<entite>`                 | Le PDG, les entités, les directions de l'entité choisie (chacune ouvre ses tableaux de bord)                                                                         |
| Espace d'une entité | `/entite/<entite>`                       | 1. Les directions de l'entité                                                                                                                                        |
|                     | `/entite/<entite>/<direction>`           | 2. Les tableaux de bord de la direction, par ordre alphabétique, avec une recherche sur leur nom en français ou en anglais (`ensemble` : vue d'ensemble de l'entité) |
|                     | `/entite/<entite>/<direction>/<tableau>` | 3. Le tableau de bord Power BI sur toute la page (plein écran possible)                                                                                              |

L'organisation et l'espace d'une entité ont la même barre : « Retour » (à l'étape
précédente), langue, clair / sombre et menu du compte ; le fil d'Ariane, dessous, mène à
n'importe quelle étape. Sur toutes les pages, le menu du compte (l'avatar, en haut à
droite) permet de se déconnecter.

Navigation : chaque changement de page se fait en fondu enchaîné (View Transitions du
navigateur) ; une nouvelle page s'ouvre en haut, et le bouton ou geste « retour » rend la
page précédente à la hauteur où on l'avait laissée.

## Lancer en local

Prérequis : Node.js 22.12 ou plus récent.

```powershell
npm install
copy .env.example .env
npm run dev
```

Le portail s'ouvre sur <http://localhost:3100>.

## Connexion

- **Compte Microsoft** : tous les utilisateurs se connectent avec leurs identifiants
  Microsoft (ceux d'Outlook et de Teams). L'adresse e-mail se saisit sur le portail ; le mot
  de passe, à l'étape suivante, sur la page sécurisée de Microsoft (adresse déjà remplie,
  double vérification comprise) : le portail ne voit jamais le mot de passe. La DSI peut
  mettre cette page aux couleurs du Groupe (« Personnalisation de la marque de
  l'entreprise » dans Entra ID). Le formulaire reste grisé tant que `VITE_ENTRA_TENANT_ID` et `VITE_ENTRA_CLIENT_ID` sont vides
  dans `.env` : ces valeurs viennent de l'inscription d'application que la DSI crée dans
  Entra ID (type « Application monopage (SPA) », URI de redirection `https://<adresse du
portail>/` et `http://localhost:3100/` pour le poste de développement).
- **Compte de démonstration** : identifiant et mot de passe dans `.env`
  (`VITE_DEMO_IDENTIFIANT`, `VITE_DEMO_MOT_DE_PASSE`). Il ne donne accès à aucune donnée.
  La page de connexion les affiche en clair dans le volet « Compte de démonstration », replié
  sous la connexion Microsoft : **videz-les avant toute mise en ligne** (le volet disparaît
  alors).
- **Langue** : le portail s'ouvre toujours en français. Le bouton FR | EN, en haut à droite
  de chaque page, passe en anglais pour la session (le choix tient au rechargement de la
  page, pas à une nouvelle visite). Textes dans `src/i18n/fr.js` et `src/i18n/en.js`
  (mêmes clés).

## Tableaux de bord Power BI

Une entité a des directions (`src/donnees/organisation.js`), une direction a des tableaux de
bord (`src/donnees/rapports.js`). Un tableau de bord sans direction concerne toute l'entité :
il est rangé sous « Vue d'ensemble ».

Intégration « pour votre organisation » (_user owns data_) : chaque rapport est affiché avec
le jeton Microsoft de la personne connectée, donc avec **ses** droits Power BI (accès à
l'espace de travail ou à l'application, sécurité par ligne). Aucun compte technique, aucun
serveur : le portail reste une application web statique.

**Ébauche prête à recevoir les vraies informations.** Rien d'autre que ces deux fichiers
n'est à modifier :

| Information                                                         | Où la déposer                                                               |
| ------------------------------------------------------------------- | --------------------------------------------------------------------------- |
| Identifiants Entra ID (annuaire, application)                       | `.env` : `VITE_ENTRA_TENANT_ID`, `VITE_ENTRA_CLIENT_ID`                     |
| Identifiants de chaque tableau de bord (espace de travail, rapport) | `src/donnees/rapports.js` : `espace`, `rapport` (et le titre, la direction) |

**Rapports réels :** Maithé Food (quatre tableaux de bord). L'entité n'a pas encore de
directions : son espace présente directement ses tableaux de bord, avec sous chaque titre
le public visé (champ `public`).

**Maquette :** en attendant les vraies informations, les directions des autres entités que
Neptune Oil et Maithé Food sont fictives (`organisation.js`), et chaque direction a un
tableau de bord fictif (`fictif(…)` dans `rapports.js`), en plus d'une « Synthèse » par
entité. Aucun n'a
d'identifiants : le portail les affiche « Bientôt disponible ». Les identifiants se lisent dans l'adresse du rapport ouvert dans Power BI :
`app.powerbi.com/groups/<espace>/reports/<rapport>`.

À demander à la DSI, en plus de l'inscription d'application :

1. Autorisations déléguées **Power BI Service** : `Report.Read.All`, avec le consentement
   administrateur.
2. Réglage du locataire Power BI « Intégrer du contenu dans des applications » activé pour
   les utilisateurs concernés.
3. Licences : Power BI Pro pour chaque utilisateur, ou rapports hébergés sur une capacité
   Fabric F64 ou supérieure.

Le compte de démonstration n'a pas de jeton Power BI : il voit les tableaux de bord listés,
avec une invitation à se connecter avec Microsoft.

**Prototype : liens d'intégration.** En attendant l'inscription d'application, un tableau
de bord peut être relié par le champ `lien` de `rapports.js` : l'adresse que donne Power BI
dans Fichier › Incorporer le rapport › **Site web ou portail** (chaque personne se connecte à
Power BI dans le cadre du rapport et le voit avec ses droits). Le lien « Publier sur le
web » marche aussi, mais rend le rapport public : jamais pour des données confidentielles.
Un lien s'affiche pour tous, compte de démonstration compris.

### Prototype Cloudflare : rapports affichés par le Worker (compte technique)

Pour faire valider le prototype sans que chacun ait à se connecter à Power BI : le Worker
Cloudflare (`worker/index.js`) affiche les rapports avec un **compte technique**
(intégration « pour vos clients »). Les visiteurs n'ont besoin ni de compte Power BI ni de
licence, les données ne sont pas publiques, et sur téléphone tenu en hauteur le rapport
prend sa **disposition téléphone** (à concevoir dans Power BI Desktop : Affichage ›
Disposition mobile, page par page).

Fonctionnement :

- la session de démonstration est vérifiée **par le Worker** (identifiant et mot de passe
  en secrets, jamais dans le code envoyé au navigateur) ; il pose un cookie de session
  signé, valable 12 heures ;
- avec ce cookie, le portail demande au Worker un jeton d'intégration pour un rapport ; le
  Worker n'en délivre que pour les rapports du catalogue (`rapports.js`, `espace` et
  `rapport` renseignés) ;
- `npm run deploiement:serveur` (au lieu de `npm run deploiement`) construit le portail en mode `prototype` : le fichier local
  `.env.prototype` (non publié) active ce mode (`VITE_POWERBI_SERVEUR=1`) et vide les
  paramètres de démonstration, qui ne s'affichent donc plus sur la page de connexion.

**À mettre en place une fois** (DSI ou administrateur Power BI selon les droits) :

1. **Inscription d'application** dans Entra ID (« Inscriptions d'applications › Nouvelle
   inscription », sans URI de redirection), puis **Certificats et secrets › Nouveau secret
   client**. Noter l'ID d'annuaire (locataire), l'ID d'application (client) et la valeur du
   secret. Aucune autorisation d'API n'est à ajouter.
2. **Groupe de sécurité** Entra ID contenant cette application.
3. Portail d'administration Power BI (Fabric) › Paramètres du locataire › **« Les principaux
   de service peuvent appeler les API publiques Fabric »** activé pour ce groupe (et
   **« Intégrer du contenu dans des applications »** activé).
4. Espace de travail des rapports › Gérer l'accès : ajouter l'application comme **Membre**
   (ou Contributeur).
5. **Capacité** : l'espace de travail doit être sur une capacité Fabric (F), Premium (P) ou
   Embedded (A). Sans capacité, Power BI ne délivre que quelques jetons d'essai.
6. Secrets du Worker, depuis ce dossier (chaque commande demande la valeur) :

   ```powershell
   npx wrangler@4 secret put PBI_TENANT_ID
   npx wrangler@4 secret put PBI_CLIENT_ID
   npx wrangler@4 secret put PBI_CLIENT_SECRET
   npx wrangler@4 secret put DEMO_IDENTIFIANT
   npx wrangler@4 secret put DEMO_MOT_DE_PASSE
   node -e "console.log(require('crypto').randomBytes(32).toString('hex'))" | npx wrangler@4 secret put SESSION_SECRET
   ```

7. `npm run deploiement:serveur`.

Le secret client expire (6 à 24 mois selon le choix) : le renouveler dans Entra ID, puis
`npx wrangler@4 secret put PBI_CLIENT_SECRET`. Un rapport avec sécurité par ligne
demanderait d'indiquer une identité dans le jeton (non prévu dans le prototype).

En production, dans l'environnement Microsoft du Groupe, on revient à l'intégration « pour
votre organisation » ci-dessus (chacun avec ses droits) : le lecteur Power BI du portail
gère les deux, et la disposition téléphone dans les deux cas.

Essai en local : `.dev.vars` (modèle `.dev.vars.example`), puis `npm run serveur` (portail
et Worker sur <http://localhost:8787>). Sur ce poste, la stratégie de contrôle des
applications bloque le serveur local de Cloudflare.

## Organisation du code

```text
src/
  index.jsx              point d'entrée (police, charte, traductions, application)
  App.jsx                les pages (routeur), la redirection selon la connexion, la position
                         de défilement rendue au retour
  styles.css             charte Neptune Holding Co. : couleurs, police, règles communes,
                         fond des pages (.fond-portail), couleurs du thème sombre
  theme.js               thème clair / sombre : choix mémorisé, sinon celui du système
  pages/                 une page = un .jsx + son .css (Connexion, Accueil, Organisation,
                         EspaceEntite)
  composants/            éléments réutilisés : BarrePage (barre et fil d'Ariane des pages du
                         parcours), MenuCompte (identité, déconnexion), Icone,
                         SelecteurLangue, BasculeTheme, Signature, RapportPowerBI (chargé à
                         la demande), RapportLien (lien d'intégration, prototype) et
                         EtatsRapport (chargement, messages), MosaiqueGroupe
                         (vitrine de la page de connexion), LignesDeFlux (lignes du fond)
  donnees/               le contenu métier, sans affichage
    entites.js           les entités du Groupe : nom, logo, couleur (dans l'ordre d'affichage)
    organisation.js      référentiel des directions, Direction Générale et directions de chaque entité
    rapports.js          catalogue des tableaux de bord Power BI, par entité et direction
  auth/                  connexion : Microsoft (MSAL, jeton Power BI), démonstration,
                         personne connectée, session et jetons du Worker (serveur.js)
  hooks/                 logique React partagée : tiroir (menu de l'accueil) et défilement figé
  i18n/                  traductions : fr.js et en.js, avec exactement les mêmes clés
  assets/                logos du Groupe et des entités
worker/
  index.js               Worker Cloudflare du prototype : session de démonstration et jetons
                         d'intégration Power BI (compte technique)
```

Règles suivies :

- **Aucun texte en dur dans les composants** : tout passe par `t('…')` et les dictionnaires.
- **Les données sont séparées de l'affichage** (`src/donnees/`) : ajouter une entité ou une
  direction ne touche à aucun composant.
- **Un composant = un fichier `.jsx` + son `.css`** ; les classes CSS portent le préfixe de
  leur composant (`cnx-`, `acc-`, `org-`, `esp-`, `barre-`, `compte-`, `pbi-`, `mos-`,
  `langue-`, `theme-`).
- **Navigation fluide** : les liens internes portent `viewTransition` (fondu enchaîné) ;
  les effets de survol qui déplacent un élément sont réservés aux écrans à souris
  (`@media (hover: hover)`), le toucher a son propre retour (`:active`).
- **Thème clair / sombre** : les couleurs passent par les variables de `src/styles.css`,
  redéfinies pour `[data-theme='sombre']`. Une couleur écrite en dur dans une page a sa
  variante sombre (bloc « Thème sombre » en fin de feuille). Texte aux couleurs d'une entité
  ou d'une direction : `var(--c-texte)` / `var(--d-texte)`, éclaircis en sombre.
- Imports depuis la racine : `src/…` (alias défini dans `vite.config.mjs`).

## Modifications courantes

| Pour…                                  | Modifier                                                                                                                                                                                                  |
| -------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Ajouter une entité                     | une ligne dans `src/donnees/entites.js`, son logo dans `src/assets/entites/`, son activité dans `activites` (`src/i18n/fr.js` et `en.js`)                                                                 |
| Renseigner les directions d'une entité | leurs clés dans `ORGANISATION` (`src/donnees/organisation.js`) ; une direction nouvelle s'ajoute aussi au référentiel `DIRECTIONS` (sigle, couleur) et à `organisation.directions` des deux dictionnaires |
| Relier ou ajouter un tableau de bord   | une ligne dans `RAPPORTS` (`src/donnees/rapports.js`) : entité, direction, titre, identifiants Power BI                                                                                                   |
| Changer un texte                       | `src/i18n/fr.js` et `src/i18n/en.js` (même clé dans les deux)                                                                                                                                             |
| Ajouter un pictogramme                 | ses tracés dans `TRACES` (`src/composants/Icone.jsx`), puis `<Icone nom="…" />`                                                                                                                           |
| Changer une couleur de la charte       | les variables en tête de `src/styles.css`, et leur valeur sombre juste en dessous                                                                                                                         |
| Changer le favicon                     | `public/favicon.svg`, puis le même dessin dans `scripts/favicons.ps1`, à lancer pour régénérer les PNG et l'ICO                                                                                           |

## Mise en ligne de la maquette (Cloudflare)

La maquette est publiée sur Cloudflare (fichiers statiques d'un Worker « portail-cap100 »,
voir `wrangler.jsonc`), à l'adresse `workers.dev` du compte Cloudflare.

**Mise à jour automatique.** Le Worker est relié à ce dépôt GitHub (Workers Builds) :
chaque push sur `main` reconstruit et republie la maquette en une à deux minutes. Le suivi
des builds se trouve dans le tableau de bord Cloudflare : Workers & Pages › portail-cap100 ›
Deployments. Réglages (Settings › Build) :

| Réglage                 | Valeur                                                |
| ----------------------- | ----------------------------------------------------- |
| Branche                 | `main`                                                |
| Commande de build       | `npm run build`                                       |
| Commande de déploiement | `npx wrangler deploy`                                 |
| Variables de build      | `VITE_POWERBI_SERVEUR=1` (prototype ; voir plus haut) |

Le `.env` n'étant pas dans le dépôt, les variables du build se renseignent dans ces
réglages ; la version de Node vient de `.nvmrc`.

**Publication manuelle** (dépannage), depuis un poste : `npm run deploiement`. La première
fois, `npx wrangler@4 login` ouvre la connexion Cloudflare dans le navigateur ; le build
reprend alors le `.env` du poste.

Le site n'est pas référencé par les moteurs de recherche (`public/robots.txt`,
`public/_headers`).

La production se fera dans l'environnement Microsoft du Groupe, pas sur Cloudflare.

## Vérifier avant un commit

```powershell
npm run lint
npm run build
```

## Note technique

`package.json` fixe Rollup en 4.63.3 (`overrides`) : sur ce poste, la stratégie de
contrôle des applications bloque le binaire natif des versions plus récentes.
