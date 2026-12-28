import { useState } from "react";
import { apiClient } from "@/apiClient/apilClient";
import { apiEndpoints } from "@/utils/constants";
import { useLanguage } from "@/components/i18n/LanguageProvider";

const ForgotPasswordForm = () => {
    const { t, lang } = useLanguage();
    const [email, setEmail] = useState("");
    const [status, setStatus] = useState<"" | "sending" | "sent" | "error">("");

    const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        setStatus("sending");
        try {
            await apiClient.post(apiEndpoints.forgotPassword, { email: email.trim(), lang });
            setStatus("sent");
        } catch {
            setStatus("error");
        }
    };

    if (status === "sent") return <p className="auth-note" role="status">{t("auth.forgotSent")}</p>;

    return (
        <form className="auth-form" onSubmit={handleSubmit}>
            <p className="auth-note">{t("auth.forgotText")}</p>
            <div className="input-group">
                <label htmlFor="forgot-email">{t("auth.email")}</label>
                <input
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    id="forgot-email"
                    type="email"
                    required
                    autoComplete="email"
                    placeholder={t("auth.emailPlaceholder")}
                />
            </div>
            {status === "error" && <p className="backendMessage">{t("auth.forgotFailed")}</p>}
            <button type="submit" className="submit-btn" disabled={status === "sending"}>
                {t("auth.forgotButton")}
            </button>
        </form>
    );
};

export default ForgotPasswordForm;
