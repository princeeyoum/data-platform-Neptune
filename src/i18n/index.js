/**
 * TRADUCTION : le portail s'ouvre TOUJOURS en français ; l'anglais est au choix (bouton
 * FR | EN, comme dans FDQ).
 *
 * - Bibliothèque : i18next + react-i18next. Dans un composant : `const { t } = useTranslation()`.
 * - Dictionnaires : fr.js et en.js, avec EXACTEMENT les mêmes clés.
 * - « de » + nom d'entité en français : écrire « {{entite, de}} » (élision, voir plus bas).
 * - La langue choisie vaut pour la session (sessionStorage « cap100-langue ») : elle tient
 *   au rechargement de la page et au retour de la connexion Microsoft, mais chaque nouvelle
 *   visite repart en français, la langue par défaut.
 * - À chaque changement : attribut `lang` de la page et titre de l'onglet.
 */
import i18n from 'i18next'
import { initReactI18next } from 'react-i18next'

import fr from './fr'
import en from './en'

export const LANGUES = [
  { code: 'fr', court: 'FR', nom: 'Français' },
  { code: 'en', court: 'EN', nom: 'English' },
]
const CODES = LANGUES.map((l) => l.code)
const PAR_DEFAUT = 'fr'
const CLE_STOCKAGE = 'cap100-langue'

/** Langue choisie pendant la session, le français à défaut. */
const langueDeLaSession = () => {
  try {
    // Les versions précédentes mémorisaient le choix sur l'appareil, sans limite de durée
    localStorage.removeItem(CLE_STOCKAGE)
    const l = sessionStorage.getItem(CLE_STOCKAGE)
    return CODES.includes(l) ? l : PAR_DEFAUT
  } catch {
    return PAR_DEFAUT
  }
}

i18n.use(initReactI18next).init({
  resources: { fr: { translation: fr }, en: { translation: en } },
  lng: langueDeLaSession(),
  fallbackLng: PAR_DEFAUT,
  supportedLngs: CODES,
  interpolation: { escapeValue: false }, // React échappe déjà
  returnNull: false,
})

// Français : « de » s'élide devant une voyelle. Dans fr.js, « {{entite, de}} » donne
// « de Neptune Oil » mais « d’ABC Finance ».
i18n.services.formatter.add('de', (valeur) =>
  /^[aeiouyàâäéèêëîïôöùûü]/i.test(valeur) ? `d’${valeur}` : `de ${valeur}`,
)

const appliquer = (code) => {
  document.documentElement.lang = code
  document.title = i18n.t('app.titreDocument')
  try {
    sessionStorage.setItem(CLE_STOCKAGE, code)
  } catch {
    /* stockage indisponible : la langue vaut jusqu'au rechargement de la page */
  }
}
i18n.on('languageChanged', appliquer)
appliquer(i18n.language)

/** Locale Intl de la langue courante (format des dates). */
export const locale = () => (i18n.language === 'en' ? 'en-GB' : 'fr-FR')

/** L'autre langue du portail (recherche bilingue des tableaux de bord). */
export const autreLangue = (code) => (code === 'en' ? 'fr' : 'en')

/** Change de langue (pour la session). */
export const changerLangue = (code) => i18n.changeLanguage(CODES.includes(code) ? code : PAR_DEFAUT)

export default i18n
