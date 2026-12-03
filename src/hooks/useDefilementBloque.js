/**
 * Fige le défilement de la page tant que `actif` est vrai (menu ou panneau ouvert
 * par-dessus la page). Voir html.defilement-bloque dans src/styles.css.
 */
import { useEffect } from 'react'

const CLASSE = 'defilement-bloque'

const useDefilementBloque = (actif = true) => {
  useEffect(() => {
    if (!actif) return undefined
    const html = document.documentElement
    html.classList.add(CLASSE)
    return () => html.classList.remove(CLASSE)
  }, [actif])
}

export default useDefilementBloque
