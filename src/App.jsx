/**
 * Les pages et la navigation : la connexion (publique), puis, connexion obligatoire,
 * l'accueil, l'organisation du Groupe et l'espace de chaque entité avec ses tableaux de
 * bord. Toute autre adresse ramène à l'accueil, ou à la connexion.
 *
 * Fluidité :
 * - Les liens du portail passent d'une page à l'autre en fondu enchaîné (`viewTransition`,
 *   l'API View Transitions du navigateur ; sans elle, le changement est simplement immédiat).
 * - Chaque nouvelle page s'ouvre en haut ; au retour (bouton ou geste « retour »), la page
 *   précédente est rendue à la hauteur où on l'avait laissée (ScrollRestoration).
 */
import { Navigate, Outlet, ScrollRestoration, createBrowserRouter } from 'react-router-dom'

import { useAuth } from 'src/auth/AuthContext'
import Connexion from 'src/pages/Connexion'
import Accueil from 'src/pages/Accueil'
import Organisation from 'src/pages/Organisation'
import EspaceEntite from 'src/pages/EspaceEntite'

const Racine = () => (
  <>
    <Outlet />
    <ScrollRestoration />
  </>
)

/** Pages réservées aux personnes connectées. */
const Protegees = () => {
  const { utilisateur } = useAuth()
  return utilisateur ? <Outlet /> : <Navigate to="/connexion" replace />
}

/** La connexion : déjà connecté, on va à l'accueil. */
const Publiques = () => {
  const { utilisateur } = useAuth()
  return utilisateur ? <Navigate to="/" replace /> : <Outlet />
}

/** Crée le routeur ; à appeler une fois le retour de Microsoft traité (src/index.jsx). */
const creerRouteur = () =>
  createBrowserRouter([
    {
      path: '/',
      element: <Racine />,
      children: [
        { element: <Publiques />, children: [{ path: 'connexion', element: <Connexion /> }] },
        {
          element: <Protegees />,
          children: [
            { index: true, element: <Accueil /> },
            { path: 'organisation/:entite?', element: <Organisation /> },
            { path: 'entite/:entite/:rubrique?/:rapport?', element: <EspaceEntite /> },
          ],
        },
        { path: '*', element: <Navigate to="/" replace /> },
      ],
    },
  ])

export default creerRouteur
