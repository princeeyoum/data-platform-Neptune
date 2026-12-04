/**
 * THÈME CLAIR / SOMBRE
 *
 * - Le thème est porté par l'attribut data-theme de <html> ('clair' ou 'sombre') ; les
 *   couleurs sombres sont dans styles.css ([data-theme='sombre']).
 * - index.html l'applique avant le premier affichage (aucun éclair blanc au chargement),
 *   avec la même règle : le choix mémorisé, sinon celui du système.
 * - Tant que l'utilisateur n'a rien choisi, le portail suit le système, même en cours de
 *   visite ; son choix, lui, est mémorisé sur l'appareil.
 *
 *   const { theme, basculer } = useTheme()
 */
import { useSyncExternalStore } from 'react'

const CLE = 'cap100-theme'
const THEMES = ['clair', 'sombre']
/* Couleur de la barre du navigateur (mobile) : la marine en clair, le bleu nuit en sombre */
const COULEUR_BARRE = { clair: '#1c3f7a', sombre: '#0a1322' }

const systeme = window.matchMedia('(prefers-color-scheme: dark)')

const choixMemorise = () => {
  try {
    const valeur = localStorage.getItem(CLE)
    return THEMES.includes(valeur) ? valeur : null
  } catch {
    return null
  }
}

const themeCourant = () => document.documentElement.dataset.theme ?? 'clair'

const abonnes = new Set()

const sAbonner = (abonne) => {
  abonnes.add(abonne)
  return () => abonnes.delete(abonne)
}

const appliquer = (theme) => {
  const racine = document.documentElement
  if (racine.dataset.theme === theme) return
  // Fondu bref des couleurs, retiré aussitôt fait (il ralentirait sinon chaque survol)
  racine.classList.add('theme-en-transition')
  racine.dataset.theme = theme
  document.querySelector('meta[name="theme-color"]')?.setAttribute('content', COULEUR_BARRE[theme])
  window.setTimeout(() => racine.classList.remove('theme-en-transition'), 350)
  abonnes.forEach((abonne) => abonne())
}

// Sans choix de l'utilisateur, le portail suit le système quand celui-ci change
systeme.addEventListener('change', (e) => {
  if (!choixMemorise()) appliquer(e.matches ? 'sombre' : 'clair')
})

// Choix fait dans un autre onglet : appliqué ici aussi
window.addEventListener('storage', (e) => {
  if (e.key === CLE && THEMES.includes(e.newValue)) appliquer(e.newValue)
})

// index.html a normalement déjà posé le thème ; la barre du navigateur suit
document
  .querySelector('meta[name="theme-color"]')
  ?.setAttribute('content', COULEUR_BARRE[themeCourant()])

export const useTheme = () => {
  const theme = useSyncExternalStore(sAbonner, themeCourant)

  const basculer = () => {
    const suivant = theme === 'sombre' ? 'clair' : 'sombre'
    try {
      localStorage.setItem(CLE, suivant)
    } catch {
      /* stockage indisponible : le choix vaut pour la visite */
    }
    appliquer(suivant)
  }

  return { theme, basculer }
}
