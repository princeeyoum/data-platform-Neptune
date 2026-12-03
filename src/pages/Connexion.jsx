/**
 * PAGE DE CONNEXION
 * À gauche, le portail (marine) : ce qu'il apporte et les 6 entités du Groupe.
 * À droite, la connexion : le compte professionnel Microsoft, et en dessous, si elle est
 * activée (.env), l'entrée du compte de démonstration.
 */
import React, { useState } from 'react'

import logoHolding from 'src/assets/neptune-holding.webp'
import Icone from 'src/composants/Icone'
import { ENTITES } from 'src/entites'
import { useAuth } from 'src/auth/AuthContext'
import { MICROSOFT_CONFIGURE, erreurMicrosoft } from 'src/auth/microsoft'
import { DEMO_ACTIVE } from 'src/auth/demo'
import './Connexion.css'

const PILIERS = [
  { lettre: 'C.', mot: 'Coordonner' },
  { lettre: 'A.', mot: 'Analyser' },
  { lettre: 'P.', mot: 'Piloter' },
  { lettre: '6', mot: 'entités' },
]

const GARANTIES = [
  {
    icone: 'cadenas',
    titre: 'Aucun nouveau mot de passe',
    texte: 'Le même identifiant que votre messagerie.',
  },
  {
    icone: 'telephone',
    titre: 'Double vérification',
    texte: 'Un code de confirmation sur votre téléphone.',
  },
  {
    icone: 'bouclier',
    titre: 'Accès selon votre périmètre',
    texte: 'Chacun ne voit que les données qui le concernent.',
  },
]

const FormulaireDemo = () => {
  const { seConnecterEnDemo } = useAuth()
  const [identifiant, setIdentifiant] = useState('')
  const [motDePasse, setMotDePasse] = useState('')
  const [refus, setRefus] = useState(false)

  const valider = (e) => {
    e.preventDefault()
    setRefus(!seConnecterEnDemo(identifiant, motDePasse))
  }

  return (
    <form className="cnx-demo-form" onSubmit={valider} noValidate>
      <label>
        <span>Identifiant</span>
        <input
          type="text"
          autoComplete="username"
          value={identifiant}
          onChange={(e) => setIdentifiant(e.target.value)}
          required
          autoFocus
        />
      </label>
      <label>
        <span>Mot de passe</span>
        <input
          type="password"
          autoComplete="current-password"
          value={motDePasse}
          onChange={(e) => setMotDePasse(e.target.value)}
          required
        />
      </label>
      {refus && (
        <p className="cnx-erreur" role="alert">
          Identifiant ou mot de passe de démonstration incorrect.
        </p>
      )}
      <button type="submit" className="cnx-bouton-secondaire">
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
    <div className="cnx">
      {/* ---------- Le portail ---------- */}
      <section className="cnx-vitrine" aria-labelledby="cnx-titre">
        <div className="cnx-vitrine-fond" aria-hidden="true">
          <span className="cnx-arc" />
          <span className="cnx-filigrane">CAP100</span>
        </div>

        <div className="cnx-vitrine-haut">
          <p className="cnx-surtitre">Neptune Holding Co., plateforme décisionnelle</p>
          <h1 id="cnx-titre" className="cnx-titre">
            Portail CAP100
          </h1>
          <p className="cnx-accroche">
            Tous les tableaux de bord du Groupe, au même endroit, accessibles depuis n’importe quel
            poste en toute sécurité.
          </p>
          <ul className="cnx-piliers">
            {PILIERS.map((p) => (
              <li key={p.mot}>
                <b>{p.lettre}</b>
                <span>{p.mot}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="cnx-vitrine-bas">
          <p className="cnx-surtitre">6 entités, 1 plateforme</p>
          <ul className="cnx-entites">
            {ENTITES.map((e) => (
              <li key={e.cle} title={e.nom}>
                <img src={e.logo} alt={e.nom} />
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* ---------- La connexion ---------- */}
      <main className="cnx-panneau">
        <div className="cnx-carte">
          <img src={logoHolding} alt="Neptune Holding Co." className="cnx-logo" />

          <h2 className="cnx-h2">Connexion unique</h2>
          <p className="cnx-sous-titre">
            Votre compte professionnel Microsoft, celui d’Outlook et de Teams.
          </p>

          <button
            type="button"
            className="cnx-bouton-microsoft"
            onClick={microsoft}
            disabled={!MICROSOFT_CONFIGURE}
          >
            <Icone nom="cle" taille={22} />
            Se connecter avec mon compte Microsoft
          </button>
          {!MICROSOFT_CONFIGURE && (
            <p className="cnx-note">
              <Icone nom="info" taille={16} />
              La connexion Microsoft sera ouverte dès que la DSI aura créé l’application du portail
              dans Entra ID.
            </p>
          )}
          {erreur && (
            <p className="cnx-erreur" role="alert">
              Connexion Microsoft impossible : {erreur}
            </p>
          )}

          <div className="cnx-separateur">
            <span>sécurité renforcée</span>
          </div>

          <ul className="cnx-garanties">
            {GARANTIES.map((g) => (
              <li key={g.titre}>
                <span className="cnx-garantie-icone">
                  <Icone nom={g.icone} />
                </span>
                <div>
                  <b>{g.titre}</b>
                  <span>{g.texte}</span>
                </div>
              </li>
            ))}
          </ul>

          {DEMO_ACTIVE && (
            <div className="cnx-demo">
              <button
                type="button"
                className="cnx-demo-lien"
                aria-expanded={demoOuverte}
                onClick={() => setDemoOuverte((o) => !o)}
              >
                <Icone nom="utilisateur" taille={16} />
                Accès de démonstration
              </button>
              {demoOuverte && <FormulaireDemo />}
            </div>
          )}

          <p className="cnx-pied">
            <Icone nom="cadenas" taille={14} />
            Accès réservé aux collaborateurs autorisés de Neptune Holding Co. et de ses filiales.
          </p>
        </div>
      </main>
    </div>
  )
}

export default Connexion
