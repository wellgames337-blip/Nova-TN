// i18n.ts
import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import LanguageDetector from 'i18next-browser-languagedetector';
import en from './src/locales/en';
import fr from './src/locales/fr';
import ar from './src/locales/ar';

i18n
  .use(LanguageDetector)
  .use(initReactI18next)
  .init({
    fallbackLng: 'en',
    supportedLngs: ['en', 'fr', 'ar'],
    detection: {
      // order and from where user language should be detected
      order: ['localStorage', 'cookie', 'htmlTag', 'path', 'subdomain'],
      caches: ['localStorage', 'cookie'],
      lookupLocalStorage: 'nova-language',
    },
    interpolation: {
      escapeValue: false, // react already escapes
    },
    resources: {
      en: { translation: en },
      fr: { translation: fr },
      ar: { translation: ar },
    },
  });

/** Keep <html lang>/<html dir> in sync with the active language everywhere —
 * on initial load and on every subsequent change — so RTL (Arabic) applies
 * immediately and consistently, not just from the NavBar's onClick handler. */
function applyDocumentDirection(lng: string) {
  if (typeof document === 'undefined') return;
  document.documentElement.lang = lng;
  document.documentElement.dir = lng === 'ar' ? 'rtl' : 'ltr';
}

if (typeof window !== 'undefined') {
  applyDocumentDirection(i18n.language);
  i18n.on('languageChanged', applyDocumentDirection);
}

export default i18n;
