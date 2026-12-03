/**
 * Les pages : la connexion (publique), l'accueil et les rapports (connexion obligatoire).
 * Toute autre adresse ramène à l'accueil, ou à la connexion.
 */
import { lazy, Suspense } from 'react'
import { Navigate, Route, Routes } from 'react-router-dom'

import { useAuth } from 'src/auth/AuthContext'
import Connexion from 'src/pages/Connexion'
import Accueil from 'src/pages/Accueil'

// Chargée à la demande : la bibliothèque Power BI n'est téléchargée qu'à l'ouverture d'un rapport
const Rapport = lazy(() => import('src/pages/Rapport'))

const App = () => {
  const { utilisateur } = useAuth()
  const protege = (page) => (utilisateur ? page : <Navigate to="/connexion" replace />)
  return (
    <Suspense fallback={null}>
      <Routes>
        <Route
          path="/connexion"
          element={utilisateur ? <Navigate to="/" replace /> : <Connexion />}
        />
        <Route path="/" element={protege(<Accueil />)} />
        <Route path="/rapport/:cle" element={protege(<Rapport />)} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </Suspense>
  )
}

export default App
