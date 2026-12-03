/**
 * PAGE D'ACCUEIL
 * En-tête (logo, portail, personne connectée), menu latéral marine, bandeau d'accueil,
 * les 6 entités du Groupe, puis les espaces personnels (favoris, récemment consultés).
 * Aucun chiffre n'est inventé : les tableaux de bord Power BI viendront remplir ces espaces.
 */
import React, { useState } from 'react'

import logoHolding from 'src/assets/neptune-holding.webp'
import Icone from 'src/composants/Icone'
import { ENTITES } from 'src/entites'
import { useAuth } from 'src/auth/AuthContext'
import './Accueil.css'

const PILIERS = [
  { lettre: 'C.', mot: 'Coordonner', texte: 'les directions du Groupe et ses entités' },
  { lettre: 'A.', mot: 'Analyser', texte: 'avec les mêmes définitions partout' },
  { lettre: 'P.', mot: 'Piloter', texte: 'à partir de chiffres fiables et partagés' },
]

const initiales = (nom = '') =>
  nom
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((m) => m[0].toUpperCase())
    .join('')

const dateDuJour = () => {
  const texte = new Date().toLocaleDateString('fr-FR', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  })
  return texte.charAt(0).toUpperCase() + texte.slice(1)
}

const allerA = (id) => (e) => {
  e.preventDefault()
  document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' })
}

const Accueil = () => {
  const { utilisateur, seDeconnecter } = useAuth()
  const [menuOuvert, setMenuOuvert] = useState(false)
  const enDemo = utilisateur.mode === 'demo'

  return (
    <div className={`acc${menuOuvert ? ' acc-menu-ouvert' : ''}`}>
      {/* ---------- En-tête ---------- */}
      <header className="acc-entete">
        <button
          type="button"
          className="acc-bouton-menu"
          aria-label="Ouvrir le menu"
          aria-expanded={menuOuvert}
          onClick={() => setMenuOuvert((o) => !o)}
        >
          <Icone nom="menu" />
        </button>
        <img src={logoHolding} alt="Neptune Holding Co." className="acc-logo" />
        <div className="acc-portail">
          <b>Portail CAP100</b>
          <span>Coordonner, Analyser, Piloter</span>
        </div>

        <div className="acc-personne">
          <span className="acc-avatar" aria-hidden="true">
            {enDemo ? <Icone nom="utilisateur" taille={18} /> : initiales(utilisateur.nom)}
          </span>
          <div className="acc-personne-texte">
            <b>{utilisateur.nom}</b>
            <span>{enDemo ? 'Mode démonstration' : utilisateur.email}</span>
          </div>
          <button
            type="button"
            className="acc-deconnexion"
            onClick={seDeconnecter}
            title="Se déconnecter"
          >
            <Icone nom="sortie" taille={18} />
            <span className="visuellement-cache">Se déconnecter</span>
          </button>
        </div>
      </header>

      {/* ---------- Menu latéral ---------- */}
      <nav className="acc-menu" aria-label="Menu principal" onClick={() => setMenuOuvert(false)}>
        <p className="acc-menu-titre">Navigation</p>
        <a href="/" className="acc-menu-lien actif" aria-current="page" onClick={allerA('haut')}>
          <Icone nom="accueil" />
          Accueil
        </a>

        <p className="acc-menu-titre">Entités</p>
        {ENTITES.map((e) => (
          <a
            key={e.cle}
            href={`#entite-${e.cle}`}
            className="acc-menu-lien"
            onClick={allerA(`entite-${e.cle}`)}
          >
            <span className="acc-menu-logo">
              <img src={e.logo} alt="" />
            </span>
            {e.nom}
          </a>
        ))}

        <p className="acc-menu-titre">Mon espace</p>
        <a href="#favoris" className="acc-menu-lien" onClick={allerA('favoris')}>
          <Icone nom="etoile" />
          Favoris
        </a>
        <a href="#recents" className="acc-menu-lien" onClick={allerA('recents')}>
          <Icone nom="horloge" />
          Récemment consultés
        </a>

        <div className="acc-menu-pied">
          {enDemo ? (
            <span>
              <Icone nom="info" taille={16} />
              Session de démonstration
            </span>
          ) : (
            <span className="acc-securise">
              <Icone nom="bouclier" taille={16} />
              Connexion sécurisée Microsoft
            </span>
          )}
          <span>
            <Icone nom="cadenas" taille={16} />
            Neptune Holding Co. et ses filiales
          </span>
        </div>
      </nav>
      <div className="acc-voile" onClick={() => setMenuOuvert(false)} aria-hidden="true" />

      {/* ---------- Contenu ---------- */}
      <main className="acc-contenu" id="haut">
        <section className="acc-bandeau" aria-labelledby="acc-bienvenue">
          <span className="acc-bandeau-filigrane" aria-hidden="true">
            CAP100
          </span>
          <p className="acc-date">{dateDuJour()}</p>
          <h1 id="acc-bienvenue">Bonjour, bienvenue sur le Portail CAP100</h1>
          <p className="acc-bandeau-texte">
            Les tableaux de bord des 6 entités du Groupe, réunis au même endroit.
          </p>
          <ul className="acc-piliers">
            {PILIERS.map((p) => (
              <li key={p.mot}>
                <b>
                  {p.lettre} <span>{p.mot}</span>
                </b>
                <p>{p.texte}</p>
              </li>
            ))}
          </ul>
        </section>

        <div className="acc-grille">
          <section aria-labelledby="acc-entites-titre">
            <div className="acc-section-entete">
              <h2 id="acc-entites-titre">Les entités du Groupe</h2>
            </div>
            <ul className="acc-entites">
              {ENTITES.map((e) => (
                <li
                  key={e.cle}
                  id={`entite-${e.cle}`}
                  className="acc-entite"
                  style={{ '--c': e.couleur }}
                >
                  <div className="acc-entite-logo">
                    <img src={e.logo} alt={e.nom} />
                  </div>
                  <h3>{e.nom}</h3>
                  <p>{e.activite}</p>
                  <div className="acc-entite-pied">
                    <Icone nom="graphique" taille={16} />
                    Tableaux de bord bientôt disponibles
                  </div>
                </li>
              ))}
            </ul>
          </section>

          <aside className="acc-colonne">
            <section className="acc-carte" id="favoris" aria-labelledby="acc-favoris-titre">
              <h2 id="acc-favoris-titre">Mes favoris</h2>
              <div className="acc-vide">
                <Icone nom="etoile" taille={26} />
                <p>Vos tableaux de bord favoris apparaîtront ici.</p>
              </div>
            </section>

            <section className="acc-carte" id="recents" aria-labelledby="acc-recents-titre">
              <h2 id="acc-recents-titre">Récemment consultés</h2>
              <div className="acc-vide">
                <Icone nom="horloge" taille={26} />
                <p>Les derniers tableaux de bord ouverts s’afficheront ici.</p>
              </div>
            </section>

            <section className="acc-carte acc-acces" aria-labelledby="acc-acces-titre">
              <h2 id="acc-acces-titre">Votre accès</h2>
              <p>
                <Icone nom="bouclier" taille={18} />
                {enDemo
                  ? 'Compte de démonstration : aucun tableau de bord n’est relié.'
                  : 'Connecté avec votre compte professionnel Microsoft.'}
              </p>
              <p>
                <Icone nom="cadenas" taille={18} />
                Chacun ne voit que les données qui le concernent.
              </p>
            </section>
          </aside>
        </div>
      </main>
    </div>
  )
}

export default Accueil
