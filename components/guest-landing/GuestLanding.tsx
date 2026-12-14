'use client';

import { useEffect, useState } from "react";
import { apiClient } from "@/apiClient/apilClient";
import { apiEndpoints } from "@/utils/constants";
import { useLanguage } from "@/components/i18n/LanguageProvider";
import "./guest-landing.css";

// The page for visitors who are not signed in. It sells the idea, but shows no products or prices.
const collections = [
    { slug: "traditional-wear", icon: "🧥" },
    { slug: "womens-couture", icon: "👗" },
    { slug: "mens-tailoring", icon: "🧵" },
    { slug: "footwear", icon: "👞" },
    { slug: "jewelry", icon: "💍" },
    { slug: "accessories", icon: "👜" },
];

const benefits = ["catalogue", "picked", "unique", "guild"];

type Props = {
    onSignIn: () => void;
    onRegister: () => void;
};

export default function GuestLanding({ onSignIn, onRegister }: Props) {
    const { t } = useLanguage();
    // Only counts are loaded here, never the products themselves
    const [counts, setCounts] = useState<{ pieces: number; collections: number; ateliers: number } | null>(null);

    useEffect(() => {
        Promise.all([apiClient.get(apiEndpoints.stats), apiClient.get(apiEndpoints.getBrands)])
            .then(([stats, brands]) =>
                setCounts({ pieces: stats.data.products, collections: stats.data.categories, ateliers: brands.data.length }))
            .catch(() => { });
    }, []);

    return (
        <div className="guest">
            {/* 1. Hero */}
            <section className="guest-hero">
                <div className="guest-hero-inner">
                    <span className="guest-eyebrow">{t("guest.eyebrow")}</span>
                    <h1>{t("guest.title")}</h1>
                    <p className="guest-subtitle">{t("guest.subtitle")}</p>
                    <div className="guest-actions">
                        <button type="button" className="guest-btn-primary" onClick={onRegister}>{t("guest.ctaPrimary")}</button>
                        <button type="button" className="guest-btn-secondary" onClick={onSignIn}>{t("guest.ctaSecondary")}</button>
                    </div>
                    <p className="guest-locked">{counts ? `🔒 ${t("guest.locked", { count: counts.pieces })}` : ""}</p>
                </div>
            </section>

            {/* 2. The collections (names only) */}
            <section className="guest-section">
                <h2 className="guest-heading">{t("guest.collectionsTitle")}</h2>
                <p className="guest-heading-sub">{t("guest.collectionsText")}</p>
                <div className="guest-tiles">
                    {collections.map((c) => (
                        <button key={c.slug} type="button" className="guest-tile" onClick={onRegister}>
                            <span className="guest-tile-icon">{c.icon}</span>
                            <h3>{t(`categories.${c.slug}`)}</h3>
                            <p>{t(`guest.collection.${c.slug}`)}</p>
                            <span className="guest-tile-lock">🔒 {t("guest.membersOnly")}</span>
                        </button>
                    ))}
                </div>
            </section>

            {/* 3. Why join */}
            <section className="guest-section">
                <h2 className="guest-heading">{t("guest.benefitsTitle")}</h2>
                <div className="guest-benefits">
                    {benefits.map((b) => (
                        <div key={b} className="guest-benefit">
                            <h3>{t(`guest.benefit.${b}Title`)}</h3>
                            <p>{t(`guest.benefit.${b}Text`)}</p>
                        </div>
                    ))}
                </div>
            </section>

            {/* 4. The craft, with real numbers */}
            <section className="guest-craft">
                <div className="guest-craft-text">
                    <span className="guest-eyebrow">{t("guest.craftEyebrow")}</span>
                    <h2>{t("guest.craftTitle")}</h2>
                    <p>{t("guest.craftText")}</p>
                </div>
                <div className="guest-stats">
                    <div><strong>{counts?.pieces ?? "–"}</strong><span>{t("guest.statPieces")}</span></div>
                    <div><strong>{counts?.collections ?? "–"}</strong><span>{t("guest.statCollections")}</span></div>
                    <div><strong>{counts?.ateliers ?? "–"}</strong><span>{t("guest.statAteliers")}</span></div>
                </div>
            </section>

            {/* 5. Closing call to action */}
            <section className="guest-final">
                <h2>{t("guest.finalTitle")}</h2>
                <p>{t("guest.finalText")}</p>
                <div className="guest-actions">
                    <button type="button" className="guest-btn-primary" onClick={onRegister}>{t("guest.ctaPrimary")}</button>
                    <button type="button" className="guest-btn-secondary" onClick={onSignIn}>{t("guest.ctaSecondary")}</button>
                </div>
            </section>
        </div>
    );
}
