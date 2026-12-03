/**
 * Point d'entrée : police, charte, traductions, puis l'application.
 */
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import '@fontsource-variable/inter'

import './styles.css'
import 'src/i18n'
import App from './App'
import { AuthProvider } from 'src/auth/AuthContext'
import { demarrerMicrosoft } from 'src/auth/microsoft'

/** Retire en fondu l'écran de démarrage d'index.html (transition de 0,4 s). */
const retirerEcranDemarrage = () => {
  const splash = document.getElementById('cap-splash')
  if (!splash) return
  splash.classList.add('sortie')
  setTimeout(() => splash.remove(), 450)
}

// Le retour de Microsoft (code dans l'adresse) est traité AVANT que le routeur ne lise l'adresse
const utilisateurMicrosoft = await demarrerMicrosoft()

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <BrowserRouter>
      <AuthProvider utilisateurMicrosoft={utilisateurMicrosoft}>
        <App />
      </AuthProvider>
    </BrowserRouter>
  </StrictMode>,
)
requestAnimationFrame(retirerEcranDemarrage)
