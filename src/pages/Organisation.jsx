/**
 * ORGANISATION DU GROUPE : une page du parcours, avec la même barre que les espaces des
 * entités (retour, langue, thème, compte) et son fil d'Ariane.
 *
 *   /organisation        l'entité par défaut est choisie
 *   /organisation/ctf    l'entité choisie est dans l'adresse : en revenant d'une direction
 *                        (bouton ou geste « retour »), on la retrouve, à la même hauteur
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
 */
import { useEffect, useRef } from 'react'
import { Link, Navigate, useNavigate, useParams } from 'react-router-dom'
import { useTranslation } from 'react-i18next'

import Icone from 'src/composants/Icone'
import BarrePage from 'src/composants/BarrePage'
import { ENTITES, ENTITE_PAR_DEFAUT } from 'src/donnees/entites'
import { organisationDe } from 'src/donnees/organisation'
import { adresseEspace, rapportsDe, rubriqueParCle } from 'src/donnees/rapports'
import './Organisation.css'

const mouvementReduit = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches

/** Entités dont le PDG du Groupe est aussi le Directeur Général (pour sa carte). */
const ENTITES_DU_PDG = ENTITES.filter((e) => organisationDe(e.cle).directionGenerale?.parPdg)

const Organisation = () => {
  const { t } = useTranslation()
  const { entite: cleEntite } = useParams()
  const naviguer = useNavigate()
  const detailRef = useRef(null)
  const amenerDetail = useRef(false)

  const entite = ENTITES.find((e) => e.cle === (cleEntite ?? ENTITE_PAR_DEFAUT))

  // Sur téléphone et tablette, les directions sont sous les entités : après un choix, on
  // les amène à l'écran si elles n'y sont pas
  useEffect(() => {
    if (!amenerDetail.current) return
    amenerDetail.current = false
    const detail = detailRef.current
    if (detail && detail.getBoundingClientRect().top > window.innerHeight * 0.6) {
      detail.scrollIntoView({ behavior: mouvementReduit() ? 'auto' : 'smooth', block: 'start' })
    }
  }, [entite?.cle])

  if (!entite) return <Navigate to="/organisation" replace />

  // L'entité choisie va dans l'adresse, sans nouvelle entrée d'historique ni retour en haut
  const choisir = (cle) => {
    if (cle === entite.cle) return
    amenerDetail.current = true
    naviguer(`/organisation/${cle}`, { replace: true, preventScrollReset: true })
  }

  const { directionGenerale, directions } = organisationDe(entite.cle)
  const rattaches = directionGenerale?.rattaches ?? []

  return (
    <div className="org fond-portail">
      <BarrePage
        retour={{ vers: '/', libelle: t('organisation.retour') }}
        visuel={{ icone: 'organigramme' }}
        titre={t('organisation.titre')}
        sousTitre={t('organisation.sousTitre')}
        ariane={[
          { libelle: t('navigation.accueil'), vers: '/' },
          { libelle: t('organisation.titre') },
        ]}
      />

      <main className="org-arbre">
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
        <h2 className="visuellement-cache">{t('organisation.entitesTitre')}</h2>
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
                    {nb ? t('organisation.nbDirections', { count: nb }) : t('organisation.aVenir')}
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
                      <Link
                        to={`/entite/${entite.cle}/${d.cle}`}
                        className="org-direction"
                        viewTransition
                      >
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
              {/* Ses tableaux de bord, en attendant les directions */}
              {rapportsDe(entite.cle).length > 0 && (
                <Link to={adresseEspace(entite.cle)} className="org-a-venir-lien" viewTransition>
                  <Icone nom="graphique" taille={17} />
                  {t('organisation.voirTableaux', { entite: entite.nom })}
                  <Icone nom="chevron" taille={16} />
                </Link>
              )}
            </div>
          )}
        </section>
      </main>
    </div>
  )
}

export default Organisation
