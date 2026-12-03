/**
 * Préférence de l'utilisateur mémorisée sur l'appareil (localStorage), comme un useState.
 *
 *   const [menuMasque, setMenuMasque] = usePreference('cap100-menu-masque', false)
 *
 * Si le stockage est indisponible (navigation privée stricte), la préférence vaut pour la
 * visite en cours.
 */
import { useEffect, useState } from 'react'

const lire = (cle, parDefaut) => {
  try {
    const valeur = localStorage.getItem(cle)
    return valeur === null ? parDefaut : JSON.parse(valeur)
  } catch {
    return parDefaut
  }
}

const usePreference = (cle, parDefaut) => {
  const [valeur, setValeur] = useState(() => lire(cle, parDefaut))

  useEffect(() => {
    try {
      localStorage.setItem(cle, JSON.stringify(valeur))
    } catch {
      /* stockage indisponible : la préférence vaut pour la visite */
    }
  }, [cle, valeur])

  return [valeur, setValeur]
}

export default usePreference
