/**
 * RAPPORT POWER BI, affiché avec l'un de ces deux jetons :
 * - celui de la personne connectée avec Microsoft (src/auth/microsoft.js) : intégration
 *   « pour votre organisation », avec SES droits Power BI (production) ;
 * - `parServeur` : celui que délivre le Worker Cloudflare avec son compte technique
 *   (src/auth/serveur.js, prototype), pour la session de démonstration.
 *
 *   <RapportPowerBI espace="…" rapport="…" parServeur onReessayer={…} />
 *
 * - Pendant le chargement : indicateur ; en cas d'échec : message et bouton « Réessayer ».
 * - Le jeton est renouvelé avant son expiration sans recharger le rapport.
 * - La langue du rapport est celle du portail au chargement (la page recharge le
 *   composant quand la langue change).
 * - Sur téléphone tenu en hauteur, le rapport prend sa disposition téléphone.
 *
 * Ce module (et la bibliothèque Power BI) est chargé à la demande par la page de l'espace ;
 * l'indicateur de chargement et les messages sont dans EtatsRapport.jsx.
 */
import { useEffect, useMemo, useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { PowerBIEmbed } from 'powerbi-client-react'
import { models } from 'powerbi-client'

import { ChargementRapport, MessageRapport } from 'src/composants/EtatsRapport'
import { useAuth } from 'src/auth/AuthContext'
import { jetonPowerBI } from 'src/auth/microsoft'
import { SessionExpiree, jetonServeur } from 'src/auth/serveur'
import { locale } from 'src/i18n'
import './RapportPowerBI.css'

/** Le jeton est renouvelé 5 minutes avant son expiration. */
const MARGE_RENOUVELLEMENT = 5 * 60 * 1000

/**
 * Téléphone tenu en hauteur : le rapport passe à sa disposition téléphone (celle conçue dans
 * Power BI Desktop, Affichage › Disposition mobile). Une page sans disposition téléphone
 * s'affiche dans sa version d'origine, ajustée à la largeur. Ailleurs : disposition d'origine.
 */
const TELEPHONE = '(max-width: 640px) and (orientation: portrait)'
const disposition = (telephone) =>
  telephone ? models.LayoutType.MobilePortrait : models.LayoutType.Master

const RapportPowerBI = ({ espace, rapport, parServeur = false, onReessayer }) => {
  const { t, i18n } = useTranslation()
  const { seDeconnecter } = useAuth()
  const [acces, setAcces] = useState(null) // { jeton, embedUrl }
  const [etat, setEtat] = useState('chargement') // chargement | pret | erreur | session
  const [detail, setDetail] = useState('')
  const rapportRef = useRef(null)
  // Disposition au chargement ; ensuite, changée sans recharger le rapport (rotation)
  const [telephoneInitial] = useState(() => window.matchMedia(TELEPHONE).matches)

  useEffect(() => {
    const requete = window.matchMedia(TELEPHONE)
    const changer = () =>
      rapportRef.current
        ?.updateSettings({
          layoutType: disposition(requete.matches),
          panes: { pageNavigation: { visible: !requete.matches } },
        })
        .catch(() => {})
    requete.addEventListener('change', changer)
    return () => requete.removeEventListener('change', changer)
  }, [])

  // Jeton à l'ouverture, puis renouvelé avant son expiration (rapport non rechargé)
  useEffect(() => {
    let actif = true
    let minuteur
    const obtenir = async (premier) => {
      try {
        const {
          jeton: nouveau,
          expiration,
          embedUrl,
        } = parServeur ? await jetonServeur(rapport) : await jetonPowerBI()
        if (!actif) return
        if (premier) setAcces({ jeton: nouveau, embedUrl })
        else await rapportRef.current?.setAccessToken(nouveau)
        const delai = expiration.getTime() - Date.now() - MARGE_RENOUVELLEMENT
        minuteur = setTimeout(() => obtenir(false), Math.max(delai, 60 * 1000))
      } catch (e) {
        if (!actif) return
        if (e instanceof SessionExpiree) {
          setEtat('session')
          return
        }
        setDetail(e?.message ?? String(e))
        setEtat('erreur')
      }
    }
    obtenir(true)
    return () => {
      actif = false
      clearTimeout(minuteur)
    }
  }, [parServeur, rapport])

  const configuration = useMemo(
    () =>
      acces && {
        type: 'report',
        id: rapport,
        embedUrl:
          acces.embedUrl ??
          `https://app.powerbi.com/reportEmbed?reportId=${rapport}&groupId=${espace}`,
        accessToken: acces.jeton,
        // Jeton d'intégration (serveur) ou jeton Microsoft de la personne
        tokenType: parServeur ? models.TokenType.Embed : models.TokenType.Aad,
        settings: {
          layoutType: disposition(telephoneInitial),
          // La disposition téléphone n'a pas de barre des pages (Power BI ne la prend pas en
          // charge) : on passe d'une page à l'autre par les boutons du rapport
          panes: {
            filters: { visible: false },
            pageNavigation: { visible: !telephoneInitial },
          },
          // Pages transparentes sur le fond blanc du cadre (RapportPowerBI.css), même en sombre
          background: models.BackgroundType.Transparent,
          localeSettings: { language: i18n.language, formatLocale: locale() },
        },
      },
    [acces, parServeur, espace, rapport, i18n.language, telephoneInitial],
  )

  const evenements = useMemo(
    () =>
      new Map([
        ['loaded', () => setEtat('pret')],
        [
          'error',
          (e) => {
            // Une erreur après le chargement (un visuel, par exemple) ne masque pas le rapport
            setEtat((actuel) => (actuel === 'pret' ? actuel : 'erreur'))
            setDetail(e?.detail?.detailedMessage ?? e?.detail?.message ?? '')
          },
        ],
      ]),
    [],
  )

  // Session de démonstration expirée côté serveur : on se reconnecte
  if (etat === 'session') {
    return (
      <MessageRapport
        icone="cadenas"
        titre={t('rapport.sessionTitre')}
        texte={t('rapport.sessionTexte')}
      >
        <button type="button" className="pbi-bouton" onClick={seDeconnecter}>
          {t('rapport.seReconnecter')}
        </button>
      </MessageRapport>
    )
  }

  if (etat === 'erreur') {
    return (
      <MessageRapport
        icone="alerte"
        ton="erreur"
        titre={t('rapport.erreurTitre')}
        texte={t(parServeur ? 'rapport.erreurServeurTexte' : 'rapport.erreurTexte')}
      >
        {detail && <code className="pbi-detail">{detail}</code>}
        <button type="button" className="pbi-bouton" onClick={onReessayer}>
          {t('rapport.reessayer')}
        </button>
      </MessageRapport>
    )
  }

  return (
    <div className="pbi">
      {configuration && (
        <PowerBIEmbed
          embedConfig={configuration}
          eventHandlers={evenements}
          cssClassName="pbi-cadre"
          getEmbeddedComponent={(r) => {
            rapportRef.current = r
          }}
        />
      )}
      {etat === 'chargement' && <ChargementRapport />}
    </div>
  )
}

export default RapportPowerBI
