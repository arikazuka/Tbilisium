'use client';

import AuthModal from "@/components/auth-modal/AuthModal";
import Header from "@/components/header/Header";
import { useEffect, useState } from "react";
import { message } from "antd";
import "./profileStyle.css";
import { apiClient } from "@/apiClient/apilClient"
import { apiEndpoints } from "@/utils/constants"
import PreferencesForm from "@/components/preferences/PreferencesForm";
import { useLanguage } from "@/components/i18n/LanguageProvider";

export default function ProfilePage() {
    const { t } = useLanguage();


    const [username, setUsername] = useState("");
    const [signedIn, setSignedIn] = useState(false);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [activeTab, setActiveTab] = useState("login");


    const [wishlist, setWishlist] = useState<any>(null);
    const [cart, setCart] = useState<any>(null);
    useEffect(() => {
        const token = localStorage.getItem("token");
        if (token) {
            setSignedIn(true);
        }
    }, []);


    // Profile data comes from the backend (GET /auth/me)
    const [name, setName] = useState("");
    const [phone, setPhone] = useState("");
    const [avatarUrl, setAvatarUrl] = useState("");
    const [currentPassword, setCurrentPassword] = useState("");
    const [newPassword, setNewPassword] = useState("");
    const [error, setError] = useState("");
    // Style quiz answers. undefined = still loading, null = never answered
    const [preference, setPreference] = useState<any>(undefined);

    useEffect(() => {
        if (!signedIn) return;
        apiClient.get(apiEndpoints.preferences).then(res => setPreference(res.data || null));
    }, [signedIn]);

    useEffect(() => {
        if (!signedIn) return;
        apiClient.get(apiEndpoints.getProfile).then(res => {
            setName(res.data.name || "");
            setPhone(res.data.phone || "");
            setAvatarUrl(res.data.avatarUrl || "");
        });
    }, [signedIn]);

    // Tell the header to reload the name / avatar
    const refreshHeader = () => window.dispatchEvent(new Event("profile-updated"));

    const handleAvatarChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file) return;

        const form = new FormData();
        form.append("file", file);

        try {
            const upload = await apiClient.post(apiEndpoints.upload, form);
            await apiClient.patch(apiEndpoints.updateProfile, { avatarUrl: upload.data.url });
            setAvatarUrl(upload.data.url);
            setError("");
            refreshHeader();
        } catch (err: any) {
            setError(String(err.response?.data?.message));
        }
    };

    const handleSaveProfile = async (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        try {
            await apiClient.patch(apiEndpoints.updateProfile, { name, phone });
            setError("");
            refreshHeader();
        } catch (err: any) {
            setError(String(err.response?.data?.message));
        }
    };

    const handleChangePassword = async (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        try {
            await apiClient.post(apiEndpoints.changePassword, { currentPassword, newPassword });
            setCurrentPassword("");
            setNewPassword("");
            setError("");
            message.success(t("profile.passwordUpdated"));
        } catch (err: any) {
            setError(String(err.response?.data?.message));
        }
    };

    useEffect(() => {
        apiClient.get(apiEndpoints.getWishlist)
            .then(data => {
                // 👈 Extract .data from the Axios response wrapper
                setWishlist(data.data || data)
            })
            .catch(err => console.log(err))
    }, [])

    useEffect(() => {
        apiClient.get(apiEndpoints.getCart)
            .then(data => {
                // 👈 Extract .data from the Axios response wrapper
                setCart(data.data || data)
                console.log(data.data, 'cart')
            })
            .catch(err => console.log(err))
    }, [])










    return (
        <div className="profile-page">
            <Header
                setIsModalOpen={setIsModalOpen}
                setActiveTab={setActiveTab}
                signedIn={signedIn}
                setSignedIn={setSignedIn}
                username={username}
            />

            {isModalOpen && (
                <AuthModal
                    setIsModalOpen={setIsModalOpen}
                    setActiveTab={setActiveTab}
                    activeTab={activeTab}
                    setSignedIn={setSignedIn}
                    username={username}
                    setUsername={setUsername}
                />
            )}






            {/* MAIN PROFILE WRAPPER */}
            <main className="profile-layout">
                <div className="profile-card">

                    {/* 1. Avatar Header */}
                    <div className="avatar-header">
                        <div className="avatar-info">
                            <div className="avatar-circle">
                                {avatarUrl
                                    ? <img src={avatarUrl} alt="Avatar" />
                                    : <span className="avatar-initial">{name.charAt(0).toUpperCase() || "?"}</span>}
                            </div>
                            <div>{name}</div>
                        </div>
                        <label htmlFor="avatar-file-input" className="change-btn">
                            {t("profile.changeAvatar")}
                        </label>
                        <input id="avatar-file-input" type="file" accept="image/*" hidden onChange={handleAvatarChange} />
                    </div>

                    {/* Progress Bar Placeholder (Uncomment/Toggle when implementing upload state) */}
                    {/* 
                    <div className="upload-progress-container">
                        <div className="upload-progress-bar" style={{ width: '60%' }}></div>
                    </div> 
                    */}

                    {/* Error State Badges (Uncomment to view/style state variants) */}
                    {error && <div className="error-alert">{error}</div>}

                    {/* 2. Editable Name & Phone Form */}
                    <form className="profile-form" onSubmit={handleSaveProfile}>
                        <div className="form-field">
                            <label htmlFor="name-input">{t("profile.name")}</label>
                            <input
                                id="name-input"
                                type="text"
                                placeholder={t("profile.namePlaceholder")}
                                value={name}
                                onChange={(e) => setName(e.target.value)}
                            />
                        </div>

                        <div className="form-field">
                            <label htmlFor="phone-input">{t("profile.phone")}</label>
                            <input
                                id="phone-input"
                                type="tel"
                                placeholder="+995 555 00 00 00"
                                value={phone}
                                onChange={(e) => setPhone(e.target.value)}
                            />
                        </div>

                        <button type="submit" className="primary-btn">
                            {t("profile.save")}
                        </button>
                    </form>

                    {/* 3. Stats Row */}
                    <div className="stats-row">
                        <div className="stat-box">
                            {/* 👈 Remove .items if wishlist is already an array */}
                            <span className="stat-value">{wishlist?.length || 0}</span>
                            <span className="stat-label">{t("profile.wishlist")}</span>
                        </div>

                        <div className="stat-box">
                            {/* 👈 Remove .items if cart is already an array */}
                            <span className="stat-value">{cart?.length || 0}</span>
                            <span className="stat-label">{t("profile.cart")}</span>
                        </div>
                    </div>

                    {/* Taste preferences, used for "Recommended for you" */}
                    <div className="password-section">
                        <h2 className="section-title">{t("profile.tasteTitle")}</h2>
                        <p className="taste-note">
                            {preference === null
                                ? t("profile.tasteEmpty")
                                : t("profile.tasteSaved")}
                        </p>
                        <PreferencesForm saved={preference} onSaved={setPreference} />
                    </div>

                    {/* 4. Change Password Form */}
                    <div className="password-section">
                        <h2 className="section-title">{t("profile.passwordTitle")}</h2>

                        <form className="profile-form" onSubmit={handleChangePassword}>
                            <div className="form-field">
                                <label htmlFor="current-password">{t("profile.currentPassword")}</label>
                                <input
                                    id="current-password"
                                    type="password"
                                    placeholder="••••••••"
                                    value={currentPassword}
                                    onChange={(e) => setCurrentPassword(e.target.value)}
                                />
                            </div>

                            <div className="form-field">
                                <label htmlFor="new-password">{t("profile.newPassword")}</label>
                                <input
                                    id="new-password"
                                    type="password"
                                    placeholder="••••••••"
                                    value={newPassword}
                                    onChange={(e) => setNewPassword(e.target.value)}
                                />
                            </div>

                            <button type="submit" className="secondary-btn">
                                {t("profile.updatePassword")}
                            </button>
                        </form>
                    </div>

                </div>
            </main>
        </div>
    );
}


