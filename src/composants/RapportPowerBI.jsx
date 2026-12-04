/**
 * RAPPORT POWER BI intégré « pour votre organisation » : le rapport est affiché avec le
 * jeton de la personne connectée (src/auth/microsoft.js), donc avec SES droits Power BI.
 *
 *   <RapportPowerBI espace="…" rapport="…" onReessayer={…} />
 *
 * - Pendant le chargement : indicateur ; en cas d'échec : message et bouton « Réessayer ».
 * - Le jeton est renouvelé avant son expiration sans recharger le rapport.
 * - La langue du rapport est celle du portail au chargement (la page recharge le
 *   composant quand la langue change).
 *
 * Exporte aussi <MessageRapport>, le panneau utilisé pour tous les messages à la place
 * d'un rapport (bientôt disponible, démonstration, erreur).
 */
import { useEffect, useMemo, useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { PowerBIEmbed } from 'powerbi-client-react'
import { models } from 'powerbi-client'

import Icone from 'src/composants/Icone'
import { jetonPowerBI } from 'src/auth/microsoft'
import { locale } from 'src/i18n'
import './RapportPowerBI.css'

/** Le jeton est renouvelé 5 minutes avant son expiration. */
const MARGE_RENOUVELLEMENT = 5 * 60 * 1000

/** Panneau affiché à la place d'un rapport. */
export const MessageRapport = ({ icone, titre, texte, ton = 'info', children }) => (
  <div className={`pbi-message pbi-message-${ton}`}>
    <span className="pbi-message-icone" aria-hidden="true">
      <Icone nom={icone} taille={28} />
    </span>
    <b>{titre}</b>
    {texte && <p>{texte}</p>}
    {children}
  </div>
)

const RapportPowerBI = ({ espace, rapport, onReessayer }) => {
  const { t, i18n } = useTranslation()
  const [jeton, setJeton] = useState(null)
  const [etat, setEtat] = useState('chargement') // chargement | pret | erreur
  const [detail, setDetail] = useState('')
  const rapportRef = useRef(null)

  // Jeton à l'ouverture, puis renouvelé avant son expiration (rapport non rechargé)
  useEffect(() => {
    let actif = true
    let minuteur
    const obtenir = async (premier) => {
      try {
        const { jeton: nouveau, expiration } = await jetonPowerBI()
        if (!actif) return
        if (premier) setJeton(nouveau)
        else await rapportRef.current?.setAccessToken(nouveau)
        const delai = expiration.getTime() - Date.now() - MARGE_RENOUVELLEMENT
        minuteur = setTimeout(() => obtenir(false), Math.max(delai, 60 * 1000))
      } catch (e) {
        if (!actif) return
        setDetail(e?.message ?? String(e))
        setEtat('erreur')
      }
    }
    obtenir(true)
    return () => {
      actif = false
      clearTimeout(minuteur)
    }
  }, [])

  const configuration = useMemo(
    () =>
      jeton && {
        type: 'report',
        id: rapport,
        embedUrl: `https://app.powerbi.com/reportEmbed?reportId=${rapport}&groupId=${espace}`,
        accessToken: jeton,
        tokenType: models.TokenType.Aad,
        settings: {
          panes: { filters: { visible: false }, pageNavigation: { visible: true } },
          // Pages transparentes sur le fond blanc du cadre (RapportPowerBI.css), même en sombre
          background: models.BackgroundType.Transparent,
          localeSettings: { language: i18n.language, formatLocale: locale() },
        },
      },
    [jeton, espace, rapport, i18n.language],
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

  if (etat === 'erreur') {
    return (
      <MessageRapport
        icone="alerte"
        ton="erreur"
        titre={t('rapport.erreurTitre')}
        texte={t('rapport.erreurTexte')}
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
      {etat === 'chargement' && (
        <div className="pbi-chargement" role="status">
          <span className="pbi-roue" aria-hidden="true" />
          {t('rapport.chargement')}
        </div>
      )}
    </div>
  )
}

export default RapportPowerBI
