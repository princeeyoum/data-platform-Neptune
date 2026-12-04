/**
 * BASCULE CLAIR / SOMBRE : un bouton rond, à côté du sélecteur de langue.
 *
 * - Le pictogramme montre le thème vers lequel on passe (la lune en clair, le soleil en
 *   sombre) ; les deux se croisent en tournant à la bascule.
 * - Le libellé dit l'action (« Passer en mode sombre ») ; le choix est mémorisé sur
 *   l'appareil (src/theme.js).
 *
 *   <BasculeTheme />            dans l'en-tête de l'accueil, la barre d'un espace
 *   <BasculeTheme enVerre />    sur le fond de la page de connexion (verre dépoli)
 */
import { useTranslation } from 'react-i18next'

import Icone from 'src/composants/Icone'
import { useTheme } from 'src/theme'
import './BasculeTheme.css'

const BasculeTheme = ({ enVerre = false, className = '' }) => {
  const { t } = useTranslation()
  const { theme, basculer } = useTheme()
  const libelle = t(theme === 'sombre' ? 'theme.versClair' : 'theme.versSombre')

  return (
    <button
      type="button"
      className={`theme${enVerre ? ' theme-en-verre' : ''} ${className}`}
      data-theme-actif={theme}
      aria-label={libelle}
      title={libelle}
      onClick={basculer}
    >
      <Icone nom="lune" taille={18} className="theme-lune" />
      <Icone nom="soleil" taille={18} className="theme-soleil" />
    </button>
  )
}

export default BasculeTheme
