/**
 * SÉLECTEUR DE LANGUE : bascule FR / EN, repris de FDQ.
 *
 * - Deux boutons dans une pastille, avec un indicateur qui glisse vers la langue active.
 * - Le choix est immédiat (aucun rechargement : une saisie en cours est conservée) et
 *   valable pour la session : chaque nouvelle visite s'ouvre en français (src/i18n/index.js).
 * - Accessibilité : groupe de boutons à bascule (aria-pressed), attribut `lang` sur chaque
 *   libellé pour une prononciation correcte par les lecteurs d'écran.
 * - `translate="no"` : les traducteurs automatiques ne doivent jamais toucher ce contrôle.
 *
 *   <SelecteurLangue />            dans l'en-tête de l'accueil
 *   <SelecteurLangue enVerre />    sur le fond de la page de connexion (verre dépoli)
 */
import { useTranslation } from 'react-i18next'

import Icone from 'src/composants/Icone'
import { LANGUES, changerLangue } from 'src/i18n'
import './SelecteurLangue.css'

const SelecteurLangue = ({ enVerre = false, className = '' }) => {
  const { t, i18n } = useTranslation()
  const active = LANGUES.findIndex((l) => l.code === i18n.language)

  return (
    <div
      className={`langue${enVerre ? ' langue-en-verre' : ''} ${className}`}
      role="group"
      aria-label={t('langue.choisir')}
      title={t('langue.choisir')}
      translate="no"
    >
      <Icone nom="globe" className="langue-icone" />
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
