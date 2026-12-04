/**
 * INTÉGRATION PAR LE SERVEUR (prototype Cloudflare, worker/index.js) : les rapports sont
 * affichés avec le compte technique Power BI du Worker, pour la session de démonstration.
 *
 *   VITE_POWERBI_SERVEUR=1   (fichier .env) active ce mode
 *
 * Le Worker vérifie lui-même l'identifiant et le mot de passe de démonstration, puis pose
 * un cookie de session (illisible par la page) ; sans lui, aucun jeton n'est délivré.
 */
export const INTEGRATION_SERVEUR = import.meta.env.VITE_POWERBI_SERVEUR === '1'

/** Session du serveur expirée ou absente : il faut se reconnecter. */
export class SessionExpiree extends Error {}

/**
 * Ouvre la session de démonstration sur le serveur.
 * @returns {Promise<boolean>} false si l'identifiant ou le mot de passe est refusé
 */
export const ouvrirSessionServeur = async (identifiant, motDePasse) => {
  const reponse = await fetch('/api/session', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ identifiant, motDePasse }),
  })
  if (reponse.status === 401) return false
  if (!reponse.ok) throw new Error(`Serveur indisponible (${reponse.status})`)
  return true
}

export const fermerSessionServeur = () =>
  fetch('/api/session', { method: 'DELETE', keepalive: true }).catch(() => {})

/**
 * Jeton d'intégration d'un rapport, délivré par le serveur.
 * @returns {Promise<{ jeton: string, expiration: Date, embedUrl: string }>}
 */
export const jetonServeur = async (rapport) => {
  const reponse = await fetch(`/api/rapports/${encodeURIComponent(rapport)}/jeton`)
  const corps = await reponse.json().catch(() => ({}))
  if (reponse.status === 401) throw new SessionExpiree()
  if (!reponse.ok) throw new Error(corps.detail ?? corps.erreur ?? `Erreur ${reponse.status}`)
  return { jeton: corps.jeton, expiration: new Date(corps.expiration), embedUrl: corps.embedUrl }
}
