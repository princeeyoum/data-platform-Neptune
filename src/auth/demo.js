/**
 * COMPTE DE DÉMONSTRATION : pour présenter le portail sans compte Microsoft.
 *
 *   VITE_DEMO_IDENTIFIANT / VITE_DEMO_MOT_DE_PASSE (fichier .env)
 *
 * Laissés vides, ils retirent l'accès de démonstration de la page de connexion.
 * Ce n'est PAS une protection : la page de connexion les affiche en clair pour que l'on
 * puisse entrer. Le compte ne donne accès à aucune donnée ; il doit être retiré avant
 * toute mise en ligne.
 */
const env = import.meta.env
const IDENTIFIANT = env.VITE_DEMO_IDENTIFIANT ?? ''
const MOT_DE_PASSE = env.VITE_DEMO_MOT_DE_PASSE ?? ''

/** Paramètres de connexion du compte de démonstration, affichés sur la page de connexion. */
export const PARAMETRES_DEMO = { identifiant: IDENTIFIANT, motDePasse: MOT_DE_PASSE }
const CLE_SESSION = 'cap100-session-demo'

/** Accès de démonstration proposé sur la page de connexion ? */
export const DEMO_ACTIVE = Boolean(IDENTIFIANT && MOT_DE_PASSE)

/** Valeur de `utilisateur.mode` pour le compte de démonstration. */
export const MODE_DEMO = 'demo'

// Le nom affiché est traduit par l'accueil (accueil.compteDemo, accueil.modeDemo)
const UTILISATEUR_DEMO = { mode: MODE_DEMO }

/** Session de démonstration ouverte dans cet onglet, ou null. */
export const sessionDemo = () => {
  if (!DEMO_ACTIVE) return null
  try {
    return sessionStorage.getItem(CLE_SESSION) === '1' ? UTILISATEUR_DEMO : null
  } catch {
    return null
  }
}

/**
 * Vérifie l'identifiant et le mot de passe de démonstration.
 * @returns {object|null} l'utilisateur de démonstration, ou null si refusé
 */
export const connexionDemo = (identifiant, motDePasse) => {
  if (!DEMO_ACTIVE) return null
  if (identifiant.trim().toLowerCase() !== IDENTIFIANT.toLowerCase() || motDePasse !== MOT_DE_PASSE)
    return null
  try {
    sessionStorage.setItem(CLE_SESSION, '1')
  } catch {
    /* stockage indisponible : la session vaut jusqu'au rechargement */
  }
  return UTILISATEUR_DEMO
}

export const deconnexionDemo = () => {
  try {
    sessionStorage.removeItem(CLE_SESSION)
  } catch {
    /* rien à retirer */
  }
}
