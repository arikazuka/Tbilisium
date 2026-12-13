'use client';

import { createContext, useContext, useEffect, useState } from "react";
import en from "@/locales/en.json";
import ka from "@/locales/ka.json";
import { GEL_PER_USD } from "@/utils/currency";

export type Lang = "ka" | "en";

const dictionaries: Record<Lang, any> = { ka, en };

type Translate = (key: string, vars?: Record<string, string | number>) => string;
type Category = { slug?: string; name?: string } | string | undefined;
// fp = format price. Pass the price in dollars. forceDecimals always shows two decimals (cart totals).
// tx = pick text. Gives the Georgian text when the language is Georgian and it exists, otherwise the English text.
type PickText = (english?: string | null, georgian?: string | null) => string;
type FormatPrice = (usd: number | null | undefined, forceDecimals?: boolean) => string;

const LanguageContext = createContext<{
    lang: Lang;
    setLang: (lang: Lang) => void;
    t: Translate;
    tc: (category: Category) => string;
    fp: FormatPrice;
    tx: PickText;
}>({
    lang: "ka",
    setLang: () => { },
    t: (key) => key,
    tc: () => "",
    fp: () => "",
    tx: (english) => english ?? "",
});

// Finds "home.hero.title" inside a dictionary
const lookup = (dictionary: any, key: string): string | undefined =>
    key.split(".").reduce((node, part) => node?.[part], dictionary);

// The server reads the "lang" cookie and passes the language in, so the first paint is already correct
export function LanguageProvider({ children, initialLang }: { children: React.ReactNode; initialLang: Lang }) {
    const [lang, setLangState] = useState<Lang>(initialLang);

    useEffect(() => {
        document.documentElement.lang = lang;
    }, [lang]);

    const setLang = (next: Lang) => {
        setLangState(next);
        document.cookie = `lang=${next}; path=/; max-age=31536000; samesite=lax`;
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

    const fp: FormatPrice = (usd, forceDecimals) => {
        if (usd === null || usd === undefined) return "";
        const isGeorgian = lang === "ka";
        const amount = isGeorgian ? usd * GEL_PER_USD : usd;
        // Whole amounts show without decimals ( $760 ), the rest with two ( $178.50 )
        const decimals = forceDecimals || Math.abs(amount - Math.round(amount)) > 0.001 ? 2 : 0;
        const number = new Intl.NumberFormat("en-US", { minimumFractionDigits: decimals, maximumFractionDigits: decimals }).format(amount);
        // Georgian style: 2,052 ₾   English style: $2,052
        return isGeorgian ? `${number} ₾` : `$${number}`;
    };

    const tx: PickText = (english, georgian) => (lang === "ka" && georgian ? georgian : english ?? "");

    return <LanguageContext.Provider value={{ lang, setLang, t, tc, fp, tx }}>{children}</LanguageContext.Provider>;
}

export const useLanguage = () => useContext(LanguageContext);
