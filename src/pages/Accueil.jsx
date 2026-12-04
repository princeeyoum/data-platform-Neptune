/**
 * PAGE D'ACCUEIL
 * En-tête (logo, portail, choix de la langue, personne connectée), menu latéral marine
 * (chaque entité y ouvre son espace, comme « Ouvrir l'espace » sur sa carte),
 * bandeau d'accueil, les entités du Groupe (chacune ouvre son espace de tableaux de bord),
 * puis les espaces personnels (favoris, récemment consultés), vides pour l'instant.
 */
import { useCallback, useState } from 'react'
import { Link } from 'react-router-dom'
import { useTranslation } from 'react-i18next'

import logoHolding from 'src/assets/neptune-holding.webp'
import Icone from 'src/composants/Icone'
import LignesDeFlux from 'src/composants/LignesDeFlux'
import BasculeTheme from 'src/composants/BasculeTheme'
import SelecteurLangue from 'src/composants/SelecteurLangue'
import Signature from 'src/composants/Signature'
import Organigramme from 'src/composants/Organigramme'
import { ENTITES, ENTITE_PAR_DEFAUT } from 'src/donnees/entites'
import { rapportsDe } from 'src/donnees/rapports'
import { useAuth } from 'src/auth/AuthContext'
import { MODE_DEMO } from 'src/auth/demo'
import useHeureCameroun, { FUSEAU } from 'src/hooks/useHeureCameroun'
import usePreference from 'src/hooks/usePreference'
import useRequeteMedia from 'src/hooks/useRequeteMedia'
import useTiroir from 'src/hooks/useTiroir'
import { locale } from 'src/i18n'
import './Accueil.css'

/** Les trois piliers de CAP100 ; la lettre affichée est l'initiale du mot traduit. */
const PILIERS = ['coordonner', 'analyser', 'piloter']

/** Largeur à partir de laquelle le menu est à côté du contenu, et masquable (voir Accueil.css). */
const ECRAN_LARGE = '(min-width: 1001px)'

const initiales = (nom = '') =>
  nom
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((m) => m[0].toUpperCase())
    .join('')

/** Date du jour au Cameroun, dans la langue choisie (« Jeudi 3 décembre 2026 »). */
const dateDuJour = (date) => {
  const texte = date.toLocaleDateString(locale(), {
    timeZone: FUSEAU,
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  })
  return texte.charAt(0).toUpperCase() + texte.slice(1)
}

/**
 * Bandeau d'accueil : date et salutation selon l'heure du Cameroun (Bonjour, Bon après-midi,
 * Bonsoir), puis les trois piliers de CAP100. Seul ce bandeau se met à jour chaque minute.
 */
const Bienvenue = () => {
  const { t } = useTranslation()
  const { maintenant, moment } = useHeureCameroun()

  return (
    <section className="acc-bandeau" aria-labelledby="acc-bienvenue">
      <LignesDeFlux className="acc-bandeau-flux" surFonce />
      <span className="acc-bandeau-filigrane" aria-hidden="true">
        CAP100
      </span>
      <p className="acc-date">{dateDuJour(maintenant)}</p>
      <h1 id="acc-bienvenue">
        {t('accueil.bienvenue', { salutation: t(`accueil.salutation.${moment}`) })}
      </h1>
      <p className="acc-bandeau-texte">{t('accueil.bandeau')}</p>
      <ul className="acc-piliers">
        {PILIERS.map((cle) => {
          const mot = t(`accueil.piliers.${cle}.mot`)
          return (
            <li key={cle}>
              <b>
                {mot.charAt(0)}. <span>{mot}</span>
              </b>
              <p>{t(`accueil.piliers.${cle}.texte`)}</p>
            </li>
          )
        })}
      </ul>
    </section>
  )
}

/** Bas de la carte d'une entité : accès à son espace et nombre de tableaux de bord. */
const AccesEspace = ({ entite }) => {
  const { t } = useTranslation()
  const nombre = rapportsDe(entite.cle).length

  if (nombre === 0) {
    return (
      <div className="acc-entite-pied">
        <Icone nom="graphique" taille={16} />
        {t('accueil.bientot')}
      </div>
    )
  }
  return (
    <Link to={`/entite/${entite.cle}`} className="acc-espace">
      <Icone nom="graphique" taille={18} />
      <span className="acc-espace-texte">
        <b>{t('accueil.ouvrirEspace')}</b>
        <span>{t('espace.nbTableaux', { count: nombre })}</span>
      </span>
      <Icone nom="chevron" taille={18} className="acc-espace-fleche" />
    </Link>
  )
}

const allerA = (id) => (e) => {
  e.preventDefault()
  document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' })
}

const Accueil = () => {
  const { t } = useTranslation()
  const { utilisateur, seDeconnecter } = useAuth()
  const [menuOuvert, setMenuOuvert] = useState(false)
  const [organigramme, setOrganigramme] = useState(null) // clé de l'entité affichée, ou null
  const enDemo = utilisateur.mode === MODE_DEMO
  const nom = enDemo ? t('accueil.compteDemo') : utilisateur.nom
  const ouvrirOrganigramme = (cle = ENTITE_PAR_DEFAUT) => setOrganigramme(cle)

  // Menu latéral, piloté par le bouton ☰ de l'en-tête :
  // - grand écran : toujours là, il peut être masqué (choix mémorisé sur l'appareil) ;
  // - tablette, téléphone : un tiroir qui s'ouvre par-dessus la page (src/hooks/useTiroir.js).
  const ecranLarge = useRequeteMedia(ECRAN_LARGE)
  const [menuMasque, setMenuMasque] = usePreference('cap100-menu-masque', false)
  const fermerMenu = useCallback(() => setMenuOuvert(false), [])
  useTiroir(menuOuvert, fermerMenu, ECRAN_LARGE)

  const menuVisible = ecranLarge ? !menuMasque : menuOuvert
  const basculerMenu = () =>
    ecranLarge ? setMenuMasque((masque) => !masque) : setMenuOuvert((ouvert) => !ouvert)
  const libelleMenu = ecranLarge
    ? t(menuMasque ? 'accueil.afficherMenu' : 'accueil.masquerMenu')
    : t(menuOuvert ? 'accueil.fermerMenu' : 'accueil.ouvrirMenu')

  const classes = [
    'acc fond-portail',
    menuOuvert && 'acc-menu-ouvert',
    menuMasque && 'acc-menu-masque',
  ]

  return (
    <div className={classes.filter(Boolean).join(' ')}>
      {/* ---------- En-tête ---------- */}
      <header className="acc-entete">
        <button
          type="button"
          className="acc-bouton-menu"
          aria-label={libelleMenu}
          title={libelleMenu}
          aria-expanded={menuVisible}
          aria-controls="acc-menu"
          onClick={basculerMenu}
        >
          <Icone nom={!ecranLarge && menuOuvert ? 'croix' : 'menu'} />
        </button>
        <img src={logoHolding} alt="Neptune Holding Co." className="acc-logo" />
        <div className="acc-portail">
          <b>{t('app.portail')}</b>
          <span>{t('app.devise')}</span>
        </div>

        <SelecteurLangue className="acc-langue" />
        <BasculeTheme />

        <div className="acc-personne">
          <span className="acc-avatar" aria-hidden="true" title={nom}>
            {enDemo ? <Icone nom="utilisateur" taille={18} /> : initiales(nom)}
          </span>
          <div className="acc-personne-texte">
            <b>{nom}</b>
            <span>{enDemo ? t('accueil.modeDemo') : utilisateur.email}</span>
          </div>
          <button
            type="button"
            className="acc-deconnexion"
            onClick={seDeconnecter}
            title={t('accueil.seDeconnecter')}
          >
            <Icone nom="sortie" taille={18} />
            <span className="visuellement-cache">{t('accueil.seDeconnecter')}</span>
          </button>
        </div>
      </header>

      {/* ---------- Menu latéral ---------- */}
      <nav
        id="acc-menu"
        className="acc-menu"
        aria-label={t('accueil.menu.principal')}
        onClick={() => setMenuOuvert(false)}
      >
        <p className="acc-menu-titre">{t('accueil.menu.navigation')}</p>
        <a href="/" className="acc-menu-lien actif" aria-current="page" onClick={allerA('haut')}>
          <Icone nom="accueil" />
          {t('accueil.menu.accueil')}
        </a>
        <button type="button" className="acc-menu-lien" onClick={() => ouvrirOrganigramme()}>
          <Icone nom="organigramme" />
          {t('accueil.menu.organisation')}
        </button>

        <p className="acc-menu-titre">{t('accueil.menu.entites')}</p>
        {ENTITES.map((e) => (
          <Link key={e.cle} to={`/entite/${e.cle}`} className="acc-menu-lien">
            <span className="acc-menu-logo">
              <img src={e.logo} alt="" />
            </span>
            {e.nom}
          </Link>
        ))}

        <p className="acc-menu-titre">{t('accueil.menu.monEspace')}</p>
        <a href="#favoris" className="acc-menu-lien" onClick={allerA('favoris')}>
          <Icone nom="etoile" />
          {t('accueil.menu.favoris')}
        </a>
        <a href="#recents" className="acc-menu-lien" onClick={allerA('recents')}>
          <Icone nom="horloge" />
          {t('accueil.menu.recents')}
        </a>

        <div className="acc-menu-pied">
          {enDemo ? (
            <span>
              <Icone nom="info" taille={16} />
              {t('accueil.menu.sessionDemo')}
            </span>
          ) : (
            <span className="acc-securise">
              <Icone nom="bouclier" taille={16} />
              {t('accueil.menu.connexionMicrosoft')}
            </span>
          )}
          <span>
            <Icone nom="cadenas" taille={16} />
            {t('accueil.menu.groupe')}
          </span>
        </div>
      </nav>
      <div className="acc-voile" onClick={() => setMenuOuvert(false)} aria-hidden="true" />

      {/* ---------- Contenu ---------- */}
      <main className="acc-contenu" id="haut">
        <Bienvenue />

        <div className="acc-grille">
          <section aria-labelledby="acc-entites-titre">
            <div className="acc-section-entete">
              <h2 id="acc-entites-titre">{t('accueil.entitesTitre')}</h2>
              <button
                type="button"
                className="acc-bouton-organisation"
                onClick={() => ouvrirOrganigramme()}
              >
                <Icone nom="organigramme" taille={18} />
                {t('organisation.ouvrir')}
              </button>
            </div>
            <ul className="acc-entites">
              {ENTITES.map((e) => (
                <li key={e.cle} className="acc-entite" style={{ '--c': e.couleur }}>
                  <div className="acc-entite-logo">
                    <img src={e.logo} alt={e.nom} />
                    <button
                      type="button"
                      className="acc-entite-organisation"
                      onClick={() => ouvrirOrganigramme(e.cle)}
                      title={t('organisation.voirEntite', { entite: e.nom })}
                      aria-label={t('organisation.voirEntite', { entite: e.nom })}
                    >
                      <Icone nom="organigramme" taille={18} />
                    </button>
                  </div>
                  <h3>{e.nom}</h3>
                  <p>{t(`activites.${e.cle}`)}</p>
                  <AccesEspace entite={e} />
                </li>
              ))}
            </ul>
          </section>

          <aside className="acc-colonne">
            <section className="acc-carte" id="favoris" aria-labelledby="acc-favoris-titre">
              <h2 id="acc-favoris-titre">{t('accueil.favoris')}</h2>
              <div className="acc-vide">
                <Icone nom="etoile" taille={26} />
                <p>{t('accueil.favorisVide')}</p>
              </div>
            </section>

            <section className="acc-carte" id="recents" aria-labelledby="acc-recents-titre">
              <h2 id="acc-recents-titre">{t('accueil.recents')}</h2>
              <div className="acc-vide">
                <Icone nom="horloge" taille={26} />
                <p>{t('accueil.recentsVide')}</p>
              </div>
            </section>

            <section className="acc-carte acc-acces" aria-labelledby="acc-acces-titre">
              <h2 id="acc-acces-titre">{t('accueil.acces')}</h2>
              <p>
                <Icone nom="bouclier" taille={18} />
                {enDemo ? t('accueil.accesDemo') : t('accueil.accesMicrosoft')}
              </p>
              <p>
                <Icone nom="cadenas" taille={18} />
                {t('accueil.perimetre')}
              </p>
            </section>
          </aside>
        </div>

        <footer className="acc-pied">
          <Signature />
        </footer>
      </main>

      {/* Organisation du Groupe : panneau plein écran, sur cette même page */}
      {organigramme && (
        <Organigramme entiteInitiale={organigramme} onFermer={() => setOrganigramme(null)} />
      )}
    </div>
  )
}

export default Accueil
