import i18n from 'i18next'
import { initReactI18next } from 'react-i18next'
import { useSettings } from '@/stores/settings'
import { en } from './locales/en'
import { es } from './locales/es'
import { pt } from './locales/pt'

i18n.on('languageChanged', (language) => {
  document.documentElement.lang = language
})

i18n.use(initReactI18next).init({
  resources: { en: { translation: en }, pt: { translation: pt }, es: { translation: es } },
  lng: useSettings.getState().language.toLowerCase(),
  fallbackLng: 'en',
  interpolation: { escapeValue: false },
})

useSettings.subscribe((state, previous) => {
  if (state.language !== previous.language) i18n.changeLanguage(state.language.toLowerCase())
})

export default i18n
