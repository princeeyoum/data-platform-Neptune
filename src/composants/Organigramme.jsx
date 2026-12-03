/**
 * ORGANISATION DU GROUPE : panneau plein écran ouvert depuis la page d'accueil.
 *
 *   Président-Directeur Général de Neptune Holding Co.
 *        │
 *   Les entités (un clic sur l'une d'elles affiche ses directions)
 *        │
 *   Directions de l'entité choisie : un clic sur l'une d'elles ouvre ses tableaux de bord
 *   (/entite/<entité>/<direction>, voir src/pages/EspaceEntite.jsx)
 *
 * Les données viennent de src/donnees/ (entites.js, organisation.js, rapports.js). Le PDG de
 * la Holding peut aussi être le Directeur Général d'une entité (directionGenerale.parPdg) :
 * sa carte le rappelle et y mène.
 *
 * Accessibilité : fenêtre modale (Échap ou × pour fermer, focus gardé dans le panneau puis
 * rendu à l'élément d'origine), entités en boutons à état (aria-pressed).
 */
import { useCallback, useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { useTranslation } from 'react-i18next'

import Icone from 'src/composants/Icone'
import { ENTITES, ENTITE_PAR_DEFAUT } from 'src/donnees/entites'
import { organisationDe } from 'src/donnees/organisation'
import { rubriqueParCle } from 'src/donnees/rapports'
import useDefilementBloque from 'src/hooks/useDefilementBloque'
import './Organigramme.css'

/** Durée du fondu de fermeture, en ms (transmise au CSS : --org-duree-sortie). */
const DUREE_SORTIE = 220

const mouvementReduit = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches

/** Éléments du panneau que la touche Tab parcourt (le focus y reste enfermé). */
const FOCUSABLES = 'a[href], button:not([disabled])'

/** Entités dont le PDG du Groupe est aussi le Directeur Général (pour sa carte). */
const ENTITES_DU_PDG = ENTITES.filter((e) => organisationDe(e.cle).directionGenerale?.parPdg)

const Organigramme = ({ entiteInitiale = ENTITE_PAR_DEFAUT, onFermer }) => {
  const { t } = useTranslation()
  const [choisie, setChoisie] = useState(entiteInitiale)
  const [sortie, setSortie] = useState(false)
  const panneauRef = useRef(null)
  const fermerRef = useRef(null)
  const detailRef = useRef(null)
  const onFermerRef = useRef(onFermer)
  useEffect(() => {
    onFermerRef.current = onFermer
  }, [onFermer])

  useDefilementBloque()

  // Fondu de sortie, puis le parent retire le panneau
  const fermer = useCallback(() => {
    setSortie(true)
    setTimeout(() => onFermerRef.current(), mouvementReduit() ? 0 : DUREE_SORTIE)
  }, [])

  // Ouverture : focus sur « Fermer », Échap, focus gardé dans le panneau
  useEffect(() => {
    const origine = document.activeElement
    fermerRef.current?.focus()

    const surTouche = (e) => {
      if (e.key === 'Escape') {
        e.preventDefault()
        fermer()
        return
      }
      if (e.key !== 'Tab' || !panneauRef.current) return
      const focusables = panneauRef.current.querySelectorAll(FOCUSABLES)
      const premier = focusables[0]
      const dernier = focusables[focusables.length - 1]
      if (e.shiftKey && document.activeElement === premier) {
        e.preventDefault()
        dernier.focus()
      } else if (!e.shiftKey && document.activeElement === dernier) {
        e.preventDefault()
        premier.focus()
      }
    }
    document.addEventListener('keydown', surTouche)
    return () => {
      document.removeEventListener('keydown', surTouche)
      origine?.focus?.()
    }
  }, [fermer])

  // Sur téléphone et tablette, les directions sont sous les entités : on les amène à l'écran
  const choisir = (cle) => {
    setChoisie(cle)
    requestAnimationFrame(() => {
      const detail = detailRef.current
      if (!detail) return
      const haut = detail.getBoundingClientRect().top
      if (haut > window.innerHeight * 0.6) {
        detail.scrollIntoView({ behavior: mouvementReduit() ? 'auto' : 'smooth', block: 'start' })
      }
    })
  }

  const entite = ENTITES.find((e) => e.cle === choisie) ?? ENTITES[0]
  const { directionGenerale, directions } = organisationDe(entite.cle)
  const rattaches = directionGenerale?.rattaches ?? []

  return (
    <div
      ref={panneauRef}
      className={`org${sortie ? ' org-sortie' : ''}`}
      style={{ '--org-duree-sortie': `${DUREE_SORTIE}ms` }}
      role="dialog"
      aria-modal="true"
      aria-labelledby="org-titre"
    >
      {/* ---------- Barre du panneau ---------- */}
      <header className="org-barre">
        <span className="org-barre-icone" aria-hidden="true">
          <Icone nom="organigramme" taille={22} />
        </span>
        <div className="org-barre-texte">
          <h2 id="org-titre">{t('organisation.titre')}</h2>
          <p>{t('organisation.sousTitre')}</p>
        </div>
        <button
          ref={fermerRef}
          type="button"
          className="org-fermer"
          onClick={fermer}
          aria-label={t('organisation.fermer')}
          title={t('organisation.fermer')}
        >
          <Icone nom="croix" taille={20} />
        </button>
      </header>

      <div className="org-defilement">
        <div className="org-arbre">
          {/* ---------- Sommet : le PDG du Groupe ---------- */}
          <div className="org-sommet">
            <div className="org-pdg">
              <span className="org-pdg-kicker">{t('organisation.pdg.kicker')}</span>
              <strong className="org-pdg-titre">{t('organisation.pdg.titre')}</strong>
              {ENTITES_DU_PDG.map((e) => (
                <button
                  key={e.cle}
                  type="button"
                  className="org-pdg-aussi"
                  onClick={() => choisir(e.cle)}
                >
                  <Icone nom="lien" taille={15} />
                  {t('organisation.pdg.aussi', { entite: e.nom })}
                </button>
              ))}
            </div>
          </div>

          {/* ---------- Les entités ---------- */}
          <h3 className="visuellement-cache">{t('organisation.entitesTitre')}</h3>
          <ul className="org-entites">
            {ENTITES.map((e, i) => {
              const nb = organisationDe(e.cle).directions.length
              return (
                <li key={e.cle} style={{ '--c': e.couleur, '--i': i }}>
                  <button
                    type="button"
                    className="org-entite"
                    aria-pressed={e.cle === entite.cle}
                    aria-controls="org-detail"
                    onClick={() => choisir(e.cle)}
                  >
                    <span className="org-entite-logo">
                      <img src={e.logo} alt="" />
                    </span>
                    <span className="org-entite-nom">{e.nom}</span>
                    <span className={`org-entite-statut${nb ? '' : ' org-a-venir-statut'}`}>
                      {nb
                        ? t('organisation.nbDirections', { count: nb })
                        : t('organisation.aVenir')}
                    </span>
                  </button>
                </li>
              )
            })}
          </ul>

          {/* ---------- Directions de l'entité choisie ---------- */}
          <section
            key={entite.cle}
            ref={detailRef}
            id="org-detail"
            className="org-detail"
            style={{ '--c': entite.couleur }}
            aria-labelledby="org-detail-titre"
            aria-live="polite"
          >
            <header className="org-detail-entete">
              <span className="org-detail-logo">
                <img src={entite.logo} alt="" />
              </span>
              <div>
                <h3 id="org-detail-titre">{entite.nom}</h3>
                <p>{t(`activites.${entite.cle}`)}</p>
              </div>
              {directions.length > 0 && (
                <span className="org-detail-compte">
                  {t('organisation.nbDirections', { count: directions.length })}
                </span>
              )}
            </header>

            {directions.length > 0 ? (
              <>
                {directionGenerale?.parPdg && (
                  <div className="org-dg">
                    <span className="org-dg-icone" aria-hidden="true">
                      <Icone nom="lien" taille={18} />
                    </span>
                    <div className="org-dg-texte">
                      <b>{t('organisation.directionGenerale')}</b>
                      <span>{t('organisation.dgParPdg')}</span>
                    </div>
                    {rattaches.length > 0 && (
                      <ul className="org-dg-rattaches">
                        {rattaches.map((r) => (
                          <li key={r}>{t(`organisation.rattaches.${r}`)}</li>
                        ))}
                      </ul>
                    )}
                  </div>
                )}

                <div className="org-detail-sous-titre">
                  <h4>{t('organisation.directionsTitre')}</h4>
                  <p>{t('espace.directionsTexte')}</p>
                </div>
                <ul className="org-directions">
                  {directions.map((d, i) => {
                    const nbTableaux = rubriqueParCle(entite.cle, d.cle)?.rapports.length ?? 0
                    return (
                      <li key={d.cle} style={{ '--d': d.couleur, '--i': i }}>
                        <Link to={`/entite/${entite.cle}/${d.cle}`} className="org-direction">
                          <span className="org-sigle" translate="no">
                            {d.sigle}
                          </span>
                          <span className="org-direction-texte">
                            <b>{t(`organisation.directions.${d.cle}`)}</b>
                            <span>
                              {nbTableaux
                                ? t('espace.nbTableaux', { count: nbTableaux })
                                : t('espace.aVenir')}
                            </span>
                          </span>
                          <Icone nom="chevron" taille={18} className="org-direction-fleche" />
                        </Link>
                      </li>
                    )
                  })}
                </ul>
              </>
            ) : (
              <div className="org-a-venir">
                <span className="org-a-venir-icone" aria-hidden="true">
                  <Icone nom="organigramme" taille={26} />
                </span>
                <b>{t('organisation.aVenirTitre')}</b>
                <p>{t('organisation.aVenirTexte', { entite: entite.nom })}</p>
              </div>
            )}
          </section>
        </div>
      </div>
    </div>
  )
}

export default Organigramme
