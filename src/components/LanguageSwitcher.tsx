import React, { useState, useRef, useEffect } from "react";
import { useTranslation, SUPPORTED_LANGUAGES, SupportedLanguage } from "../lib/i18n";
import { Globe, ChevronDown, Check } from "lucide-react";

interface LanguageSwitcherProps {
  variant?: "header" | "compact" | "footer";
}

export function LanguageSwitcher({ variant = "header" }: LanguageSwitcherProps) {
  const { language, setLanguage, currentLanguageMeta } = useTranslation();
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  // Close when clicking outside
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    }
    if (isOpen) {
      document.addEventListener("mousedown", handleClickOutside);
    }
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [isOpen]);

  const handleSelect = (code: SupportedLanguage) => {
    setLanguage(code);
    setIsOpen(false);
  };

  return (
    <div className="relative inline-block text-left" ref={dropdownRef}>
      <button
        type="button"
        onClick={() => setIsOpen((prev) => !prev)}
        className="flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:text-slate-900 bg-slate-100 hover:bg-slate-200/80 rounded-md transition-colors border border-slate-200/60 focus:outline-none focus:ring-2 focus:ring-teal-500/20"
        aria-expanded={isOpen}
        aria-haspopup="true"
        aria-label="Change interface language"
      >
        <Globe className="w-3.5 h-3.5 text-slate-500" />
        <span className="font-semibold text-slate-800">{currentLanguageMeta.flag}</span>
        <span className="hidden sm:inline text-slate-700">{currentLanguageMeta.nativeLabel}</span>
        <ChevronDown
          className={`w-3 h-3 text-slate-400 transition-transform ${isOpen ? "rotate-180" : ""}`}
        />
      </button>

      {isOpen && (
        <div className="absolute right-0 mt-1.5 w-44 rounded-lg bg-white shadow-xl ring-1 ring-black/5 border border-slate-200 divide-y divide-slate-100 py-1 z-50 animate-in fade-in zoom-in-95 duration-100">
          <div className="px-3 py-1.5 text-[10px] font-semibold text-slate-400 uppercase tracking-wider">
            Tilni tanlang / Язык
          </div>
          <div className="py-1">
            {SUPPORTED_LANGUAGES.map((item) => {
              const isSelected = item.code === language;
              return (
                <button
                  key={item.code}
                  type="button"
                  onClick={() => handleSelect(item.code)}
                  className={`w-full flex items-center justify-between px-3 py-2 text-xs text-left transition-colors ${
                    isSelected
                      ? "bg-teal-50 text-teal-900 font-medium"
                      : "text-slate-700 hover:bg-slate-50"
                  }`}
                >
                  <div className="flex items-center gap-2">
                    <span className="text-base">{item.flag}</span>
                    <div>
                      <div className="font-medium">{item.nativeLabel}</div>
                      <div className="text-[10px] text-slate-400">{item.label}</div>
                    </div>
                  </div>
                  {isSelected && <Check className="w-3.5 h-3.5 text-teal-600" />}
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
