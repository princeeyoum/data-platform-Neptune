/**
 * SÉLECTEUR DE LANGUE : bascule FR / EN, repris de FDQ.
 *
 * - Deux boutons dans une pastille, avec un indicateur qui glisse vers la langue active.
 * - Le choix est immédiat (aucun rechargement : une saisie en cours est conservée) et
 *   mémorisé sur l'appareil (voir src/i18n/index.js).
 * - Accessibilité : groupe de boutons à bascule (aria-pressed), attribut `lang` sur chaque
 *   libellé pour une prononciation correcte par les lecteurs d'écran.
 * - `translate="no"` : les traducteurs automatiques ne doivent jamais toucher ce contrôle.
 *
 *   <SelecteurLangue />            dans l'en-tête de l'accueil
 *   <SelecteurLangue surPhoto />   sur la photo de la page de connexion
 */
import React from 'react'
import { useTranslation } from 'react-i18next'

import { LANGUES, changerLangue } from 'src/i18n'
import './SelecteurLangue.css'

const Globe = () => (
  <svg
    className="langue-icone"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.8"
    strokeLinecap="round"
    aria-hidden="true"
    focusable="false"
  >
    <circle cx="12" cy="12" r="9" />
    <path d="M3 12h18M12 3c2.5 2.6 3.8 5.6 3.8 9s-1.3 6.4-3.8 9c-2.5-2.6-3.8-5.6-3.8-9S9.5 5.6 12 3z" />
  </svg>
)

const SelecteurLangue = ({ surPhoto = false, className = '' }) => {
  const { t, i18n } = useTranslation()
  const active = LANGUES.findIndex((l) => l.code === i18n.language)

  return (
    <div
      className={`langue${surPhoto ? ' langue-sur-photo' : ''} ${className}`}
      role="group"
      aria-label={t('langue.choisir')}
      title={t('langue.choisir')}
      translate="no"
    >
      <Globe />
      <span className="langue-piste" style={{ '--langue-index': Math.max(active, 0) }}>
        {LANGUES.map((l) => {
          const estActive = l.code === i18n.language
          return (
            <button
              key={l.code}
              type="button"
              lang={l.code}
              className={`langue-option${estActive ? ' active' : ''}`}
              aria-pressed={estActive}
              aria-label={l.nom}
              title={l.nom}
              onClick={() => !estActive && changerLangue(l.code)}
            >
              {l.court}
            </button>
          )
        })}
      </span>
    </div>
  )
}

export default SelecteurLangue
