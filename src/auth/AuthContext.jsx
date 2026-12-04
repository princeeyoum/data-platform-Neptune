/**
 * Qui est connecté : un compte Microsoft (cas normal) ou le compte de démonstration.
 *   const { utilisateur, seConnecterAvecMicrosoft, seConnecterEnDemo, seDeconnecter } = useAuth()
 */
import { createContext, useCallback, useContext, useMemo, useState } from 'react'

import { MODE_MICROSOFT, connexionMicrosoft, deconnexionMicrosoft } from './microsoft'
import { connexionDemo, deconnexionDemo, sessionDemo } from './demo'

const AuthContext = createContext(null)

export const AuthProvider = ({ utilisateurMicrosoft, children }) => {
  const [utilisateur, setUtilisateur] = useState(() => utilisateurMicrosoft ?? sessionDemo())

  // Promesse : false si refusé (une erreur si le serveur ne répond pas)
  const seConnecterEnDemo = useCallback(async (identifiant, motDePasse) => {
    const u = await connexionDemo(identifiant, motDePasse)
    if (u) setUtilisateur(u)
    return Boolean(u)
  }, [])

  const seDeconnecter = useCallback(async () => {
    if (utilisateur?.mode === MODE_MICROSOFT) {
      await deconnexionMicrosoft()
      return
    }
    deconnexionDemo()
    setUtilisateur(null)
  }, [utilisateur])

  const valeur = useMemo(
    () => ({
      utilisateur,
      seConnecterAvecMicrosoft: connexionMicrosoft,
      seConnecterEnDemo,
      seDeconnecter,
    }),
    [utilisateur, seConnecterEnDemo, seDeconnecter],
  )
  return <AuthContext.Provider value={valeur}>{children}</AuthContext.Provider>
}

export const useAuth = () => useContext(AuthContext)
