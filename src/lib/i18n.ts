import i18n from "i18next";
import { initReactI18next } from "react-i18next";
import en from "@/locales/en.json";
import hi from "@/locales/hi.json";
import bn from "@/locales/bn.json";
import ta from "@/locales/ta.json";
import bho from "@/locales/bho.json";

const STORAGE_KEY = "stationsense.lang";

export const LANGUAGES = [
  { code: "en", label: "English" },
  { code: "hi", label: "हिन्दी" },
  { code: "bn", label: "বাংলা" },
  { code: "ta", label: "தமிழ்" },
  { code: "bho", label: "भोजपुरी" },
] as const;

export type LangCode = (typeof LANGUAGES)[number]["code"];

const initialLng: LangCode =
  (typeof window !== "undefined" && (localStorage.getItem(STORAGE_KEY) as LangCode | null)) || "en";

if (!i18n.isInitialized) {
  i18n.use(initReactI18next).init({
    resources: {
      en: { translation: en },
      hi: { translation: hi },
      bn: { translation: bn },
      ta: { translation: ta },
      bho: { translation: bho },
    },
    lng: initialLng,
    fallbackLng: "en",
    interpolation: { escapeValue: false },
  });
}

export function setLanguage(code: LangCode) {
  i18n.changeLanguage(code);
  if (typeof window !== "undefined") localStorage.setItem(STORAGE_KEY, code);
}

export default i18n;
