/**
 * Deux pages : la connexion (publique) et l'accueil (connexion obligatoire).
 * Toute autre adresse ramène à l'une ou l'autre.
 */
import React from 'react'
import { Navigate, Route, Routes } from 'react-router-dom'

import { useAuth } from './auth/AuthContext'
import Connexion from './pages/Connexion'
import Accueil from './pages/Accueil'

const App = () => {
  const { utilisateur } = useAuth()
  return (
    <Routes>
      <Route
        path="/connexion"
        element={utilisateur ? <Navigate to="/" replace /> : <Connexion />}
      />
      <Route path="/" element={utilisateur ? <Accueil /> : <Navigate to="/connexion" replace />} />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  )
}

export default App
