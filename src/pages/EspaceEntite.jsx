/**
 * ESPACE D'UNE ENTITÉ : un parcours en trois étapes, chacune à sa propre adresse.
 *
 *   /entite/no                   1. les directions de l'entité (comme dans l'organigramme)
 *   /entite/no/dcg               2. les tableaux de bord de la direction choisie
 *   /entite/no/dcg/principal     3. le tableau de bord, sur toute la page
 *
 * Les tableaux de bord sans direction sont rangés sous « Vue d'ensemble »
 * (/entite/no/ensemble/…). La barre ramène toujours à l'étape précédente, le fil d'Ariane
 * à n'importe quelle étape. Chaque étape apparaît en fondu ; le focus est placé sur son
 * titre (lecteurs d'écran, clavier).
 *
 * Données : src/donnees/rapports.js (catalogue) et organisation.js (directions).
 * Page chargée à la demande : la bibliothèque Power BI n'alourdit pas l'accueil.
 */
import { useEffect, useRef, useState } from 'react'
import { Link, Navigate, useLocation, useParams } from 'react-router-dom'
import { useTranslation } from 'react-i18next'

import Icone from 'src/composants/Icone'
import BasculeTheme from 'src/composants/BasculeTheme'
import SelecteurLangue from 'src/composants/SelecteurLangue'
import RapportPowerBI, { MessageRapport } from 'src/composants/RapportPowerBI'
import { ENTITES } from 'src/donnees/entites'
import { organisationDe } from 'src/donnees/organisation'
import {
  VUE_ENSEMBLE,
  estRelie,
  rapportDe,
  rubriqueParCle,
  rubriquesDe,
  titreRapport,
} from 'src/donnees/rapports'
import { useAuth } from 'src/auth/AuthContext'
import { MODE_DEMO } from 'src/auth/demo'
import './EspaceEntite.css'

/** Pastille d'une rubrique : le sigle de la direction, ou un pictogramme pour la vue d'ensemble. */
const Pastille = ({ rubrique }) =>
  rubrique.sigle ? (
    <span className="esp-pastille" translate="no">
      {rubrique.sigle}
    </span>
  ) : (
    <span className="esp-pastille">
      <Icone nom="graphique" taille={18} />
    </span>
  )

const EspaceEntite = () => {
  const { entite: cleEntite, rubrique: cleRubrique, rapport: cleRapport } = useParams()
  const { pathname } = useLocation()
  const { t, i18n } = useTranslation()
  const { utilisateur } = useAuth()
  const [essai, setEssai] = useState(0) // « Réessayer » recharge le rapport
  const titreRef = useRef(null)
  const cadreRef = useRef(null)

  // Nouvelle étape : le focus va sur son titre (sans faire défiler)
  useEffect(() => {
    titreRef.current?.focus({ preventScroll: true })
  }, [pathname])

  const entite = ENTITES.find((e) => e.cle === cleEntite)
  if (!entite) return <Navigate to="/" replace />
  const base = `/entite/${entite.cle}`
  const rubrique = cleRubrique && rubriqueParCle(entite.cle, cleRubrique)
  if (cleRubrique && !rubrique) return <Navigate to={base} replace />
  const rapport = cleRapport && rapportDe(entite.cle, rubrique.cle, cleRapport)
  if (cleRapport && !rapport) return <Navigate to={`${base}/${rubrique.cle}`} replace />

  const etape = rapport ? 'rapport' : rubrique ? 'tableaux' : 'directions'
  const precedente = { directions: '/', tableaux: base, rapport: `${base}/${cleRubrique}` }[etape]
  const nomRubrique = (r) =>
    r.cle === VUE_ENSEMBLE ? t('espace.vueEnsemble') : t(`organisation.directions.${r.cle}`)
  const nombreTableaux = (r) =>
    r.rapports.length ? t('espace.nbTableaux', { count: r.rapports.length }) : t('espace.aVenir')
  const affichable = Boolean(rapport) && estRelie(rapport) && utilisateur.mode !== MODE_DEMO

  // ---------- Étape 1 : les directions ----------
  const etapeDirections = () => {
    const rubriques = rubriquesDe(entite.cle)
    const sansDirections = organisationDe(entite.cle).directions.length === 0
    return (
      <>
        <header className="esp-entete">
          <h2 ref={titreRef} tabIndex={-1}>
            {t('espace.directionsTitre', { entite: entite.nom })}
          </h2>
          <p>{t('espace.directionsTexte')}</p>
        </header>
        <ul className="esp-grille">
          {rubriques.map((r, i) => (
            <li key={r.cle} style={{ '--d': r.couleur ?? entite.couleur, '--i': i }}>
              <Link to={`${base}/${r.cle}`} className="esp-tuile">
                <Pastille rubrique={r} />
                <span className="esp-tuile-texte">
                  <b>{nomRubrique(r)}</b>
                  <span>{nombreTableaux(r)}</span>
                </span>
                <Icone nom="chevron" taille={18} className="esp-tuile-fleche" />
              </Link>
            </li>
          ))}
        </ul>
        {sansDirections && (
          <div className="esp-a-venir">
            <Icone nom="organigramme" taille={22} />
            <p>{t('organisation.aVenirTexte', { entite: entite.nom })}</p>
          </div>
        )}
      </>
    )
  }

  // ---------- Étape 2 : les tableaux de bord de la direction ----------
  const etapeTableaux = () => (
    <>
      <header className="esp-entete esp-entete-rubrique" style={{ '--d': rubrique.couleur }}>
        <Pastille rubrique={rubrique} />
        <div>
          <h2 ref={titreRef} tabIndex={-1}>
            {nomRubrique(rubrique)}
          </h2>
          <p>{nombreTableaux(rubrique)}</p>
        </div>
      </header>
      {rubrique.rapports.length > 0 ? (
        <ul className="esp-grille esp-grille-tableaux">
          {rubrique.rapports.map((r, i) => (
            <li key={r.cle} style={{ '--d': rubrique.couleur ?? entite.couleur, '--i': i }}>
              <Link to={`${base}/${rubrique.cle}/${r.cle}`} className="esp-carte">
                {/* Aperçu stylisé (décoratif), aux couleurs de la direction */}
                <span className="esp-apercu" aria-hidden="true">
                  {[0, 1, 2, 3, 4, 5].map((n) => (
                    <i key={n} />
                  ))}
                </span>
                <span className="esp-carte-corps">
                  <b>{titreRapport(r, i18n.language)}</b>
                  <span className={`esp-statut${estRelie(r) ? ' esp-statut-pret' : ''}`}>
                    {estRelie(r) ? t('espace.ouvrir') : t('espace.aVenir')}
                    <Icone nom="chevron" taille={16} />
                  </span>
                </span>
              </Link>
            </li>
          ))}
        </ul>
      ) : (
        <div className="esp-a-venir">
          <Icone nom="graphique" taille={22} />
          <p>{t('espace.aucunTableau')}</p>
        </div>
      )}
    </>
  )

  // ---------- Étape 3 : le tableau de bord ----------
  const etapeRapport = () => {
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
      <>
        <h2 ref={titreRef} tabIndex={-1} className="visuellement-cache">
          {titreRapport(rapport, i18n.language)}
        </h2>
        <div ref={cadreRef} className="esp-cadre">
          {contenu}
        </div>
      </>
    )
  }

  const etapes = { directions: etapeDirections, tableaux: etapeTableaux, rapport: etapeRapport }

  return (
    <div className={`esp fond-portail esp-etape-${etape}`} style={{ '--c': entite.couleur }}>
      {/* ---------- Barre : retour à l'étape précédente, entité, langue ---------- */}
      <header className="esp-barre">
        <Link
          to={precedente}
          className="esp-retour"
          title={t(`espace.retourVers.${etape}`)}
          aria-label={t(`espace.retourVers.${etape}`)}
        >
          <Icone nom="retour" taille={18} />
          <span>{t('espace.retour')}</span>
        </Link>

        <div className="esp-entite">
          <span className="esp-logo">
            <img src={entite.logo} alt="" />
          </span>
          <div className="esp-entite-texte">
            <h1>{entite.nom}</h1>
            <span>{t(`activites.${entite.cle}`)}</span>
          </div>
        </div>

        <SelecteurLangue className="esp-langue" />
        <BasculeTheme />

        {affichable && (
          <button
            type="button"
            className="esp-plein-ecran"
            onClick={() => cadreRef.current?.requestFullscreen?.()}
            title={t('rapport.pleinEcran')}
            aria-label={t('rapport.pleinEcran')}
          >
            <Icone nom="pleinEcran" taille={18} />
          </button>
        )}
      </header>

      {/* ---------- Fil d'Ariane : chaque étape passée reste à un clic ---------- */}
      <nav className="esp-ariane" aria-label={t('espace.ariane')}>
        <ol>
          <li>
            <Link to="/">{t('espace.accueil')}</Link>
          </li>
          <li>
            {rubrique ? (
              <Link to={base}>{entite.nom}</Link>
            ) : (
              <span aria-current="page">{entite.nom}</span>
            )}
          </li>
          {rubrique && (
            <li>
              {rapport ? (
                <Link to={`${base}/${rubrique.cle}`}>{nomRubrique(rubrique)}</Link>
              ) : (
                <span aria-current="page">{nomRubrique(rubrique)}</span>
              )}
            </li>
          )}
          {rapport && (
            <li>
              <span aria-current="page">{titreRapport(rapport, i18n.language)}</span>
            </li>
          )}
        </ol>
      </nav>

      {/* Une nouvelle adresse = un nouveau contenu, qui apparaît en fondu */}
      <main key={pathname} className="esp-contenu">
        {etapes[etape]()}

        {/* Directions et tableaux de bord : le logo de l'entité en filigrane, sous les
            tuiles, dans l'espace libre en bas à droite (décoratif) */}
        {etape !== 'rapport' && <img src={entite.logo} alt="" className="esp-filigrane" />}
      </main>
    </div>
  )
}

export default EspaceEntite
