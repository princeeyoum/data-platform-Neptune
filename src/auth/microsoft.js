/**
 * CONNEXION MICROSOFT (Entra ID) : le compte professionnel, celui d'Outlook et de Teams.
 *
 *   VITE_ENTRA_TENANT_ID   annuaire du Groupe
 *   VITE_ENTRA_CLIENT_ID   ID d'application (client) de l'inscription « Portail CAP100 »
 *
 * Déroulé : la personne saisit son adresse e-mail Microsoft sur la page de connexion du
 * portail ; le bouton l'envoie vers Microsoft (redirection), adresse déjà remplie, où elle
 * saisit son mot de passe Microsoft. Microsoft revient ensuite sur l'accueil du portail.
 * Au démarrage, AVANT le premier affichage, `demarrerMicrosoft` termine ce retour et
 * récupère le compte. La double vérification (MFA) est appliquée par Microsoft.
 *
 * Le mot de passe n'est jamais saisi sur le portail : seule la page de Microsoft le reçoit
 * (règle de sécurité de Microsoft pour les applications web, et garantie contre
 * l'hameçonnage : un mot de passe Microsoft ne se tape que sur une page Microsoft).
 *
 * Power BI : dès la connexion, la personne consent aussi à la lecture de ses rapports.
 * `jetonPowerBI` fournit ensuite le jeton qui affiche les rapports avec SES droits
 * (intégration « pour votre organisation » : aucun compte technique, aucun serveur).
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

/** Droits Power BI délégués : lire les rapports auxquels la personne a accès. */
const DROITS_POWER_BI = ['https://analysis.windows.net/powerbi/api/Report.Read.All']

/** Page à rouvrir au retour de Microsoft quand un nouveau jeton Power BI a été demandé. */
const CLE_RETOUR = 'cap100-retour-microsoft'

let msal = null
let InteractionRequise = null // classe d'erreur MSAL : il faut repasser par Microsoft
let erreurDemarrage = null

const versUtilisateur = (compte) =>
  compte
    ? {
        nom: compte.name || compte.username,
        email: compte.username,
        mode: MODE_MICROSOFT,
      }
    : null

// Le retour de Microsoft arrive toujours sur l'accueil : on rouvre la page d'où l'on est parti
const memoriserPage = () => {
  try {
    sessionStorage.setItem(CLE_RETOUR, window.location.pathname)
  } catch {
    /* stockage indisponible : retour sur l'accueil */
  }
}

const revenirALaPage = () => {
  try {
    const page = sessionStorage.getItem(CLE_RETOUR)
    sessionStorage.removeItem(CLE_RETOUR)
    if (page?.startsWith('/')) window.history.replaceState(null, '', page)
  } catch {
    /* rien à rouvrir */
  }
}

/**
 * À appeler une fois, avant le premier affichage.
 * @returns {Promise<object|null>} l'utilisateur connecté par Microsoft, ou null
 */
export const demarrerMicrosoft = async () => {
  if (!MICROSOFT_CONFIGURE) return null
  try {
    const { PublicClientApplication, InteractionRequiredAuthError } =
      await import('@azure/msal-browser')
    InteractionRequise = InteractionRequiredAuthError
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
    revenirALaPage()
    return versUtilisateur(msal.getActiveAccount())
  } catch (e) {
    erreurDemarrage = e?.message ?? String(e)
    return null
  }
}

/** Erreur survenue au démarrage (retour de Microsoft refusé, configuration…), ou null. */
export const erreurMicrosoft = () => erreurDemarrage

/**
 * Envoie vers la page de connexion Microsoft (le portail est quitté).
 * @param {string} [email] adresse saisie sur le portail : Microsoft la reprend et ne demande
 *   plus que le mot de passe. Sans adresse, Microsoft propose de choisir le compte.
 */
export const connexionMicrosoft = async (email) => {
  if (!msal) throw new Error(erreurDemarrage ?? 'Connexion Microsoft non configurée.')
  await msal.loginRedirect({
    scopes: DROITS,
    extraScopesToConsent: DROITS_POWER_BI,
    ...(email ? { loginHint: email } : { prompt: 'select_account' }),
  })
}

/**
 * Jeton Power BI de la personne connectée.
 * Si Microsoft exige une nouvelle vérification, le portail y part puis revient sur la
 * page en cours (la promesse ne se résout alors jamais : la page est quittée).
 * @returns {Promise<{ jeton: string, expiration: Date }>}
 */
export const jetonPowerBI = async () => {
  if (!msal) throw new Error(erreurDemarrage ?? 'Connexion Microsoft non configurée.')
  const demande = { scopes: DROITS_POWER_BI, account: msal.getActiveAccount() ?? undefined }
  try {
    const r = await msal.acquireTokenSilent(demande)
    return { jeton: r.accessToken, expiration: r.expiresOn }
  } catch (e) {
    if (!(e instanceof InteractionRequise)) throw e
    memoriserPage()
    await msal.acquireTokenRedirect(demande)
    return new Promise(() => {})
  }
}

/** Déconnexion Microsoft complète, puis retour sur la page de connexion. */
export const deconnexionMicrosoft = async () => {
  if (!msal) return
  await msal.logoutRedirect({ account: msal.getActiveAccount() ?? undefined })
}
