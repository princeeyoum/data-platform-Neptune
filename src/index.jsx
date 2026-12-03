import React from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import '@fontsource-variable/inter'

import './styles.css'
import './i18n'
import App from './App'
import { AuthProvider } from './auth/AuthContext'
import { demarrerMicrosoft } from './auth/microsoft'

const retirerEcranDemarrage = () => {
  const splash = document.getElementById('cap-splash')
  if (!splash) return
  splash.classList.add('sortie')
  setTimeout(() => splash.remove(), 450)
}

// Le retour de Microsoft (code dans l'adresse) est traité AVANT que le routeur ne lise l'adresse
const utilisateurMicrosoft = await demarrerMicrosoft()

createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <BrowserRouter>
      <AuthProvider utilisateurMicrosoft={utilisateurMicrosoft}>
        <App />
      </AuthProvider>
    </BrowserRouter>
  </React.StrictMode>,
)
requestAnimationFrame(retirerEcranDemarrage)
