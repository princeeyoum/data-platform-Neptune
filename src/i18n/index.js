/**
 * TRADUCTION : français par défaut, anglais au choix (bouton FR | EN, comme dans FDQ).
 *
 * - Bibliothèque : i18next + react-i18next. Dans un composant : `const { t } = useTranslation()`.
 * - Dictionnaires : fr.js et en.js, avec EXACTEMENT les mêmes clés.
 * - « de » + nom d'entité en français : écrire « {{entite, de}} » (élision, voir plus bas).
 * - La langue choisie est mémorisée sur l'appareil (localStorage « cap100-langue »).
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
const CLE_STOCKAGE = 'cap100-langue'

const langueMemorisee = () => {
  try {
    const l = localStorage.getItem(CLE_STOCKAGE)
    return CODES.includes(l) ? l : 'fr'
  } catch {
    return 'fr'
  }
}

i18n.use(initReactI18next).init({
  resources: { fr: { translation: fr }, en: { translation: en } },
  lng: langueMemorisee(),
  fallbackLng: 'fr',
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
    localStorage.setItem(CLE_STOCKAGE, code)
  } catch {
    /* stockage indisponible : la langue vaut pour la session */
  }
}
i18n.on('languageChanged', appliquer)
appliquer(i18n.language)

/** Locale Intl de la langue courante (format des dates). */
export const locale = () => (i18n.language === 'en' ? 'en-GB' : 'fr-FR')

/** Change de langue (mémorisée sur l'appareil). */
export const changerLangue = (code) => i18n.changeLanguage(CODES.includes(code) ? code : 'fr')

export default i18n
