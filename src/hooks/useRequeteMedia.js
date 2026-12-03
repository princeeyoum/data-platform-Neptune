/**
 * Indique si une requête média est vérifiée, et suit ses changements (rotation de la
 * tablette, fenêtre redimensionnée).
 *
 *   const ecranLarge = useRequeteMedia('(min-width: 1001px)')
 */
import { useCallback, useSyncExternalStore } from 'react'

const useRequeteMedia = (requete) => {
  const abonner = useCallback(
    (avertir) => {
      const media = window.matchMedia(requete)
      media.addEventListener('change', avertir)
      return () => media.removeEventListener('change', avertir)
    },
    [requete],
  )
  return useSyncExternalStore(abonner, () => window.matchMedia(requete).matches)
}

export default useRequeteMedia
