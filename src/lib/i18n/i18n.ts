import i18n from "i18next";

import { initReactI18next } from "react-i18next";

import uzLocale from "./locales/uz.json";
import enLocale from "./locales/en.json";

export type SupportedLanguage = "uz";

export interface LanguageOption {
  code: SupportedLanguage;
  label: string;
  nativeLabel: string;
  flag: string;
}

export const SUPPORTED_LANGUAGES: LanguageOption[] = [
  { code: "uz", label: "Uzbek", nativeLabel: "O'zbekcha", flag: "🇺🇿" },
];

export const POPULAR_SPOKEN_LANGUAGES = [
  "O'zbekcha",
  "English",
  "Русский",
  "Türkçe",
  "Deutsch",
  "Français",
  "Español",
  "العربية",
  "한국어",
  "日本語",
  "中文",
  "Qazaqsha",
  "Qaraqalpaqsha",
];

// Initialize i18next with Cookie-first LanguageDetector and react-i18next
if (!i18n.isInitialized) {
  i18n.use(initReactI18next).init({
    resources: {
      uz: { translation: uzLocale },
      en: { translation: enLocale },
    },
    fallbackLng: "uz",
    lng: "uz",
    supportedLngs: ["uz", "en"],
    interpolation: {
      escapeValue: false, // React already escapes values
    },
    returnObjects: true,
  });
}

export default i18n;
