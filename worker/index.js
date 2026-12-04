/**
 * WORKER CLOUDFLARE du prototype : sert le portail (dossier build/) et, sous /api/, affiche
 * les rapports Power BI avec un COMPTE TECHNIQUE (intégration « pour vos clients ») :
 * les visiteurs n'ont ni à se connecter à Power BI ni à avoir une licence, et le rapport
 * peut prendre sa disposition téléphone.
 *
 *   POST   /api/session                   ouvre la session de démonstration (identifiant et
 *                                         mot de passe vérifiés ici, jamais dans le navigateur)
 *   DELETE /api/session                   la ferme
 *   GET    /api/rapports/<rapport>/jeton  jeton d'intégration d'un rapport du catalogue
 *                                         (src/donnees/rapports.js), session obligatoire
 *
 * Secrets du Worker (npx wrangler secret put <NOM>, voir README) :
 *   PBI_TENANT_ID, PBI_CLIENT_ID, PBI_CLIENT_SECRET   inscription d'application Entra ID
 *                                                     (le compte technique)
 *   DEMO_IDENTIFIANT, DEMO_MOT_DE_PASSE               accès de démonstration
 *   SESSION_SECRET                                    clé qui signe le cookie de session
 *
 * En local : fichier .dev.vars (même noms), puis npm run serveur.
 */
import { RAPPORTS } from '../src/donnees/rapports.js'

const API_POWER_BI = 'https://api.powerbi.com/v1.0/myorg'
const COOKIE = 'cap100_session'
const DUREE_SESSION = 12 * 60 * 60 // secondes

/** Rapports que le Worker accepte d'afficher : ceux du catalogue, avec leur espace. */
const ESPACE_DU_RAPPORT = new Map(
  RAPPORTS.filter((r) => r.espace && r.rapport).map((r) => [r.rapport.toLowerCase(), r.espace]),
)

// ---------- Réponses ----------
const json = (corps, statut = 200, entetes = {}) =>
  new Response(JSON.stringify(corps), {
    status: statut,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': 'no-store',
      'X-Robots-Tag': 'noindex, nofollow',
      ...entetes,
    },
  })

const erreur = (statut, code, detail) => json({ erreur: code, ...(detail && { detail }) }, statut)

// ---------- Session : cookie « expiration.signature », signé HMAC-SHA256 ----------
const encodeur = new TextEncoder()

const base64url = (octets) =>
  btoa(String.fromCharCode(...new Uint8Array(octets)))
    .replace(/\+/g, '-')
    .replace(/\//g, '_')
    .replace(/=+$/, '')

const depuisBase64url = (texte) =>
  Uint8Array.from(atob(texte.replace(/-/g, '+').replace(/_/g, '/')), (c) => c.charCodeAt(0))

const cleSession = (env) =>
  crypto.subtle.importKey(
    'raw',
    encodeur.encode(env.SESSION_SECRET),
    { name: 'HMAC', hash: 'SHA-256' },
    false,
    ['sign', 'verify'],
  )

const creerCookie = async (env) => {
  const expiration = String(Math.floor(Date.now() / 1000) + DUREE_SESSION)
  const signature = await crypto.subtle.sign(
    'HMAC',
    await cleSession(env),
    encodeur.encode(expiration),
  )
  const valeur = `${expiration}.${base64url(signature)}`
  return `${COOKIE}=${valeur}; Path=/api; Max-Age=${DUREE_SESSION}; HttpOnly; Secure; SameSite=Strict`
}

const COOKIE_EFFACE = `${COOKIE}=; Path=/api; Max-Age=0; HttpOnly; Secure; SameSite=Strict`

const sessionValide = async (request, env) => {
  const cookies = request.headers.get('Cookie') ?? ''
  const valeur = cookies
    .split(';')
    .map((c) => c.trim())
    .find((c) => c.startsWith(`${COOKIE}=`))
    ?.slice(COOKIE.length + 1)
  const [expiration, signature] = valeur?.split('.') ?? []
  if (!expiration || !signature || Number(expiration) * 1000 < Date.now()) return false
  try {
    return await crypto.subtle.verify(
      'HMAC',
      await cleSession(env),
      depuisBase64url(signature),
      encodeur.encode(expiration),
    )
  } catch {
    return false
  }
}

/** Comparaison à durée constante (empreintes SHA-256 de même longueur). */
const egaux = async (a, b) => {
  const [ea, eb] = await Promise.all(
    [a, b].map((t) => crypto.subtle.digest('SHA-256', encodeur.encode(t))),
  )
  return crypto.subtle.timingSafeEqual(ea, eb)
}

const ouvrirSession = async (request, env) => {
  if (!env.DEMO_IDENTIFIANT || !env.DEMO_MOT_DE_PASSE || !env.SESSION_SECRET) {
    return erreur(503, 'configuration', 'Accès de démonstration non configuré sur le serveur.')
  }
  const { identifiant = '', motDePasse = '' } = await request.json().catch(() => ({}))
  const [idOk, mdpOk] = await Promise.all([
    egaux(String(identifiant).trim().toLowerCase(), env.DEMO_IDENTIFIANT.toLowerCase()),
    egaux(String(motDePasse), env.DEMO_MOT_DE_PASSE),
  ])
  if (!(idOk && mdpOk)) return erreur(401, 'refus')
  return new Response(null, {
    status: 204,
    headers: { 'Set-Cookie': await creerCookie(env), 'Cache-Control': 'no-store' },
  })
}

// ---------- Power BI ----------
/** Échec côté Microsoft : etape vaut 'entra' (compte technique) ou 'powerbi'. */
class ErreurPowerBI extends Error {
  constructor(etape, detail) {
    super(detail ?? etape)
    this.etape = etape
  }
}

/** Jeton Entra ID du compte technique, gardé jusqu'à 5 minutes de son expiration. */
let jetonTechnique = null

const obtenirJetonTechnique = async (env) => {
  if (jetonTechnique && jetonTechnique.expire > Date.now() + 5 * 60 * 1000) {
    return jetonTechnique.valeur
  }
  const reponse = await fetch(
    `https://login.microsoftonline.com/${env.PBI_TENANT_ID}/oauth2/v2.0/token`,
    {
      method: 'POST',
      body: new URLSearchParams({
        grant_type: 'client_credentials',
        client_id: env.PBI_CLIENT_ID,
        client_secret: env.PBI_CLIENT_SECRET,
        scope: 'https://analysis.windows.net/powerbi/api/.default',
      }),
    },
  )
  const corps = await reponse.json().catch(() => ({}))
  if (!reponse.ok) {
    throw new ErreurPowerBI('entra', corps.error_description?.split('\r\n')[0] ?? corps.error)
  }
  jetonTechnique = { valeur: corps.access_token, expire: Date.now() + corps.expires_in * 1000 }
  return jetonTechnique.valeur
}

const appelPowerBI = async (jeton, chemin, corps) => {
  const reponse = await fetch(`${API_POWER_BI}${chemin}`, {
    method: corps ? 'POST' : 'GET',
    headers: { Authorization: `Bearer ${jeton}`, 'Content-Type': 'application/json' },
    ...(corps && { body: JSON.stringify(corps) }),
  })
  const resultat = await reponse.json().catch(() => ({}))
  if (!reponse.ok) {
    const code = resultat.error?.code ?? `HTTP ${reponse.status}`
    throw new ErreurPowerBI(
      'powerbi',
      `${code}${resultat.error?.message ? ` : ${resultat.error.message}` : ''}`,
    )
  }
  return resultat
}

const jetonRapport = async (request, env, rapport) => {
  if (!(await sessionValide(request, env))) return erreur(401, 'session')
  const espace = ESPACE_DU_RAPPORT.get(rapport.toLowerCase())
  if (!espace) return erreur(404, 'rapport')
  if (!env.PBI_TENANT_ID || !env.PBI_CLIENT_ID || !env.PBI_CLIENT_SECRET) {
    return erreur(503, 'configuration', 'Compte technique Power BI non configuré sur le serveur.')
  }
  try {
    const jeton = await obtenirJetonTechnique(env)
    const infos = await appelPowerBI(jeton, `/groups/${espace}/reports/${rapport}`)
    const integration = await appelPowerBI(jeton, '/GenerateToken', {
      datasets: [{ id: infos.datasetId }],
      reports: [{ id: rapport }],
    })
    return json({
      jeton: integration.token,
      expiration: integration.expiration,
      embedUrl: infos.embedUrl,
    })
  } catch (e) {
    if (e instanceof ErreurPowerBI) return erreur(502, e.etape, e.message)
    throw e
  }
}

// ---------- Aiguillage ----------
export default {
  async fetch(request, env) {
    const { pathname } = new URL(request.url)

    if (pathname === '/api/session') {
      if (request.method === 'POST') return ouvrirSession(request, env)
      if (request.method === 'DELETE') {
        return new Response(null, {
          status: 204,
          headers: { 'Set-Cookie': COOKIE_EFFACE, 'Cache-Control': 'no-store' },
        })
      }
      return erreur(405, 'methode')
    }

    const jeton = pathname.match(/^\/api\/rapports\/([0-9a-f-]{36})\/jeton$/i)
    if (jeton) {
      return request.method === 'GET'
        ? jetonRapport(request, env, jeton[1])
        : erreur(405, 'methode')
    }

    if (pathname.startsWith('/api/')) return erreur(404, 'introuvable')

    // Tout le reste : le portail lui-même
    return env.ASSETS.fetch(request)
  },
}
