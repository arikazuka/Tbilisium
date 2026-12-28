import { apiEndpoints, BASE_URL, statusCodeRegex } from "@/utils/constants";
import "./authmodal.css";
import ForgotPasswordForm from "./ForgotPasswordForm";
import { useState } from "react";
import { apiClient } from "@/apiClient/apilClient";
import { message } from 'antd';
import { useLanguage } from "@/components/i18n/LanguageProvider";

type AuthModalProps = {
    setIsModalOpen: (value: boolean) => void
    setActiveTab: (value: any) => void
    activeTab: string
    setSignedIn: (value: boolean) => void
    username: string
    setUsername: (value: string) => void
}

type ResponseError = {
    error: string
    message: string
    statusCode: number
}

const AuthModal = ({ setIsModalOpen, setActiveTab, activeTab, setSignedIn, username, setUsername }: AuthModalProps) => {
    const { t } = useLanguage();


    const [password, setPassword] = useState("");
    // Local state: what is typed in the login box must not leak into the header's username.
    const [loginId, setLoginId] = useState("");


    const [registerEmail, setRegisterEmail] = useState("");
    const [registerUsername, setRegisterUsername] = useState("");
    const [registerPassword, setRegisterPassword] = useState("");
    const [registerConfirmPassword, setRegisterConfirmPassword] = useState("");

    const [errorMessage, setErrorMessage] = useState('');

    const handleLoginSuccess = (user: string) => {
        setSignedIn(true);
        setUsername(user);
        setIsModalOpen(false);

        // Modern Pop-Up Notification
        message.success({
            content: `Welcome back, ${user}!`,
            duration: 3,
            style: { marginTop: '10vh' },
        });
    };


    const switchTab = (tab: string) => {
        setErrorMessage("");
        setActiveTab(tab);
    }

    const closemodal = () => {
        setIsModalOpen(false);
    }

    const handleLoginSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();


        const loginResponse = apiClient.post(apiEndpoints.login, { login: loginId, password: password })


        loginResponse.then(data => {
            localStorage.setItem("token", data.data.accessToken);
            setSignedIn(true);
            closemodal();
            setSignedIn(true);

            setIsModalOpen(false);

            // Modern Pop-Up Notification
            message.success({
                content: t("auth.loginSuccess"),
                duration: 3,
                style: { marginTop: '10vh' },
            });

        }).catch(error => {
            setErrorMessage(error.response?.status === 401 ? t("auth.wrongLogin") : error.response?.data?.message || t("auth.forgotFailed"))
        });



    }




    const handleRegisterSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        if (registerPassword !== registerConfirmPassword) {
            setErrorMessage(t("auth.mismatch"));
            return;
        }

        const response2 = apiClient.post(apiEndpoints.register, { email: registerEmail, password: registerPassword, name: registerUsername })

        response2.then(data => {
            localStorage.setItem("token", data.data.accessToken);
            setSignedIn(true);
            closemodal();
            closemodal();
            setSignedIn(true);

            setIsModalOpen(false);

            // Modern Pop-Up Notification
            message.success({
                content: t("auth.registerSuccess"),
                duration: 3,
                style: { marginTop: '10vh' },
            });

        }).catch(error => {
            setErrorMessage(error.response?.data?.message || t("auth.forgotFailed"))
        });
    }





    return (
        <div className="auth-overlay">
            <div className="auth-card">
                {/* Close Button */}
                <button type="button" className="auth-close" aria-label="Close modal" onClick={closemodal}>
                    &times;
                </button>

                {/* Modal Brand Header */}
                <div className="auth-header">
                    <span className="auth-badge">Tbilisium</span>
                    <h2 className="auth-title">
                        {t(activeTab === "login" ? "auth.welcomeBack" : activeTab === "forgot" ? "auth.resetTitle" : "auth.createAccount")}
                    </h2>
                </div>

                {/* Navigation Tabs */}
                <div className="auth-tabs">
                    <button
                        type="button"
                        className={`tab-btn ${activeTab === "login" ? "active" : ""}`}
                        onClick={() => switchTab("login")}
                    >
                        {t("auth.tabLogin")}
                    </button>
                    <button
                        type="button"
                        className={`tab-btn ${activeTab === "register" ? "active" : ""}`}
                        onClick={() => switchTab("register")}
                    >
                        {t("auth.tabRegister")}
                    </button>
                </div>

                {/* Login Form */}
                {activeTab === "login" && (
                    <form className="auth-form" onSubmit={handleLoginSubmit}>
                        <div className="input-group">
                            <label htmlFor="login-username">{t("auth.loginId")}</label>
                            <input
                                value={loginId}
                                onChange={(e) => setLoginId(e.target.value)}
                                id="login-username"
                                type="text"
                                placeholder={t("auth.loginIdPlaceholder")}
                            />
                        </div>
                        {errorMessage && (
                            <p className="backendMessage">
                                <span aria-hidden="true">⚠️</span>
                                {errorMessage}
                            </p>
                        )}


                        <div className="input-group">
                            <label htmlFor="login-password">{t("auth.password")}</label>
                            <input
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                id="login-password"
                                type="password"
                                placeholder="••••••••"
                            />
                            <button type="button" className="auth-link" onClick={() => switchTab("forgot")}>
                                {t("auth.forgotLink")}
                            </button>
                        </div>

                        <button type="submit" className="submit-btn">
                            {t("auth.loginButton")}
                        </button>
                    </form>
                )}

                {activeTab === "forgot" && <ForgotPasswordForm />}

                {/* Register Form */}
                {activeTab === "register" && (
                    <form className="auth-form" onSubmit={handleRegisterSubmit}>
                        <div className="input-group">
                            <label htmlFor="reg-email">{t("auth.email")}</label>
                            <input
                                value={registerEmail}
                                onChange={(e) => setRegisterEmail(e.target.value)}
                                id="reg-email"
                                type="text"
                                placeholder={t("auth.emailPlaceholder")}
                            />
                        </div>
                        <div className="input-group">
                            <label htmlFor="reg-username">{t("auth.username")}</label>
                            <input
                                value={registerUsername}
                                onChange={(e) => setRegisterUsername(e.target.value)}
                                id="reg-username"
                                type="text"
                                placeholder={t("auth.usernamePlaceholder")}
                            />
                        </div>

                        <div className="input-group">
                            <label htmlFor="reg-password">{t("auth.password")}</label>
                            <input
                                value={registerPassword}
                                onChange={(e) => setRegisterPassword(e.target.value)}
                                id="reg-password"
                                type="password"
                                placeholder={t("auth.createPasswordPlaceholder")}
                            />
                        </div>
                        <div className="input-group">
                            <label htmlFor="reg-password">{t("auth.confirmPassword")}</label>
                            <input
                                value={registerConfirmPassword}
                                onChange={(e) => setRegisterConfirmPassword(e.target.value)}
                                id="reg-password"
                                type="password"
                                placeholder={t("auth.confirmPlaceholder")}
                            />
                        </div>
                        {errorMessage && (
                            <p className="backendMessage">
                                <span aria-hidden="true">⚠️</span>
                                {errorMessage}
                            </p>
                        )}

                        <button type="submit" className="submit-btn">
                            {t("auth.registerButton")}
                        </button>
                    </form>
                )}
            </div>
        </div>
    );
};

export default AuthModal;