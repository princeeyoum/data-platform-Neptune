/**
 * MENU DU COMPTE : l'avatar de la personne connectée, en haut à droite de chaque page.
 *
 * - Un clic ouvre un petit panneau : qui est connecté (nom et adresse, ou mode
 *   démonstration), puis « Se déconnecter ». La déconnexion est ainsi possible depuis
 *   n'importe quelle page, sans risque de la déclencher d'un geste malheureux.
 * - Le panneau se ferme au clic à l'extérieur, avec Échap (le focus revient sur l'avatar)
 *   ou en changeant de page.
 *
 *   <MenuCompte />            dans la barre d'un espace ou de l'organisation du Groupe
 *   <MenuCompte detaille />   dans l'en-tête de l'accueil : nom et adresse à côté de
 *                             l'avatar quand la place le permet
 */
import { useEffect, useId, useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'

import Icone from 'src/composants/Icone'
import { useAuth } from 'src/auth/AuthContext'
import { MODE_DEMO } from 'src/auth/demo'
import './MenuCompte.css'

const initiales = (nom = '') =>
  nom
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((m) => m[0].toUpperCase())
    .join('')

const Avatar = ({ enDemo, nom }) => (
  <span className="compte-avatar" aria-hidden="true">
    {enDemo ? <Icone nom="utilisateur" taille={18} /> : initiales(nom)}
  </span>
)

const MenuCompte = ({ detaille = false }) => {
  const { t } = useTranslation()
  const { utilisateur, seDeconnecter } = useAuth()
  const [ouvert, setOuvert] = useState(false)
  const [enCours, setEnCours] = useState(false)
  const racineRef = useRef(null)
  const boutonRef = useRef(null)
  const idPanneau = useId()

  const enDemo = utilisateur.mode === MODE_DEMO
  const nom = enDemo ? t('compte.demo') : utilisateur.nom
  const detail = enDemo ? t('compte.modeDemo') : utilisateur.email

  // Panneau ouvert : un clic ailleurs ou Échap le referme
  useEffect(() => {
    if (!ouvert) return undefined
    const surClic = (e) => {
      if (!racineRef.current?.contains(e.target)) setOuvert(false)
    }
    const surTouche = (e) => {
      if (e.key !== 'Escape') return
      setOuvert(false)
      boutonRef.current?.focus()
    }
    document.addEventListener('pointerdown', surClic)
    document.addEventListener('keydown', surTouche)
    return () => {
      document.removeEventListener('pointerdown', surClic)
      document.removeEventListener('keydown', surTouche)
    }
  }, [ouvert])

  const deconnecter = async () => {
    setEnCours(true)
    try {
      await seDeconnecter()
    } catch {
      setEnCours(false)
    }
  }

  const classes = ['compte', detaille && 'compte-detaille', ouvert && 'compte-ouvert']

  return (
    <div ref={racineRef} className={classes.filter(Boolean).join(' ')}>
      <button
        ref={boutonRef}
        type="button"
        className="compte-bouton"
        aria-expanded={ouvert}
        aria-controls={idPanneau}
        aria-label={t('compte.ouvrir', { nom })}
        title={nom}
        onClick={() => setOuvert((o) => !o)}
      >
        <Avatar enDemo={enDemo} nom={nom} />
        {detaille && (
          <span className="compte-texte" aria-hidden="true">
            <b>{nom}</b>
            <span>{detail}</span>
          </span>
        )}
      </button>

      <div id={idPanneau} className="compte-panneau">
        <div className="compte-identite">
          <Avatar enDemo={enDemo} nom={nom} />
          <div className="compte-texte">
            <b>{nom}</b>
            <span>{detail}</span>
          </div>
        </div>
        <p className={`compte-acces${enDemo ? ' compte-acces-demo' : ''}`}>
          <Icone nom={enDemo ? 'info' : 'bouclier'} taille={16} />
          {enDemo ? t('compte.accesDemo') : t('compte.accesMicrosoft')}
        </p>
        <button
          type="button"
          className="compte-deconnexion"
          onClick={deconnecter}
          disabled={enCours}
        >
          <Icone nom="sortie" taille={18} />
          {enCours ? t('compte.deconnexion') : t('compte.seDeconnecter')}
        </button>
      </div>
    </div>
  )
}

export default MenuCompte
