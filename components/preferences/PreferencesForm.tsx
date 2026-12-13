'use client';

import { useEffect, useState } from "react";
import { message } from "antd";
import { apiClient } from "@/apiClient/apilClient";
import { apiEndpoints } from "@/utils/constants";
import "./preferences.css";

const audiences = [
    { value: "women", label: "Women's pieces" },
    { value: "men", label: "Men's pieces" },
    { value: "both", label: "Both" },
];

const budgets = [
    { label: "Under $300", min: 0, max: 300 },
    { label: "$300 – $800", min: 300, max: 800 },
    { label: "$800 – $2,000", min: 800, max: 2000 },
    { label: "$2,000 and up", min: 2000, max: null },
    { label: "No limit", min: null, max: null },
];

type Props = {
    saved?: any;                    // the customer's saved answers, if any
    onSaved: (preference: any) => void;
    buttonText?: string;
};

export default function PreferencesForm({ saved, onSaved, buttonText = "Save my taste" }: Props) {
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
        if (!audience) return setError("Please choose who you shop for");
        if (picked.length === 0) return setError("Pick at least one category you like");

        try {
            const { min, max } = budgets[budget];
            const res = await apiClient.put(apiEndpoints.preferences, {
                audience,
                categories: picked,
                budgetMin: min ?? undefined,
                budgetMax: max ?? undefined,
            });
            message.success("Thank you, your recommendations are updated");
            onSaved(res.data);
        } catch (err: any) {
            setError(String(err.response?.data?.message));
        }
    };

    const chip = (selected: boolean) => `pref-chip ${selected ? "selected" : ""}`;

    return (
        <div className="pref-form">
            <div>
                <div className="pref-question">Who do you shop for?</div>
                <div className="pref-options">
                    {audiences.map(a => (
                        <button key={a.value} type="button" className={chip(audience === a.value)} onClick={() => setAudience(a.value)}>
                            {a.label}
                        </button>
                    ))}
                </div>
            </div>

            <div>
                <div className="pref-question">What do you love? (pick any)</div>
                <div className="pref-options">
                    {categories.map(c => (
                        <button key={c.slug} type="button" className={chip(picked.includes(c.slug))} onClick={() => toggleCategory(c.slug)}>
                            {c.name}
                        </button>
                    ))}
                </div>
            </div>

            <div>
                <div className="pref-question">Your budget per piece</div>
                <div className="pref-options">
                    {budgets.map((b, index) => (
                        <button key={b.label} type="button" className={chip(budget === index)} onClick={() => setBudget(index)}>
                            {b.label}
                        </button>
                    ))}
                </div>
            </div>

            {error && <div className="pref-error">{error}</div>}

            <button type="button" className="pref-save" onClick={handleSave}>{buttonText}</button>
        </div>
    );
}
