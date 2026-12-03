/**
 * PAGE DE CONNEXION : sur le modèle de FDQ, aux couleurs de Neptune Holding Co.
 *
 * La photo de la station Neptune Oil de Ngodi Bakoko occupe tout l'écran ; seule la carte
 * de connexion, en verre dépoli, y est posée, avec en haut à droite le rappel de la
 * connexion sécurisée et le choix de la langue (FR | EN).
 * - Ordinateur : carte à gauche ; la photo est cadrée (Connexion.css) pour que la carte
 *   ne masque jamais le nom de la station ni l'emblème de l'auvent. Légende en bas à droite.
 * - Smartphone : carte centrée.
 * Une miniature floue (≈ 260 octets) s'affiche aussitôt ; la photo nette la recouvre en
 * fondu dès qu'elle est chargée, puis un lent « travelling » avant et un reflet animent la page.
 *
 * Connexion : le compte professionnel Microsoft (cas normal) et, s'il est activé dans .env,
 * le compte de démonstration, dont les paramètres sont affichés au-dessus du formulaire.
 */
import React, { useState } from 'react'
import { useTranslation } from 'react-i18next'

import logoHolding from 'src/assets/neptune-holding.webp'
import embleme from 'src/assets/neptune-oil-embleme.png'
import photoStation from 'src/assets/fond-station-ngodi-bakoko.webp'
import apercuStation from 'src/assets/fond-station-ngodi-bakoko-apercu.webp'
import Icone from 'src/composants/Icone'
import SelecteurLangue from 'src/composants/SelecteurLangue'
import Signature from 'src/composants/Signature'
import { ENTITES } from 'src/entites'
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

const Connexion = () => {
  const { t } = useTranslation()
  const { seConnecterAvecMicrosoft } = useAuth()
  const [erreur, setErreur] = useState(erreurMicrosoft())

  const microsoft = async () => {
    setErreur(null)
    try {
      await seConnecterAvecMicrosoft()
    } catch (e) {
      setErreur(e?.message ?? String(e))
    }
  }

  return (
    <div
      className="cnx"
      style={{
        '--cnx-photo': `url(${photoStation})`,
        '--cnx-apercu': `url(${apercuStation})`,
      }}
    >
      {/* Fond : aperçu flou instantané, photo, voile, reflet (purement décoratif) */}
      <div className="cnx-fond" aria-hidden="true">
        <div className="cnx-reflet" />
      </div>

      <div className="cnx-haut">
        <div className="cnx-securite" aria-hidden="true">
          <Icone nom="bouclier" taille={16} />
          {t('connexion.securisee')}
        </div>
        <SelecteurLangue surPhoto />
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

          <button
            type="button"
            className="cnx-bouton-microsoft"
            onClick={microsoft}
            disabled={!MICROSOFT_CONFIGURE}
          >
            <span className="cnx-bouton-microsoft-logo">
              <LogoMicrosoft />
            </span>
            {t('connexion.boutonMicrosoft')}
          </button>

          {erreur && (
            <p className="cnx-alerte" role="alert">
              {t('connexion.microsoftImpossible', { erreur })}
            </p>
          )}

          {DEMO_ACTIVE && (
            <div className="cnx-demo">
              <div className="cnx-separateur">
                <span>{t('connexion.ou')}</span>
              </div>
              {/* Version de démonstration : les paramètres du compte sont affichés */}
              <div className="cnx-demo-cadre">
                <b className="cnx-demo-titre">
                  <Icone nom="info" taille={16} />
                  {t('connexion.demo.titre')}
                </b>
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
              </div>
              <FormulaireDemo />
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

      {/* Bas de page à droite : la station à l'écran (ordinateur), puis la signature du service */}
      <footer className="cnx-bas">
        <div className="cnx-legende" aria-hidden="true">
          <img src={embleme} alt="" width={28} height={28} />
          <span>{t('connexion.legendePhoto')}</span>
        </div>
        <Signature className="cnx-signature" />
      </footer>
    </div>
  )
}

export default Connexion
