/**
 * PAGE DE CONNEXION : sur le modèle de FDQ, aux couleurs de Neptune Holding Co.
 *
 * La photo de la station Neptune Oil de Ngodi Bakoko occupe tout l'écran ; seule la carte
 * de connexion, en verre dépoli, y est posée.
 * - Ordinateur : carte à gauche ; la photo est cadrée (Connexion.css) pour que la carte
 *   ne masque jamais le nom de la station ni l'emblème de l'auvent. Légende en bas à droite.
 * - Smartphone : carte centrée.
 * Une miniature floue (≈ 260 octets) s'affiche aussitôt ; la photo nette la recouvre en
 * fondu dès qu'elle est chargée, puis un lent « travelling » avant et un reflet animent la page.
 *
 * Connexion : le compte professionnel Microsoft (cas normal) et, s'il est activé dans .env,
 * le compte de démonstration.
 */
import React, { useState } from 'react'

import logoHolding from 'src/assets/neptune-holding.webp'
import embleme from 'src/assets/neptune-oil-embleme.png'
import photoStation from 'src/assets/fond-station-ngodi-bakoko.webp'
import apercuStation from 'src/assets/fond-station-ngodi-bakoko-apercu.webp'
import Icone from 'src/composants/Icone'
import { ENTITES } from 'src/entites'
import { useAuth } from 'src/auth/AuthContext'
import { MICROSOFT_CONFIGURE, erreurMicrosoft } from 'src/auth/microsoft'
import { DEMO_ACTIVE } from 'src/auth/demo'
import './Connexion.css'

const GARANTIES = [
  { icone: 'cadenas', texte: 'Aucun nouveau mot de passe' },
  { icone: 'telephone', texte: 'Double vérification' },
  { icone: 'bouclier', texte: 'Accès selon votre périmètre' },
]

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
      <label className="cnx-champ">
        <span className="cnx-champ-libelle">Identifiant</span>
        <span className="cnx-champ-saisie">
          <Icone nom="utilisateur" taille={18} />
          <input
            type="text"
            autoComplete="username"
            placeholder="Identifiant de démonstration"
            value={identifiant}
            onChange={(e) => setIdentifiant(e.target.value)}
            autoFocus
          />
        </span>
      </label>
      <label className="cnx-champ">
        <span className="cnx-champ-libelle">Mot de passe</span>
        <span className="cnx-champ-saisie">
          <Icone nom="cadenas" taille={18} />
          <input
            type={voirMotDePasse ? 'text' : 'password'}
            autoComplete="current-password"
            placeholder="Mot de passe"
            value={motDePasse}
            onChange={(e) => setMotDePasse(e.target.value)}
          />
          <button
            type="button"
            className="cnx-oeil"
            onClick={() => setVoirMotDePasse((v) => !v)}
            aria-label={voirMotDePasse ? 'Masquer le mot de passe' : 'Afficher le mot de passe'}
            aria-pressed={voirMotDePasse}
          >
            <Icone nom={voirMotDePasse ? 'oeilBarre' : 'oeil'} taille={18} />
          </button>
        </span>
      </label>
      {refus && (
        <p className="cnx-alerte" role="alert">
          Identifiant ou mot de passe de démonstration incorrect.
        </p>
      )}
      <button type="submit" className="cnx-bouton-demo">
        Entrer en démonstration
      </button>
    </form>
  )
}

const Connexion = () => {
  const { seConnecterAvecMicrosoft } = useAuth()
  const [demoOuverte, setDemoOuverte] = useState(false)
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

      <div className="cnx-securite" aria-hidden="true">
        <Icone nom="bouclier" taille={16} />
        Connexion sécurisée
      </div>

      <div className="cnx-legende" aria-hidden="true">
        <img src={embleme} alt="" width={28} height={28} />
        <span>Station Neptune Oil / Ngodi Bakoko</span>
      </div>

      <main className="cnx-zone">
        <div className="cnx-carte">
          {/* En-tête : le Groupe, puis le portail et son accroche */}
          <header className="cnx-entete">
            <img src={logoHolding} alt="Neptune Holding Co." className="cnx-logo" />
            <div className="cnx-sigle">Portail CAP100</div>
            <div className="cnx-nom">Plateforme décisionnelle du Groupe</div>
            <p className="cnx-accroche">Coordonner, Analyser, Piloter</p>
          </header>

          <h1 className="cnx-titre">Connexion</h1>
          <p className="cnx-sous-titre">
            Avec votre compte professionnel Microsoft, celui d’Outlook et de Teams.
          </p>

          <button
            type="button"
            className="cnx-bouton-microsoft"
            onClick={microsoft}
            disabled={!MICROSOFT_CONFIGURE}
          >
            <span className="cnx-bouton-microsoft-logo">
              <LogoMicrosoft />
            </span>
            Se connecter avec Microsoft
          </button>

          {!MICROSOFT_CONFIGURE && (
            <p className="cnx-info">
              <Icone nom="info" taille={16} />
              Connexion Microsoft bientôt disponible : la DSI finalise l’enregistrement du portail
              dans Entra ID.
            </p>
          )}
          {erreur && (
            <p className="cnx-alerte" role="alert">
              Connexion Microsoft impossible : {erreur}
            </p>
          )}

          <ul className="cnx-garanties">
            {GARANTIES.map((g) => (
              <li key={g.texte}>
                <Icone nom={g.icone} taille={16} />
                {g.texte}
              </li>
            ))}
          </ul>

          {DEMO_ACTIVE && (
            <div className="cnx-demo">
              <div className="cnx-separateur">
                <span>ou</span>
              </div>
              {demoOuverte ? (
                <div className="cnx-demo-cadre">
                  <div className="cnx-demo-entete">
                    <b>Environnement de démonstration</b>
                    <button
                      type="button"
                      className="cnx-demo-fermer"
                      onClick={() => setDemoOuverte(false)}
                      aria-label="Fermer l’accès de démonstration"
                    >
                      ×
                    </button>
                  </div>
                  <FormulaireDemo />
                </div>
              ) : (
                <button
                  type="button"
                  className="cnx-bouton-ouvrir-demo"
                  onClick={() => setDemoOuverte(true)}
                >
                  <Icone nom="utilisateur" taille={18} />
                  Accès de démonstration
                </button>
              )}
            </div>
          )}

          <footer className="cnx-pied">
            <p>
              <Icone nom="cadenas" taille={14} />
              Accès réservé aux collaborateurs autorisés de Neptune Holding Co. et de ses filiales.
            </p>
            <ul className="cnx-entites" aria-label="Les entités du Groupe">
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
