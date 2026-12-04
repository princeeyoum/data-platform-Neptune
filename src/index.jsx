/**
 * Point d'entrée : police, charte, traductions, puis l'application.
 */
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { RouterProvider } from 'react-router-dom'
import '@fontsource-variable/inter'

import './styles.css'
import 'src/i18n'
import creerRouteur from './App'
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
const routeur = creerRouteur()

// Safari (iPhone, iPad) n'applique l'état « appuyé » (:active) des liens et des boutons
// que si la page écoute le toucher : c'est ce qui donne un retour immédiat sous le doigt
document.addEventListener('touchstart', () => {}, { passive: true })

// Fondu entre les pages : une navigation qui en interrompt une autre (double clic, retour
// rapide) annule le fondu en cours. Le navigateur le signale comme une erreur, sans
// conséquence : on ne l'affiche pas dans la console.
window.addEventListener('unhandledrejection', (e) => {
  if (e.reason?.name === 'AbortError' && /transition/i.test(e.reason.message)) e.preventDefault()
})

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <AuthProvider utilisateurMicrosoft={utilisateurMicrosoft}>
      <RouterProvider router={routeur} />
    </AuthProvider>
  </StrictMode>,
)
requestAnimationFrame(retirerEcranDemarrage)
