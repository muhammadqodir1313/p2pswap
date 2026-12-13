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
    try {
      // The interface is Uzbek only: migrate any earlier English preference back to Uzbek.
      if (localStorage.getItem("i18nextLng") !== "uz") localStorage.setItem("i18nextLng", "uz");
      if (i18n.resolvedLanguage !== "uz") void i18n.changeLanguage("uz");
    } catch {
      /* Optional UI preference. */
    }
    if (typeof document !== "undefined") {
      const activeLang = i18n.language?.slice(0, 2) || "uz";
      document.documentElement.lang = activeLang;
    }
    const handleLangChange = (lng: string) => {
      if (typeof document !== "undefined") {
        document.documentElement.lang = lng.slice(0, 2);
        try {
          localStorage.setItem("i18nextLng", lng.slice(0, 2));
        } catch {
          /* Optional UI preference. */
        }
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

  // Public/auth copy keeps its existing Uzbek-only type contract.
  const language: SupportedLanguage = "uz";
  const interfaceLanguage: "uz" | "en" = i18nInstance.resolvedLanguage === "en" ? "en" : "uz";

  const setLanguage = (lang: SupportedLanguage | "en") => {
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
    interfaceLanguage,
    currentLanguageMeta,
    i18n: i18nInstance,
  };
}

/** UI labels only; persisted communication-language values remain unchanged. */
export function spokenLanguageLabel(value: string): string {
  if (i18n.resolvedLanguage === "en") return value;
  const names: Record<string, string> = {
    English: "Inglizcha",
    Русский: "Ruscha",
    Türkçe: "Turkcha",
    Deutsch: "Nemischa",
    Français: "Fransuzcha",
    Español: "Ispancha",
    العربية: "Arabcha",
    한국어: "Koreyscha",
    日本語: "Yaponcha",
    中文: "Xitoycha",
    Qazaqsha: "Qozoqcha",
    Qaraqalpaqsha: "Qoraqalpoqcha",
  };
  return names[value] ?? value;
}
