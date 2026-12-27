import { createContext, useContext } from "react";
import en from "./en.json";
import kk from "./kk.json";
import ru from "./ru.json";

export type Lang = "kk" | "ru" | "en";
export type Key = keyof typeof en;
export const LANGS: Record<Lang, string> = { kk: "Қазақша", ru: "Русский", en: "English" };
export const texts: Record<Lang, Record<Key, string>> = { kk, ru, en };

export const LangContext = createContext<Lang>("kk");

export function useT() {
  const lang = useContext(LangContext);
  return { lang, t: (key: Key) => texts[lang][key] };
}

export function errorKey(code: string): Key {
  const key = `err_${code}`;
  return key in en ? (key as Key) : "err_server";
}
