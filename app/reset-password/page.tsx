'use client';

import Link from "next/link";
import { useState } from "react";
import { apiClient } from "@/apiClient/apilClient";
import { apiEndpoints } from "@/utils/constants";
import { useLanguage } from "@/components/i18n/LanguageProvider";
import "@/components/auth-modal/authmodal.css";

// Opened from the link in the password reset email: /reset-password#<token>
export default function ResetPasswordPage() {
    const { t } = useLanguage();
    const [password, setPassword] = useState("");
    const [confirm, setConfirm] = useState("");
    const [error, setError] = useState("");
    const [saving, setSaving] = useState(false);
    const [done, setDone] = useState(false);

    const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        if (password !== confirm) {
            setError(t("auth.mismatch"));
            return;
        }

        setError("");
        setSaving(true);
        try {
            await apiClient.post(apiEndpoints.resetPassword, { token: window.location.hash.slice(1), password });
            localStorage.removeItem("token"); // they log in again with the new password
            setDone(true);
        } catch (err: any) {
            const reasons: Record<number, string> = { 400: "auth.resetInvalid", 409: "auth.samePassword" };
            setError(t(reasons[err.response?.status] || "auth.forgotFailed"));
        } finally {
            setSaving(false);
        }
    };

    return (
        <main className="auth-overlay">
            <div className="auth-card">
                <div className="auth-header">
                    <span className="auth-badge">Tbilisium</span>
                    <h1 className="auth-title">{t("auth.resetTitle")}</h1>
                </div>

                {done ? (
                    <div className="auth-form">
                        <p className="auth-note" role="status">{t("auth.resetDone")}</p>
                        <Link href="/" className="submit-btn">{t("auth.goToStore")}</Link>
                    </div>
                ) : (
                    <form className="auth-form" onSubmit={handleSubmit}>
                        <div className="input-group">
                            <label htmlFor="new-password">{t("auth.newPassword")}</label>
                            <input
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                id="new-password"
                                type="password"
                                required
                                minLength={6}
                                autoComplete="new-password"
                                placeholder={t("auth.newPasswordPlaceholder")}
                            />
                        </div>
                        <div className="input-group">
                            <label htmlFor="confirm-password">{t("auth.confirmPassword")}</label>
                            <input
                                value={confirm}
                                onChange={(e) => setConfirm(e.target.value)}
                                id="confirm-password"
                                type="password"
                                required
                                autoComplete="new-password"
                                placeholder={t("auth.confirmPlaceholder")}
                            />
                        </div>
                        {error && <p className="backendMessage">{error}</p>}
                        <button type="submit" className="submit-btn" disabled={saving}>{t("auth.resetButton")}</button>
                    </form>
                )}
            </div>
        </main>
    );
}
