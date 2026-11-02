import React, { useMemo } from "react";
import { useTranslation as useReactI18nextTranslation, I18nextProvider } from "react-i18next";
import i18n, {
  SUPPORTED_LANGUAGES,
  POPULAR_SPOKEN_LANGUAGES,
  type SupportedLanguage,
  type LanguageOption,
} from "./i18n";

export { i18n, SUPPORTED_LANGUAGES, POPULAR_SPOKEN_LANGUAGES };
export type { SupportedLanguage, LanguageOption };

export function LanguageProvider({ children }: { children: React.ReactNode }) {
  React.useEffect(() => {
    if (typeof document !== "undefined") {
      const activeLang = i18n.language?.slice(0, 2) || "uz";
      document.documentElement.lang = activeLang;
    }
    const handleLangChange = (lng: string) => {
      if (typeof document !== "undefined") {
        document.documentElement.lang = lng.slice(0, 2);
      }
    };
    i18n.on("languageChanged", handleLangChange);
    return () => {
      i18n.off("languageChanged", handleLangChange);
    };
  }, []);

  return <I18nextProvider i18n={i18n}>{children}</I18nextProvider>;
}

export function useTranslation() {
  const { t, i18n: i18nInstance } = useReactI18nextTranslation();

  const rawLang = i18nInstance.language?.slice(0, 2);
  const language: SupportedLanguage =
    rawLang === "en" || rawLang === "ru" || rawLang === "uz" ? rawLang : "uz";

  const setLanguage = (lang: SupportedLanguage) => {
    void i18nInstance.changeLanguage(lang);
  };

  const currentLanguageMeta: LanguageOption = useMemo(() => {
    return (
      SUPPORTED_LANGUAGES.find((l) => l.code === language) ??
      SUPPORTED_LANGUAGES[0] ?? {
        code: "uz",
        label: "Uzbek",
        nativeLabel: "O'zbekcha",
        flag: "🇺🇿",
      }
    );
  }, [language]);

  const tRaw = <T = unknown,>(key: string, fallback?: T): T => {
    const val: unknown = t(key, { returnObjects: true });
    if (val !== undefined && val !== key) {
      return val as T;
    }
    return fallback as T;
  };

  return {
    t: (key: string, fallback?: string): string => {
      const res = t(key, fallback || key);
      return typeof res === "string" ? res : fallback || key;
    },
    tRaw,
    language,
    setLanguage,
    currentLanguageMeta,
    i18n: i18nInstance,
  };
}
