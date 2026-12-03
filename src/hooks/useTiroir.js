/**
 * Tiroir (menu ou panneau qui glisse par-dessus la page sur tablette et téléphone) :
 * tant qu'il est ouvert, la page dessous ne défile plus, Échap le referme, et il se
 * referme seul si l'écran repasse en grand (rotation de la tablette).
 *
 *   const fermer = useCallback(() => setOuvert(false), [])
 *   useTiroir(ouvert, fermer, '(min-width: 1001px)')
 *
 * `fermer` doit être stable (useCallback) ; `grandEcran` est la requête média à partir
 * de laquelle le tiroir est toujours visible.
 */
import { useEffect } from 'react'

import useDefilementBloque from 'src/hooks/useDefilementBloque'

const useTiroir = (ouvert, fermer, grandEcran) => {
  useDefilementBloque(ouvert)

  useEffect(() => {
    if (!ouvert) return undefined
    const media = window.matchMedia(grandEcran)
    const surTouche = (e) => e.key === 'Escape' && fermer()
    const surEcran = (e) => e.matches && fermer()
    document.addEventListener('keydown', surTouche)
    media.addEventListener('change', surEcran)
    return () => {
      document.removeEventListener('keydown', surTouche)
      media.removeEventListener('change', surEcran)
    }
  }, [ouvert, fermer, grandEcran])
}

export default useTiroir
