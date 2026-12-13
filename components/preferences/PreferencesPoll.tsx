'use client';

import PreferencesForm from "./PreferencesForm";
import { useLanguage } from "@/components/i18n/LanguageProvider";
import "./preferences.css";

type Props = {
    onClose: () => void;      // "Maybe later" or saved
    onSaved: (preference: any) => void;
};

// The style quiz shown as a popup
export default function PreferencesPoll({ onClose, onSaved }: Props) {
    const { t } = useLanguage();
    return (
        <div className="pref-overlay">
            <div className="pref-card">
                <span className="pref-badge">{t("quiz.badge")}</span>
                <h2>{t("quiz.title")}</h2>
                <p className="pref-intro">
                    {t("quiz.intro")}
                </p>

                <PreferencesForm onSaved={onSaved} buttonText={t("quiz.showRecommendations")} />

                <button type="button" className="pref-later" onClick={onClose}>{t("quiz.later")}</button>
                <p className="pref-warning">
                    {t("quiz.warning")}
                </p>
            </div>
        </div>
    );
}
