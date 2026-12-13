'use client';

import { createContext, useContext, useEffect, useState } from "react";
import en from "@/locales/en.json";
import ka from "@/locales/ka.json";

export type Lang = "ka" | "en";

const dictionaries: Record<Lang, any> = { ka, en };
const DEFAULT_LANG: Lang = "ka"; // Georgian is the default language

type Translate = (key: string, vars?: Record<string, string | number>) => string;
type Category = { slug?: string; name?: string } | string | undefined;

const LanguageContext = createContext<{ lang: Lang; setLang: (lang: Lang) => void; t: Translate; tc: (category: Category) => string }>({
    lang: DEFAULT_LANG,
    setLang: () => { },
    t: (key) => key,
    tc: () => "",
});

// Finds "home.hero.title" inside a dictionary
const lookup = (dictionary: any, key: string): string | undefined =>
    key.split(".").reduce((node, part) => node?.[part], dictionary);

export function LanguageProvider({ children }: { children: React.ReactNode }) {
    const [lang, setLangState] = useState<Lang>(DEFAULT_LANG);

    // Use the language the visitor chose last time
    useEffect(() => {
        const saved = localStorage.getItem("lang");
        if (saved === "ka" || saved === "en") setLangState(saved);
    }, []);

    useEffect(() => {
        document.documentElement.lang = lang;
    }, [lang]);

    const setLang = (next: Lang) => {
        setLangState(next);
        localStorage.setItem("lang", next);
    };

    // Falls back to English, then to the key itself, so nothing ever shows blank
    const t: Translate = (key, vars) => {
        let text = lookup(dictionaries[lang], key) ?? lookup(dictionaries.en, key) ?? key;
        for (const [name, value] of Object.entries(vars || {})) {
            text = text.replaceAll(`{${name}}`, String(value));
        }
        return text;
    };

    // Category names come from the database in English. Use the translated name when we have one.
    const tc = (category: Category) => {
        if (!category) return "";
        if (typeof category === "string") return category;
        const key = `categories.${category.slug}`;
        const text = t(key);
        return text === key ? category.name || "" : text;
    };

    return <LanguageContext.Provider value={{ lang, setLang, t, tc }}>{children}</LanguageContext.Provider>;
}

export const useLanguage = () => useContext(LanguageContext);
