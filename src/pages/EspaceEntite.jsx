/**
 * ESPACE D'UNE ENTITÉ : un parcours en trois étapes, chacune à sa propre adresse.
 *
 *   /entite/no                   1. les directions de l'entité (comme dans l'organigramme)
 *   /entite/no/dcg               2. les tableaux de bord de la direction choisie, par ordre
 *                                   alphabétique, avec une recherche sur leur nom (français
 *                                   ou anglais, quelle que soit la langue affichée)
 *   /entite/no/dcg/principal     3. le tableau de bord, sur toute la page
 *
 * Les tableaux de bord sans direction sont rangés sous « Vue d'ensemble »
 * (/entite/no/ensemble/…). Une entité sans directions (Maithé Food) n'a pas d'étape 1 :
 * son espace s'ouvre sur ses tableaux de bord (/entite/mai/ensemble).
 *
 * Affichage d'un tableau de bord : lien d'intégration Power BI (prototype), jeton Microsoft
 * de la personne connectée (production) ou jeton du Worker (src/auth/serveur.js).
 * La barre ramène toujours à l'étape précédente, le fil d'Ariane
 * à n'importe quelle étape. Chaque étape apparaît en fondu ; le focus est placé sur son
 * titre (lecteurs d'écran, clavier).
 *
 * Données : src/donnees/rapports.js (catalogue) et organisation.js (directions).
 * La bibliothèque Power BI, lourde, est chargée à part : téléchargée en arrière-plan dès
 * l'ouverture d'un espace qui a des rapports reliés, elle est prête quand on en ouvre un.
 */
import { Suspense, lazy, useEffect, useRef, useState } from 'react'
import { Link, Navigate, useLocation, useParams } from 'react-router-dom'
import { useTranslation } from 'react-i18next'

import Icone from 'src/composants/Icone'
import BarrePage from 'src/composants/BarrePage'
import ChampRecherche, { Surligne } from 'src/composants/ChampRecherche'
import { ChargementRapport, MessageRapport } from 'src/composants/EtatsRapport'
import RapportLien from 'src/composants/RapportLien'
import { ENTITES } from 'src/donnees/entites'
import { organisationDe } from 'src/donnees/organisation'
import {
  VUE_ENSEMBLE,
  adresseEspace,
  espaceDirect,
  estRelie,
  parLien,
  parOrdreAlphabetique,
  publicRapport,
  rapportDe,
  rapportsDe,
  rubriqueParCle,
  rubriquesDe,
  titreRapport,
} from 'src/donnees/rapports'
import { contientTout, motsDe } from 'src/donnees/recherche'
import { useAuth } from 'src/auth/AuthContext'
import { MODE_DEMO } from 'src/auth/demo'
import { INTEGRATION_SERVEUR } from 'src/auth/serveur'
import { autreLangue } from 'src/i18n'
import './EspaceEntite.css'

const chargerLecteur = () => import('src/composants/RapportPowerBI')
const RapportPowerBI = lazy(chargerLecteur)

/** Quand le navigateur n'a rien de plus urgent (Safari : après un court délai). */
const auRepos = (fonction) =>
  window.requestIdleCallback ? window.requestIdleCallback(fonction) : setTimeout(fonction, 1200)

/** La recherche apparaît à partir de ce nombre de tableaux de bord dans la liste. */
const RECHERCHE_A_PARTIR_DE = 2

/** Flèche ronde des tuiles et des cartes : elle se colore au survol. */
const Fleche = () => (
  <span className="esp-fleche" aria-hidden="true">
    <Icone nom="chevron" taille={16} />
  </span>
)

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
  // Recherche dans la liste des tableaux de bord : retrouvée au retour d'un tableau de bord,
  // oubliée en changeant de liste (`ou` : la liste où elle a été saisie)
  const [recherche, setRecherche] = useState({ ou: '', texte: '' })
  const titreRef = useRef(null)
  const cadreRef = useRef(null)
  const champRef = useRef(null)

  // Nouvelle étape : le focus va sur son titre (sans faire défiler)
  useEffect(() => {
    titreRef.current?.focus({ preventScroll: true })
  }, [pathname])

  // Affichage d'un rapport relié : par le serveur (prototype : session de démonstration et
  // compte technique), par lien d'intégration, ou avec le jeton Microsoft de la personne.
  // null : non affichable (compte de démonstration sans serveur ni lien).
  const enDemo = utilisateur.mode === MODE_DEMO
  const modeAffichage = (r) => {
    if (!estRelie(r)) return null
    if (INTEGRATION_SERVEUR && enDemo && r.espace && r.rapport) return 'serveur'
    if (parLien(r)) return 'lien'
    return enDemo ? null : 'microsoft'
  }

  // Lecteur Power BI préchargé si cet espace a des rapports à afficher avec lui (les liens
  // d'intégration n'en ont pas besoin)
  const aDesRapports = rapportsDe(cleEntite).some((r) =>
    ['serveur', 'microsoft'].includes(modeAffichage(r)),
  )
  useEffect(() => {
    if (aDesRapports) auRepos(chargerLecteur)
  }, [aDesRapports])

  const entite = ENTITES.find((e) => e.cle === cleEntite)
  if (!entite) return <Navigate to="/" replace />
  const base = `/entite/${entite.cle}`
  // Entité sans directions : ses tableaux de bord (ceux de toute l'entité) sont présentés
  // directement, sans l'étape « directions » (les liens y mènent déjà : adresseEspace)
  const directe = espaceDirect(entite.cle)
  const lienEntite = adresseEspace(entite.cle)
  if (directe && !cleRubrique) return <Navigate to={lienEntite} replace />
  const rubrique = cleRubrique && rubriqueParCle(entite.cle, cleRubrique)
  if (cleRubrique && !rubrique) return <Navigate to={lienEntite} replace />
  const rapport = cleRapport && rapportDe(entite.cle, rubrique.cle, cleRapport)
  if (cleRapport && !rapport) return <Navigate to={`${base}/${rubrique.cle}`} replace />

  const etape = rapport ? 'rapport' : rubrique ? 'tableaux' : 'directions'
  const precedente = {
    directions: '/',
    tableaux: directe ? '/' : base,
    rapport: `${base}/${cleRubrique}`,
  }[etape]
  const libelleRetour = t(
    `espace.retourVers.${directe && etape === 'tableaux' ? 'directions' : etape}`,
  )
  const nomRubrique = (r) =>
    r.cle === VUE_ENSEMBLE ? t('espace.vueEnsemble') : t(`organisation.directions.${r.cle}`)
  const nombreTableaux = (r) =>
    r.rapports.length ? t('espace.nbTableaux', { count: r.rapports.length }) : t('espace.aVenir')
  // Un lien d'intégration s'affiche pour tous ; le jeton Microsoft exige la connexion Microsoft
  const mode = rapport ? modeAffichage(rapport) : null
  const affichable = Boolean(mode)

  // ---------- Étape 1 : les directions ----------
  const etapeDirections = () => {
    const rubriques = rubriquesDe(entite.cle)
    const sansDirections = organisationDe(entite.cle).directions.length === 0
    return (
      <>
        <header className="esp-entete">
          <div className="esp-entete-texte">
            <h2 ref={titreRef} tabIndex={-1}>
              {t('espace.directionsTitre', { entite: entite.nom })}
            </h2>
            <p>{t('espace.directionsTexte')}</p>
          </div>
        </header>
        <ul className="esp-grille">
          {rubriques.map((r, i) => (
            <li key={r.cle} style={{ '--d': r.couleur ?? entite.couleur, '--i': i }}>
              <Link to={`${base}/${r.cle}`} className="esp-tuile" viewTransition>
                <Pastille rubrique={r} />
                <span className="esp-tuile-texte">
                  <b>{nomRubrique(r)}</b>
                  <span className={r.rapports.length ? 'esp-compte' : 'esp-compte-vide'}>
                    {nombreTableaux(r)}
                  </span>
                </span>
                <Fleche />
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
  const etapeTableaux = () => {
    const langue = i18n.language
    const autre = autreLangue(langue)
    const tous = parOrdreAlphabetique(rubrique.rapports, langue)

    // Recherche sur le nom, dans les deux langues : un tableau de bord trouvé par son titre
    // dans l'autre langue montre aussi ce titre, sous le sien
    const ici = `${entite.cle}/${rubrique.cle}`
    const texte = recherche.ou === ici ? recherche.texte : ''
    const chercher = (valeur) => setRecherche({ ou: ici, texte: valeur })
    const mots = motsDe(texte)
    const resultats = tous.flatMap((r) => {
      const titre = titreRapport(r, langue)
      if (contientTout(titre, mots)) return [{ r, titre }]
      const titreAutre = titreRapport(r, autre)
      return contientTout(titreAutre, mots) ? [{ r, titre, titreAutre }] : []
    })

    const avecRecherche = tous.length >= RECHERCHE_A_PARTIR_DE
    const enRecherche = mots.length > 0
    let resume = nombreTableaux(rubrique)
    if (enRecherche) {
      resume = resultats.length
        ? t('espace.resultats', { count: resultats.length, total: tous.length })
        : t('espace.aucunResultat')
    }
    const couleur = rubrique.couleur ?? entite.couleur

    return (
      <>
        <header
          className={`esp-entete${directe ? '' : ' esp-entete-rubrique'}`}
          style={directe ? undefined : { '--d': couleur }}
        >
          {!directe && <Pastille rubrique={rubrique} />}
          <div className="esp-entete-texte">
            <h2 ref={titreRef} tabIndex={-1}>
              {directe ? t('espace.tableauxTitre', { entite: entite.nom }) : nomRubrique(rubrique)}
            </h2>
            <p aria-live="polite">{resume}</p>
          </div>
          {avecRecherche && (
            <ChampRecherche
              ref={champRef}
              className="esp-recherche"
              valeur={texte}
              onChange={chercher}
              libelle={t('espace.recherche')}
              indication={t('espace.rechercheIndication')}
              libelleEffacer={t('espace.effacerRecherche')}
              controle={resultats.length ? 'esp-tableaux' : undefined}
            />
          )}
        </header>

        {tous.length === 0 && (
          <div className="esp-a-venir">
            <Icone nom="graphique" taille={22} />
            <p>{t('espace.aucunTableau')}</p>
          </div>
        )}

        {tous.length > 0 && resultats.length === 0 && (
          <div className="esp-a-venir esp-sans-resultat">
            <Icone nom="loupe" taille={22} />
            <p>{t('espace.aucunResultatTexte', { recherche: texte.trim() })}</p>
            <button
              type="button"
              className="esp-bouton"
              onClick={() => {
                chercher('')
                champRef.current?.focus()
              }}
            >
              {t('espace.effacerRecherche')}
            </button>
          </div>
        )}

        {resultats.length > 0 && (
          <ul id="esp-tableaux" className="esp-grille esp-grille-tableaux">
            {resultats.map(({ r, titre, titreAutre }, i) => (
              <li key={r.cle} style={{ '--d': couleur, '--i': i }}>
                <Link to={`${base}/${rubrique.cle}/${r.cle}`} className="esp-carte" viewTransition>
                  <span className="esp-carte-icone" aria-hidden="true">
                    <Icone nom="graphique" taille={20} />
                  </span>
                  <span className="esp-carte-texte">
                    <b className="esp-carte-nom">
                      <Surligne texte={titre} mots={mots} />
                    </b>
                    {titreAutre && (
                      <span className="esp-carte-autre">
                        <abbr title={t(`espace.titreAutreLangue.${autre}`)}>
                          {autre.toUpperCase()}
                        </abbr>
                        <span lang={autre}>
                          <Surligne texte={titreAutre} mots={mots} />
                        </span>
                      </span>
                    )}
                    {r.public && (
                      <span className="esp-carte-public">
                        <Icone nom="utilisateur" taille={14} />
                        {publicRapport(r, langue)}
                      </span>
                    )}
                  </span>
                  {estRelie(r) ? (
                    <Fleche />
                  ) : (
                    <span className="esp-carte-bientot">{t('espace.aVenir')}</span>
                  )}
                </Link>
              </li>
            ))}
          </ul>
        )}
      </>
    )
  }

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
    } else if (mode === 'lien') {
      contenu = (
        <RapportLien
          key={rapport.lien}
          lien={rapport.lien}
          titre={titreRapport(rapport, i18n.language)}
        />
      )
    } else {
      contenu = (
        <Suspense
          fallback={
            <div className="pbi">
              <ChargementRapport />
            </div>
          }
        >
          <RapportPowerBI
            // Nouvelle langue ou « Réessayer » : le rapport est rechargé
            key={`${i18n.language}-${essai}`}
            espace={rapport.espace}
            rapport={rapport.rapport}
            parServeur={mode === 'serveur'}
            onReessayer={() => setEssai((n) => n + 1)}
          />
        </Suspense>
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

  // Plein écran : seulement là où le navigateur le permet (pas sur iPhone)
  const pleinEcranPossible = affichable && Boolean(document.fullscreenEnabled)

  return (
    <div className={`esp fond-portail esp-etape-${etape}`} style={{ '--c': entite.couleur }}>
      {/* ---------- Barre (retour à l'étape précédente, entité, langue, thème, compte),
          puis fil d'Ariane : chaque étape passée reste à un clic ---------- */}
      <BarrePage
        retour={{ vers: precedente, libelle: libelleRetour }}
        visuel={{ logo: entite.logo }}
        titre={entite.nom}
        sousTitre={t(`activites.${entite.cle}`)}
        actions={
          pleinEcranPossible && (
            <button
              type="button"
              className="barre-bouton"
              onClick={() => cadreRef.current?.requestFullscreen?.()}
              title={t('rapport.pleinEcran')}
              aria-label={t('rapport.pleinEcran')}
            >
              <Icone nom="pleinEcran" taille={18} />
            </button>
          )
        }
        ariane={[
          { libelle: t('navigation.accueil'), vers: '/' },
          // Entité sans directions : pas d'étape « Vue d'ensemble » dans le fil
          { libelle: entite.nom, vers: (directe ? rapport : rubrique) ? lienEntite : null },
          rubrique &&
            !directe && {
              libelle: nomRubrique(rubrique),
              vers: rapport ? `${base}/${rubrique.cle}` : null,
            },
          rapport && { libelle: titreRapport(rapport, i18n.language) },
        ].filter(Boolean)}
      />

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
