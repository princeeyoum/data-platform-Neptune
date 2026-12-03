/**
 * Qui est connecté : un compte Microsoft (cas normal) ou le compte de démonstration.
 *   const { utilisateur, seConnecterAvecMicrosoft, seConnecterEnDemo, seDeconnecter } = useAuth()
 */
import React, { createContext, useCallback, useContext, useMemo, useState } from 'react'

import { connexionMicrosoft, deconnexionMicrosoft } from './microsoft'
import { connexionDemo, deconnexionDemo, sessionDemo } from './demo'

const AuthContext = createContext(null)

export const AuthProvider = ({ utilisateurMicrosoft, children }) => {
  const [utilisateur, setUtilisateur] = useState(() => utilisateurMicrosoft ?? sessionDemo())

  const seConnecterEnDemo = useCallback((identifiant, motDePasse) => {
    const u = connexionDemo(identifiant, motDePasse)
    if (u) setUtilisateur(u)
    return Boolean(u)
  }, [])

  const seDeconnecter = useCallback(async () => {
    if (utilisateur?.mode === 'microsoft') {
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
