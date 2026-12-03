# Portail CAP100 : Neptune Holding Co.

Point d'entrée unique vers les tableaux de bord du Groupe (Neptune Oil, PSL, ABC Finance,
CTF, TITIMA SA, Maithé Food), aux couleurs de Neptune Holding Co.

Deux pages :

| Page | Adresse | Contenu |
| --- | --- | --- |
| Connexion | `/connexion` | Compte professionnel Microsoft (Entra ID) ; accès de démonstration |
| Accueil | `/` | Bandeau d'accueil, les 6 entités, favoris et récemment consultés (vides pour l'instant) |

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

## Fichiers

| Fichier | Rôle |
| --- | --- |
| `src/pages/Connexion.jsx` + `.css` | Page de connexion |
| `src/pages/Accueil.jsx` + `.css` | Page d'accueil |
| `src/auth/microsoft.js` | Connexion Microsoft (MSAL), chargée seulement si elle est configurée |
| `src/auth/demo.js` | Compte de démonstration |
| `src/auth/AuthContext.jsx` | Personne connectée, connexion et déconnexion |
| `src/entites.js` | Les 6 entités : nom, activité, logo, couleur |
| `src/styles.css` | Charte Neptune Holding Co. (couleurs, police Inter) |
| `src/assets/` | Logo Neptune Holding Co. et logos des entités |

## Note technique

`package.json` fixe Rollup en 4.63.3 (`overrides`) : sur ce poste, la stratégie de
contrôle des applications bloque le binaire natif des versions plus récentes.
