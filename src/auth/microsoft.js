/**
 * CONNEXION MICROSOFT (Entra ID) : le compte professionnel, celui d'Outlook et de Teams.
 *
 *   VITE_ENTRA_TENANT_ID   annuaire du Groupe
 *   VITE_ENTRA_CLIENT_ID   ID d'application (client) de l'inscription « Portail CAP100 »
 *
 * Déroulé : le bouton envoie vers Microsoft (redirection), qui revient sur l'accueil
 * du portail. Au démarrage, AVANT le premier affichage, `demarrerMicrosoft` termine ce
 * retour et récupère le compte. La double vérification (MFA) est appliquée par Microsoft.
 *
 * La bibliothèque MSAL n'est chargée que si la connexion Microsoft est configurée.
 */
const env = import.meta.env

const TENANT = env.VITE_ENTRA_TENANT_ID
const CLIENT = env.VITE_ENTRA_CLIENT_ID

/** Connexion Microsoft configurée (les deux identifiants sont renseignés) ? */
export const MICROSOFT_CONFIGURE = Boolean(TENANT && CLIENT)

/** Valeur de `utilisateur.mode` pour un compte Microsoft. */
export const MODE_MICROSOFT = 'microsoft'

/** Droits demandés à Microsoft : le profil de la personne (nom, adresse). */
const DROITS = ['User.Read']

let msal = null
let erreurDemarrage = null

const versUtilisateur = (compte) =>
  compte
    ? {
        nom: compte.name || compte.username,
        email: compte.username,
        mode: MODE_MICROSOFT,
      }
    : null

/**
 * À appeler une fois, avant le premier affichage.
 * @returns {Promise<object|null>} l'utilisateur connecté par Microsoft, ou null
 */
export const demarrerMicrosoft = async () => {
  if (!MICROSOFT_CONFIGURE) return null
  try {
    const { PublicClientApplication } = await import('@azure/msal-browser')
    const accueil = `${window.location.origin}/`
    msal = await PublicClientApplication.createPublicClientApplication({
      auth: {
        clientId: CLIENT,
        authority: `https://login.microsoftonline.com/${TENANT}`,
        redirectUri: accueil,
        postLogoutRedirectUri: `${window.location.origin}/connexion`,
        navigateToLoginRequestUrl: false,
      },
      // Le compte n'est retenu que le temps de l'onglet : rien ne reste sur un poste partagé
      cache: { cacheLocation: 'sessionStorage' },
    })
    const retour = await msal.handleRedirectPromise()
    if (retour?.account) msal.setActiveAccount(retour.account)
    if (!msal.getActiveAccount()) {
      const comptes = msal.getAllAccounts()
      if (comptes.length === 1) msal.setActiveAccount(comptes[0])
    }
    return versUtilisateur(msal.getActiveAccount())
  } catch (e) {
    erreurDemarrage = e?.message ?? String(e)
    return null
  }
}

/** Erreur survenue au démarrage (retour de Microsoft refusé, configuration…), ou null. */
export const erreurMicrosoft = () => erreurDemarrage

/** Envoie vers la page de connexion Microsoft (le portail est quitté). */
export const connexionMicrosoft = async () => {
  if (!msal) throw new Error(erreurDemarrage ?? 'Connexion Microsoft non configurée.')
  await msal.loginRedirect({ scopes: DROITS, prompt: 'select_account' })
}

/** Déconnexion Microsoft complète, puis retour sur la page de connexion. */
export const deconnexionMicrosoft = async () => {
  if (!msal) return
  await msal.logoutRedirect({ account: msal.getActiveAccount() ?? undefined })
}
