/**
 * COMPTE DE DÉMONSTRATION : pour présenter le portail sans compte Microsoft.
 *
 *   VITE_DEMO_IDENTIFIANT / VITE_DEMO_MOT_DE_PASSE (fichier .env)
 *
 * Renseignés, la page de connexion les affiche en clair pour que l'on puisse entrer : ce
 * n'est PAS une protection (à réserver à une maquette sans données).
 *
 * Avec l'intégration par le serveur (VITE_POWERBI_SERVEUR=1, src/auth/serveur.js), c'est
 * le Worker qui vérifie l'identifiant et le mot de passe (ses secrets DEMO_…) : les laisser
 * vides ici, pour qu'ils n'apparaissent ni sur la page ni dans le code envoyé au navigateur.
 */
import { INTEGRATION_SERVEUR, fermerSessionServeur, ouvrirSessionServeur } from './serveur'

const env = import.meta.env
const IDENTIFIANT = env.VITE_DEMO_IDENTIFIANT ?? ''
const MOT_DE_PASSE = env.VITE_DEMO_MOT_DE_PASSE ?? ''

/** Paramètres de connexion du compte de démonstration, affichés sur la page de connexion. */
export const PARAMETRES_DEMO = { identifiant: IDENTIFIANT, motDePasse: MOT_DE_PASSE }
const CLE_SESSION = 'cap100-session-demo'

/** Paramètres affichés sur la page de connexion (maquette sans serveur) ? */
export const PARAMETRES_AFFICHES = Boolean(IDENTIFIANT && MOT_DE_PASSE)

/** Accès de démonstration proposé sur la page de connexion ? */
export const DEMO_ACTIVE = PARAMETRES_AFFICHES || INTEGRATION_SERVEUR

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
 * Vérifie l'identifiant et le mot de passe de démonstration (par le serveur avec
 * l'intégration par le serveur, sinon dans le navigateur).
 * @returns {Promise<object|null>} l'utilisateur de démonstration, ou null si refusé
 */
export const connexionDemo = async (identifiant, motDePasse) => {
  if (!DEMO_ACTIVE) return null
  const accepte = INTEGRATION_SERVEUR
    ? await ouvrirSessionServeur(identifiant, motDePasse)
    : identifiant.trim().toLowerCase() === IDENTIFIANT.toLowerCase() && motDePasse === MOT_DE_PASSE
  if (!accepte) return null
  try {
    sessionStorage.setItem(CLE_SESSION, '1')
  } catch {
    /* stockage indisponible : la session vaut jusqu'au rechargement */
  }
  return UTILISATEUR_DEMO
}

export const deconnexionDemo = () => {
  if (INTEGRATION_SERVEUR) fermerSessionServeur()
  try {
    sessionStorage.removeItem(CLE_SESSION)
  } catch {
    /* rien à retirer */
  }
}
