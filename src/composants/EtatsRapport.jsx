/**
 * ÉTATS D'UN RAPPORT, sans la bibliothèque Power BI (chargée à part, à la demande) :
 *
 *   <ChargementRapport />   indicateur sur le fond blanc du rapport : pendant le
 *                           téléchargement du lecteur Power BI, puis pendant celui du rapport
 *                           (le même, sans saut de l'un à l'autre)
 *   <MessageRapport icone="…" titre="…" texte="…" ton="info|erreur">…</MessageRapport>
 *                           panneau affiché à la place d'un rapport (bientôt disponible,
 *                           démonstration, erreur)
 */
import { useTranslation } from 'react-i18next'

import Icone from 'src/composants/Icone'
import './EtatsRapport.css'

export const ChargementRapport = () => {
  const { t } = useTranslation()
  return (
    <div className="pbi-chargement" role="status">
      <span className="pbi-roue" aria-hidden="true" />
      {t('rapport.chargement')}
    </div>
  )
}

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
