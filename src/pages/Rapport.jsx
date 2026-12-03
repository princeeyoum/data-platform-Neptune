/**
 * PAGE RAPPORT (/rapport/<cle>) : un rapport Power BI du catalogue (src/donnees/rapports.js)
 * en pleine page, sous une barre : retour à l'accueil, entité et titre, langue, plein écran.
 *
 * Ce qui s'affiche dans le cadre :
 * - rapport pas encore relié à Power BI (identifiants vides) : « Bientôt disponible » ;
 * - compte de démonstration : invitation à se connecter avec Microsoft ;
 * - compte Microsoft : le rapport, avec les droits Power BI de la personne.
 *
 * Page chargée à la demande : la bibliothèque Power BI n'alourdit pas l'accueil.
 */
import { useRef, useState } from 'react'
import { Link, Navigate, useParams } from 'react-router-dom'
import { useTranslation } from 'react-i18next'

import Icone from 'src/composants/Icone'
import SelecteurLangue from 'src/composants/SelecteurLangue'
import RapportPowerBI, { MessageRapport } from 'src/composants/RapportPowerBI'
import { ENTITES } from 'src/donnees/entites'
import { estRelie, rapportParCle, titreRapport } from 'src/donnees/rapports'
import { useAuth } from 'src/auth/AuthContext'
import { MODE_DEMO } from 'src/auth/demo'
import './Rapport.css'

const Rapport = () => {
  const { cle } = useParams()
  const { t, i18n } = useTranslation()
  const { utilisateur } = useAuth()
  const [essai, setEssai] = useState(0) // « Réessayer » recharge le rapport
  const cadreRef = useRef(null)

  const rapport = rapportParCle(cle)
  if (!rapport) return <Navigate to="/" replace />

  const entite = ENTITES.find((e) => e.cle === rapport.entite)
  const titre = titreRapport(rapport, i18n.language)
  const affichable = estRelie(rapport) && utilisateur.mode !== MODE_DEMO

  let contenu
  if (!estRelie(rapport)) {
    contenu = (
      <MessageRapport
        icone="graphique"
        titre={t('rapport.bientotTitre')}
        texte={t('rapport.bientotTexte')}
      />
    )
  } else if (!affichable) {
    contenu = (
      <MessageRapport
        icone="cadenas"
        titre={t('rapport.demoTitre')}
        texte={t('rapport.demoTexte')}
      />
    )
  } else {
    contenu = (
      <RapportPowerBI
        // Nouvelle langue ou « Réessayer » : le rapport est rechargé
        key={`${i18n.language}-${essai}`}
        espace={rapport.espace}
        rapport={rapport.rapport}
        onReessayer={() => setEssai((n) => n + 1)}
      />
    )
  }

  return (
    <div className="rap" style={{ '--c': entite?.couleur }}>
      <header className="rap-barre">
        <Link to="/" className="rap-retour" title={t('rapport.retourAccueil')}>
          <Icone nom="retour" taille={18} />
          <span>{t('rapport.retour')}</span>
        </Link>

        <div className="rap-titre">
          {entite && (
            <span className="rap-logo">
              <img src={entite.logo} alt="" />
            </span>
          )}
          <div className="rap-titre-texte">
            <h1>{titre}</h1>
            {entite && <span>{entite.nom}</span>}
          </div>
        </div>

        <SelecteurLangue className="rap-langue" />

        {affichable && (
          <button
            type="button"
            className="rap-plein-ecran"
            onClick={() => cadreRef.current?.requestFullscreen?.()}
            title={t('rapport.pleinEcran')}
            aria-label={t('rapport.pleinEcran')}
          >
            <Icone nom="pleinEcran" taille={18} />
          </button>
        )}
      </header>

      <main className="rap-zone">
        <div ref={cadreRef} className="rap-cadre">
          {contenu}
        </div>
      </main>
    </div>
  )
}

export default Rapport
