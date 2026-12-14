'use client';

import { Dropdown, MenuProps } from "antd";
import { DownOutlined } from "@ant-design/icons";
import { Lang, useLanguage } from "@/components/i18n/LanguageProvider";
import "./language-switcher.css";

// Flag emojis do not show on Windows, so the flags are drawn here
const GeorgiaFlag = () => (
    <svg className="lang-flag" viewBox="0 0 30 20" aria-hidden="true">
        <rect width="30" height="20" fill="#fff" />
        <path d="M13 0h4v20h-4zM0 8h30v4H0z" fill="#e8112d" />
        {[[6.5, 4], [23.5, 4], [6.5, 16], [23.5, 16]].map(([x, y]) => (
            <path key={`${x}${y}`} d={`M${x - 1.5} ${y - 0.5}h3v1h-3zM${x - 0.5} ${y - 1.5}h1v3h-1z`} fill="#e8112d" />
        ))}
    </svg>
);

const UkFlag = () => (
    <svg className="lang-flag" viewBox="0 0 60 30" aria-hidden="true">
        <rect width="60" height="30" fill="#012169" />
        <path d="M0 0l60 30M60 0L0 30" stroke="#fff" strokeWidth="6" />
        <path d="M0 0l60 30M60 0L0 30" stroke="#c8102e" strokeWidth="3" />
        <path d="M30 0v30M0 15h60" stroke="#fff" strokeWidth="10" />
        <path d="M30 0v30M0 15h60" stroke="#c8102e" strokeWidth="6" />
    </svg>
);

const languages: { code: Lang; label: string; name: string; flag: React.ReactNode }[] = [
    { code: "ka", label: "GE", name: "ქართული", flag: <GeorgiaFlag /> },
    { code: "en", label: "EN", name: "English", flag: <UkFlag /> },
];

export default function LanguageSwitcher() {
    const { lang, setLang } = useLanguage();
    const current = languages.find(l => l.code === lang)!;

    const items: MenuProps["items"] = languages.map(l => ({
        key: l.code,
        label: <span className="lang-item">{l.flag}{l.name}</span>,
        onClick: () => setLang(l.code),
    }));

    return (
        <Dropdown menu={{ items, selectedKeys: [lang] }} placement="bottomRight" trigger={["click"]} classNames={{ root: "tbilisium-dropdown" }}>
            <button type="button" className="lang-btn" aria-label="Language">
                {current.flag}
                <span>{current.label}</span>
                <DownOutlined style={{ fontSize: "8px", opacity: 0.6 }} />
            </button>
        </Dropdown>
    );
}
