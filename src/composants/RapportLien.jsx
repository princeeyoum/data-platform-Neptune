/**
 * RAPPORT POWER BI par LIEN D'INTÉGRATION (prototype) : le cadre que Power BI propose dans
 * Fichier › Incorporer le rapport, sans inscription d'application ni bibliothèque Power BI.
 *
 *   <RapportLien lien="https://app.powerbi.com/reportEmbed?…" titre="…" />
 *
 * - Lien « Site web ou portail » : la personne se connecte à Power BI dans le cadre (une
 *   fois par navigateur) et voit le rapport avec SES droits.
 * - Lien « Publier sur le web » : le rapport s'affiche sans connexion (rapport public).
 *
 * Seules les adresses https de Power BI sont acceptées. Pendant le chargement du cadre,
 * l'indicateur habituel (EtatsRapport.jsx) reste affiché.
 */
import { useState } from 'react'
import { useTranslation } from 'react-i18next'

import { ChargementRapport, MessageRapport } from 'src/composants/EtatsRapport'
import './RapportLien.css'

/** Adresse https sur un domaine Power BI (app.powerbi.com, app.powerbigov.us…), sinon null. */
const adressePowerBI = (lien) => {
  try {
    const url = new URL(lien)
    const domaine = url.hostname
    const powerBI = /(^|\.)powerbi(gov)?\.(com|us|cn)$/.test(domaine)
    return url.protocol === 'https:' && powerBI ? url.href : null
  } catch {
    return null
  }
}

const RapportLien = ({ lien, titre }) => {
  const { t } = useTranslation()
  const [charge, setCharge] = useState(false)
  const adresse = adressePowerBI(lien)

  if (!adresse) {
    return (
      <MessageRapport
        icone="alerte"
        ton="erreur"
        titre={t('rapport.erreurTitre')}
        texte={t('rapport.lienInvalide')}
      />
    )
  }

  return (
    <div className="pbi">
      <iframe
        className="pbi-lien"
        src={adresse}
        title={titre}
        allowFullScreen
        onLoad={() => setCharge(true)}
      />
      {!charge && <ChargementRapport />}
    </div>
  )
}

export default RapportLien
