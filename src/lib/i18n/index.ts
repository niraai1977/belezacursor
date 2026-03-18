import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';

import ptBR from './locales/pt-BR.json';
import en from './locales/en.json';
import es from './locales/es.json';

const resources = {
  'pt-BR': { translation: ptBR },
  en: { translation: en },
  es: { translation: es },
};

// Detect browser language
const getBrowserLanguage = (): string => {
  const browserLang = navigator.language;
  if (browserLang.startsWith('pt')) return 'pt-BR';
  if (browserLang.startsWith('es')) return 'es';
  return 'en';
};

// Get stored language or detect from browser
const getInitialLanguage = (): string => {
  const stored = localStorage.getItem('beautystream-language');
  if (stored && ['pt-BR', 'en', 'es'].includes(stored)) {
    return stored;
  }
  return getBrowserLanguage();
};

i18n.use(initReactI18next).init({
  resources,
  lng: getInitialLanguage(),
  fallbackLng: 'en',
  interpolation: {
    escapeValue: false,
  },
  react: {
    useSuspense: false,
  },
});

// Save language preference
i18n.on('languageChanged', (lng) => {
  localStorage.setItem('beautystream-language', lng);
  document.documentElement.lang = lng;
});

export default i18n;

export const languages = [
  { code: 'pt-BR', name: 'Português (Brasil)', flag: '🇧🇷' },
  { code: 'en', name: 'English', flag: '🇺🇸' },
  { code: 'es', name: 'Español', flag: '🇪🇸' },
] as const;

export type LanguageCode = (typeof languages)[number]['code'];
