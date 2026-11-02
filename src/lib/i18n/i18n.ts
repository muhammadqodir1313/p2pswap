import i18n from "i18next";
import LanguageDetector from "i18next-browser-languagedetector";
import { initReactI18next } from "react-i18next";

import uzLocale from "./locales/uz.json";
import enLocale from "./locales/en.json";
import ruLocale from "./locales/ru.json";

export type SupportedLanguage = "uz" | "en" | "ru";

export interface LanguageOption {
  code: SupportedLanguage;
  label: string;
  nativeLabel: string;
  flag: string;
}

export const SUPPORTED_LANGUAGES: LanguageOption[] = [
  { code: "uz", label: "Uzbek", nativeLabel: "O'zbekcha", flag: "🇺🇿" },
  { code: "en", label: "English", nativeLabel: "English", flag: "🇬🇧" },
  { code: "ru", label: "Russian", nativeLabel: "Русский", flag: "🇷🇺" },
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
  i18n
    .use(LanguageDetector)
    .use(initReactI18next)
    .init({
      resources: {
        uz: { translation: uzLocale },
        en: { translation: enLocale },
        ru: { translation: ruLocale },
      },
      fallbackLng: "uz",
      supportedLngs: ["uz", "en", "ru"],
      interpolation: {
        escapeValue: false, // React already escapes values
      },
      detection: {
        // Reads from cookie first, then localStorage, navigator, htmlTag
        order: ["cookie", "localStorage", "navigator", "htmlTag"],
        caches: ["cookie"], // Writes to cookie on language change
        cookieMinutes: 525600, // 1 year persistence
      },
      returnObjects: true,
    });
}

export default i18n;
