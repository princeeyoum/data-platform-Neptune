/**
 * PAGE DE CONNEXION, aux couleurs de Neptune Holding Co. (fond « CAP100 moderne »).
 *
 * Fond clair : halos de couleur, quadrillage léger et faisceau de lignes de flux.
 * - Ordinateur : à gauche, la mosaïque du Groupe (Neptune Holding Co. et ses entités, en
 *   perspective) ; à droite, la carte de connexion.
 * - Tablette et smartphone : la carte seule, centrée sur le fond.
 * En haut à droite : le rappel de la connexion sécurisée et le choix de la langue (FR | EN).
 *
 * Connexion : avec les identifiants Microsoft (cas normal) : l'adresse e-mail ici, le mot de
 * passe ensuite sur la page de Microsoft. S'il est activé dans .env, le compte de
 * démonstration (sans Microsoft), dont les paramètres sont affichés au-dessus du formulaire.
 */
import { useId, useState } from 'react'
import { useTranslation } from 'react-i18next'

import logoHolding from 'src/assets/neptune-holding.webp'
import Icone from 'src/composants/Icone'
import MosaiqueGroupe from 'src/composants/MosaiqueGroupe'
import SelecteurLangue from 'src/composants/SelecteurLangue'
import { ENTITES } from 'src/donnees/entites'
import { useAuth } from 'src/auth/AuthContext'
import { MICROSOFT_CONFIGURE, erreurMicrosoft } from 'src/auth/microsoft'
import { DEMO_ACTIVE, PARAMETRES_DEMO } from 'src/auth/demo'
import './Connexion.css'

/** Logo Microsoft (quatre carrés), tel que Microsoft le fournit pour ses boutons de connexion. */
const LogoMicrosoft = () => (
  <svg width="20" height="20" viewBox="0 0 21 21" aria-hidden="true" focusable="false">
    <rect x="1" y="1" width="9" height="9" fill="#f25022" />
    <rect x="11" y="1" width="9" height="9" fill="#7fba00" />
    <rect x="1" y="11" width="9" height="9" fill="#00a4ef" />
    <rect x="11" y="11" width="9" height="9" fill="#ffb900" />
  </svg>
)

/**
 * Faisceau de sept lignes de flux, en bas de l'écran (repère 1920 x 1080, couvrant l'écran
 * sans déformation, traits d'épaisseur constante). Un signal lumineux parcourt lentement la
 * ligne centrale.
 */
const FLUX = Array.from({ length: 7 }, (_, k) => {
  const d = `M-50 ${960 + 14 * k}C500 ${860 + 10 * k} 900 ${1010 - 6 * k} 1350 ${760 + 9 * k}S1800 ${520 + 12 * k} 1990 ${430 + 14 * k}`
  return { d, opacite: 0.9 - 0.18 * Math.abs(k - 3), centrale: k === 3 }
})

const LignesDeFlux = () => (
  <svg className="cnx-flux" viewBox="0 0 1920 1080" preserveAspectRatio="xMidYMax slice">
    <defs>
      <linearGradient id="cnx-flux-degrade" x1="0" x2="1">
        <stop offset="0" stopColor="#2f7fc4" stopOpacity="0" />
        <stop offset=".5" stopColor="#2f7fc4" stopOpacity=".5" />
        <stop offset="1" stopColor="#22c3a6" stopOpacity="0" />
      </linearGradient>
    </defs>
    <g fill="none" stroke="url(#cnx-flux-degrade)">
      {FLUX.map(({ d, opacite, centrale }) => (
        <path
          key={d}
          d={d}
          strokeWidth={centrale ? 1.6 : 1}
          opacity={opacite}
          vectorEffect="non-scaling-stroke"
        />
      ))}
    </g>
    <path
      className="cnx-flux-signal"
      d={FLUX[3].d}
      pathLength="1"
      fill="none"
      stroke="#2f7fc4"
      strokeWidth="2.5"
      strokeLinecap="round"
      vectorEffect="non-scaling-stroke"
    />
  </svg>
)

const FormulaireDemo = () => {
  const { t } = useTranslation()
  const { seConnecterEnDemo } = useAuth()
  const [identifiant, setIdentifiant] = useState('')
  const [motDePasse, setMotDePasse] = useState('')
  const [voirMotDePasse, setVoirMotDePasse] = useState(false)
  const [refus, setRefus] = useState(false)

  const valider = (e) => {
    e.preventDefault()
    setRefus(!seConnecterEnDemo(identifiant, motDePasse))
  }

  return (
    <form className="cnx-demo-form" onSubmit={valider} noValidate>
      {/* Libellés lus par les lecteurs d'écran ; à l'écran, l'icône et le texte d'aide suffisent */}
      <label className="cnx-champ">
        <span className="visuellement-cache">{t('connexion.demo.identifiant')}</span>
        <span className="cnx-champ-saisie">
          <Icone nom="utilisateur" taille={18} />
          <input
            type="text"
            autoComplete="username"
            autoCapitalize="none"
            autoCorrect="off"
            spellCheck={false}
            enterKeyHint="next"
            placeholder={t('connexion.demo.identifiant')}
            value={identifiant}
            onChange={(e) => setIdentifiant(e.target.value)}
          />
        </span>
      </label>
      <label className="cnx-champ">
        <span className="visuellement-cache">{t('connexion.demo.motDePasse')}</span>
        <span className="cnx-champ-saisie">
          <Icone nom="cadenas" taille={18} />
          <input
            type={voirMotDePasse ? 'text' : 'password'}
            autoComplete="current-password"
            autoCapitalize="none"
            autoCorrect="off"
            spellCheck={false}
            enterKeyHint="go"
            placeholder={t('connexion.demo.motDePasse')}
            value={motDePasse}
            onChange={(e) => setMotDePasse(e.target.value)}
          />
          <button
            type="button"
            className="cnx-oeil"
            onClick={() => setVoirMotDePasse((v) => !v)}
            aria-label={t(voirMotDePasse ? 'connexion.demo.masquer' : 'connexion.demo.afficher')}
            aria-pressed={voirMotDePasse}
          >
            <Icone nom={voirMotDePasse ? 'oeilBarre' : 'oeil'} taille={18} />
          </button>
        </span>
      </label>
      {refus && (
        <p className="cnx-alerte" role="alert">
          {t('connexion.demo.refus')}
        </p>
      )}
      <button type="submit" className="cnx-bouton-demo">
        {t('connexion.demo.entrer')}
      </button>
    </form>
  )
}

/** Forme d'une adresse e-mail (le compte lui-même est vérifié par Microsoft). */
const FORME_EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

/**
 * Connexion Microsoft, en deux temps :
 * 1. l'adresse e-mail Microsoft, saisie ici ;
 * 2. le mot de passe Microsoft, saisi sur la page sécurisée de Microsoft, adresse déjà
 *    remplie (jamais sur le portail : voir src/auth/microsoft.js).
 */
const FormulaireMicrosoft = () => {
  const { t } = useTranslation()
  const { seConnecterAvecMicrosoft } = useAuth()
  const id = useId()
  const [email, setEmail] = useState('')
  const [invalide, setInvalide] = useState(false)
  const [envoi, setEnvoi] = useState(false)
  const [erreur, setErreur] = useState(erreurMicrosoft())

  const valider = async (e) => {
    e.preventDefault()
    const adresse = email.trim()
    if (!FORME_EMAIL.test(adresse)) {
      setInvalide(true)
      return
    }
    setInvalide(false)
    setErreur(null)
    setEnvoi(true)
    try {
      await seConnecterAvecMicrosoft(adresse)
    } catch (err) {
      setErreur(err?.message ?? String(err))
      setEnvoi(false)
    }
  }

  return (
    <form className="cnx-microsoft" onSubmit={valider} noValidate>
      <fieldset disabled={!MICROSOFT_CONFIGURE || envoi}>
        <label className="cnx-etiquette" htmlFor={`${id}-email`}>
          {t('connexion.email')}
        </label>
        <span className="cnx-champ-saisie">
          <Icone nom="enveloppe" taille={18} />
          <input
            id={`${id}-email`}
            type="email"
            inputMode="email"
            autoComplete="username"
            autoCapitalize="none"
            autoCorrect="off"
            spellCheck={false}
            enterKeyHint="go"
            placeholder={t('connexion.emailExemple')}
            value={email}
            onChange={(e) => {
              setEmail(e.target.value)
              setInvalide(false)
            }}
            aria-invalid={invalide}
            aria-describedby={invalide ? `${id}-invalide` : `${id}-etape`}
          />
        </span>
        {invalide && (
          <p id={`${id}-invalide`} className="cnx-alerte" role="alert">
            {t('connexion.emailInvalide')}
          </p>
        )}

        <button type="submit" className="cnx-bouton-microsoft">
          <span className="cnx-bouton-microsoft-logo">
            <LogoMicrosoft />
          </span>
          {t(envoi ? 'connexion.redirection' : 'connexion.boutonMicrosoft')}
        </button>
      </fieldset>

      {/* Ce qui suit : le mot de passe, sur la page de Microsoft */}
      <p id={`${id}-etape`} className="cnx-etape">
        <Icone nom="cadenas" taille={14} />
        {t('connexion.etapeMotDePasse')}
      </p>

      {erreur && (
        <p className="cnx-alerte" role="alert">
          {t('connexion.microsoftImpossible', { erreur })}
        </p>
      )}
    </form>
  )
}

const Connexion = () => {
  const { t } = useTranslation()

  return (
    <div className="cnx">
      {/* Fond : halos, quadrillage, lignes de flux, grain (purement décoratif) */}
      <div className="cnx-fond" aria-hidden="true">
        <LignesDeFlux />
      </div>

      {/* Ordinateur : la mosaïque du Groupe, à gauche de la carte */}
      <div className="cnx-vitrine">
        <MosaiqueGroupe />
      </div>

      <div className="cnx-haut">
        <div className="cnx-securite" aria-hidden="true">
          <Icone nom="bouclier" taille={16} />
          {t('connexion.securisee')}
        </div>
        <SelecteurLangue enVerre />
      </div>

      <main className="cnx-zone">
        <div className="cnx-carte">
          {/* En-tête : le Groupe, puis le portail et son accroche */}
          <header className="cnx-entete">
            <img src={logoHolding} alt="Neptune Holding Co." className="cnx-logo" />
            <div className="cnx-sigle">{t('app.portail')}</div>
            <div className="cnx-nom">{t('app.plateforme')}</div>
            <p className="cnx-accroche">{t('app.devise')}</p>
          </header>

          <h1 className="cnx-titre">{t('connexion.titre')}</h1>
          <p className="cnx-sous-titre">{t('connexion.sousTitre')}</p>

          <FormulaireMicrosoft />

          {DEMO_ACTIVE && (
            <div className="cnx-demo">
              <div className="cnx-separateur">
                <span>{t('connexion.ou')}</span>
              </div>
              {/* Démonstration, repliée : la connexion Microsoft reste la seule évidente.
                  Une fois dépliée, les paramètres du compte sont affichés. */}
              <details className="cnx-demo-volet">
                <summary className="cnx-demo-titre">
                  <Icone nom="info" taille={16} />
                  <span>{t('connexion.demo.titre')}</span>
                  <Icone nom="chevron" taille={16} className="cnx-demo-chevron" />
                </summary>
                <div className="cnx-demo-contenu">
                  <dl className="cnx-demo-parametres">
                    <div>
                      <dt>{t('connexion.demo.identifiant')}</dt>
                      <dd translate="no">{PARAMETRES_DEMO.identifiant}</dd>
                    </div>
                    <div>
                      <dt>{t('connexion.demo.motDePasse')}</dt>
                      <dd translate="no">{PARAMETRES_DEMO.motDePasse}</dd>
                    </div>
                  </dl>
                  <FormulaireDemo />
                </div>
              </details>
            </div>
          )}

          <footer className="cnx-pied">
            <p>
              <Icone nom="cadenas" taille={14} />
              {t('connexion.reserve')}
            </p>
            <ul className="cnx-entites" aria-label={t('connexion.entitesGroupe')}>
              {ENTITES.map((e) => (
                <li key={e.cle} title={e.nom}>
                  <img src={e.logo} alt={e.nom} />
                </li>
              ))}
            </ul>
          </footer>
        </div>
      </main>
    </div>
  )
}

export default Connexion
