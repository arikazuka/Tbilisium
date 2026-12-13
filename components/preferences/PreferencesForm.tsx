'use client';

import { useEffect, useState } from "react";
import { message } from "antd";
import { apiClient } from "@/apiClient/apilClient";
import { apiEndpoints } from "@/utils/constants";
import { useLanguage } from "@/components/i18n/LanguageProvider";
import "./preferences.css";

const audiences = [
    { value: "women", label: "quiz.women" },
    { value: "men", label: "quiz.men" },
    { value: "both", label: "quiz.both" },
];

const budgets = [
    { label: "quiz.budgetUnder", min: 0, max: 300 },
    { label: "quiz.budgetRange", min: 300, max: 800 },
    { label: "quiz.budgetRange", min: 800, max: 2000 },
    { label: "quiz.budgetFrom", min: 2000, max: null },
    { label: "quiz.budgetAny", min: null, max: null },
];

type Props = {
    saved?: any;                    // the customer's saved answers, if any
    onSaved: (preference: any) => void;
    buttonText?: string;
};

export default function PreferencesForm({ saved, onSaved, buttonText }: Props) {
    const { t, tc, fp } = useLanguage();
    const [categories, setCategories] = useState<any[]>([]);
    const [audience, setAudience] = useState("");
    const [picked, setPicked] = useState<string[]>([]);
    const [budget, setBudget] = useState(4); // index in budgets, "No limit" by default
    const [error, setError] = useState("");

    useEffect(() => {
        apiClient.get(apiEndpoints.getCategories).then(res => setCategories(res.data));
    }, []);

    // Fill the form with what the customer saved before
    useEffect(() => {
        if (!saved) return;
        setAudience(saved.audience);
        setPicked(saved.categories);
        const index = budgets.findIndex(b => b.min === saved.budgetMin && b.max === saved.budgetMax);
        setBudget(index === -1 ? 4 : index);
    }, [saved]);

    const toggleCategory = (slug: string) => {
        setPicked(picked.includes(slug) ? picked.filter(s => s !== slug) : [...picked, slug]);
    };

    const handleSave = async () => {
        if (!audience) return setError(t("quiz.chooseAudience"));
        if (picked.length === 0) return setError(t("quiz.chooseCategory"));

        try {
            const { min, max } = budgets[budget];
            const res = await apiClient.put(apiEndpoints.preferences, {
                audience,
                categories: picked,
                budgetMin: min ?? undefined,
                budgetMax: max ?? undefined,
            });
            message.success(t("quiz.thanks"));
            onSaved(res.data);
        } catch (err: any) {
            setError(String(err.response?.data?.message));
        }
    };

    const chip = (selected: boolean) => `pref-chip ${selected ? "selected" : ""}`;

    return (
        <div className="pref-form">
            <div>
                <div className="pref-question">{t("quiz.who")}</div>
                <div className="pref-options">
                    {audiences.map(a => (
                        <button key={a.value} type="button" className={chip(audience === a.value)} onClick={() => setAudience(a.value)}>
                            {t(a.label)}
                        </button>
                    ))}
                </div>
            </div>

            <div>
                <div className="pref-question">{t("quiz.love")}</div>
                <div className="pref-options">
                    {categories.map(c => (
                        <button key={c.slug} type="button" className={chip(picked.includes(c.slug))} onClick={() => toggleCategory(c.slug)}>
                            {tc(c)}
                        </button>
                    ))}
                </div>
            </div>

            <div>
                <div className="pref-question">{t("quiz.budget")}</div>
                <div className="pref-options">
                    {budgets.map((b, index) => (
                        <button key={b.label} type="button" className={chip(budget === index)} onClick={() => setBudget(index)}>
                            {t(b.label, { min: fp(b.min), max: fp(b.max) })}
                        </button>
                    ))}
                </div>
            </div>

            {error && <div className="pref-error">{error}</div>}

            <button type="button" className="pref-save" onClick={handleSave}>{buttonText || t("quiz.save")}</button>
        </div>
    );
}
