'use client';

import AuthModal from "@/components/auth-modal/AuthModal";
import Header from "@/components/header/Header";
import Link from "next/link";
import { useEffect, useState } from "react";
import { message } from "antd";
import "./profileStyle.css";
import { apiClient } from "@/apiClient/apilClient"
import { apiEndpoints } from "@/utils/constants"
import PreferencesForm from "@/components/preferences/PreferencesForm";
import { useLanguage } from "@/components/i18n/LanguageProvider";

// Georgian month names, written out so the dates never depend on what the browser knows
const monthsKa = ["იანვარი", "თებერვალი", "მარტი", "აპრილი", "მაისი", "ივნისი", "ივლისი", "აგვისტო", "სექტემბერი", "ოქტომბერი", "ნოემბერი", "დეკემბერი"];
const monthsKaFrom = ["იანვრიდან", "თებერვლიდან", "მარტიდან", "აპრილიდან", "მაისიდან", "ივნისიდან", "ივლისიდან", "აგვისტოდან", "სექტემბრიდან", "ოქტომბრიდან", "ნოემბრიდან", "დეკემბრიდან"];

type Section = "overview" | "details" | "taste" | "orders" | "security";
const sections: Section[] = ["overview", "details", "taste", "orders", "security"];

export default function ProfilePage() {
    const { t, lang, fp } = useLanguage();

    const [username, setUsername] = useState("");
    const [signedIn, setSignedIn] = useState(false);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [activeTab, setActiveTab] = useState("login");
    const [section, setSection] = useState<Section>("overview");

    useEffect(() => {
        const token = localStorage.getItem("token");
        if (token) {
            setSignedIn(true);
        }
    }, []);

    // Profile data comes from the backend (GET /auth/me)
    const [name, setName] = useState("");
    const [phone, setPhone] = useState("");
    const [email, setEmail] = useState("");
    const [memberSince, setMemberSince] = useState("");
    const [avatarUrl, setAvatarUrl] = useState("");
    const [currentPassword, setCurrentPassword] = useState("");
    const [newPassword, setNewPassword] = useState("");
    const [error, setError] = useState("");
    // Style quiz answers. undefined = still loading, null = never answered
    const [preference, setPreference] = useState<any>(undefined);
    const [wishlistCount, setWishlistCount] = useState(0);
    const [cartCount, setCartCount] = useState(0);
    const [orders, setOrders] = useState<any[]>([]);

    useEffect(() => {
        if (!signedIn) return;
        apiClient.get(apiEndpoints.getProfile).then(res => {
            setName(res.data.name || "");
            setPhone(res.data.phone || "");
            setEmail(res.data.email || "");
            setMemberSince(res.data.createdAt || "");
            setAvatarUrl(res.data.avatarUrl || "");
        });
        apiClient.get(apiEndpoints.preferences).then(res => setPreference(res.data || null));
        apiClient.get(apiEndpoints.getWishlist).then(res => setWishlistCount((res.data?.items || res.data || []).length));
        apiClient.get(apiEndpoints.getCart).then(res => setCartCount(res.data?.totalQuantity || 0));
        apiClient.get(apiEndpoints.orders).then(res => setOrders(res.data?.items || []));
    }, [signedIn]);

    // Tell the header to reload the name / avatar
    const refreshHeader = () => window.dispatchEvent(new Event("profile-updated"));

    const openSection = (next: Section) => {
        setError("");
        setSection(next);
    };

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
            message.success(t("profile.saved"));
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

    const handleLogout = () => {
        localStorage.removeItem("token");
        window.location.href = "/";
    };

    // "Guild member since December 2026"  /  "გილდიის წევრი 2026 წლის დეკემბრიდან"
    const sinceText = (date: string) => {
        const d = new Date(date);
        return lang === "ka"
            ? `${d.getFullYear()} წლის ${monthsKaFrom[d.getMonth()]}`
            : d.toLocaleDateString("en-US", { month: "long", year: "numeric" });
    };
    // "14 December 2026"
    const dayText = (date: string) => {
        const d = new Date(date);
        return lang === "ka"
            ? `${d.getDate()} ${monthsKa[d.getMonth()]} ${d.getFullYear()}`
            : d.toLocaleDateString("en-US", { day: "numeric", month: "long", year: "numeric" });
    };
    const firstName = name.split(" ")[0];

    const panelHeader = (title: string, text?: string) => (
        <div className="account-panel-head">
            <h2>{title}</h2>
            {text && <p>{text}</p>}
        </div>
    );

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

            <main className="account">
                {/* Member card */}
                <section className="member-card">
                    <div className="member-identity">
                        <label htmlFor="avatar-file-input" className="member-avatar" title={t("profile.changePhoto")}>
                            {avatarUrl
                                ? <img src={avatarUrl} alt="" />
                                : <span>{name.charAt(0).toUpperCase() || "?"}</span>}
                            <span className="member-avatar-edit">{t("profile.changePhoto")}</span>
                        </label>
                        <input id="avatar-file-input" type="file" accept="image/*" hidden onChange={handleAvatarChange} />

                        <div>
                            <span className="member-badge">{t("profile.memberSince", {
                                date: memberSince ? sinceText(memberSince) : "",
                            })}</span>
                            <h1>{name || " "}</h1>
                            <p className="member-email">{email || " "}</p>
                        </div>
                    </div>

                    <div className="member-stats">
                        <div><strong>{wishlistCount}</strong><span>{t("profile.wishlist")}</span></div>
                        <div><strong>{cartCount}</strong><span>{t("profile.cart")}</span></div>
                        <div><strong>{orders.length}</strong><span>{t("profile.ordersLabel")}</span></div>
                    </div>
                </section>

                <div className="account-body">
                    {/* Account menu */}
                    <nav className="account-menu">
                        {sections.map((s) => (
                            <button
                                key={s}
                                type="button"
                                className={`account-menu-item ${section === s ? "active" : ""}`}
                                onClick={() => openSection(s)}
                            >
                                {t(`profile.nav.${s}`)}
                            </button>
                        ))}
                        <span className="account-menu-sep" />
                        <Link href="/wishlist-page" className="account-menu-item">{t("profile.nav.wishlist")}</Link>
                        <Link href="/cart-page" className="account-menu-item">{t("profile.nav.cart")}</Link>
                        <span className="account-menu-sep" />
                        <button type="button" className="account-menu-item logout" onClick={handleLogout}>{t("profile.nav.logout")}</button>
                    </nav>

                    {/* Panels */}
                    <section className="account-panel">
                        {error && <div className="error-alert">{error}</div>}

                        {section === "overview" && (
                            <>
                                {panelHeader(t("profile.welcome", { name: firstName }))}
                                <div className="overview-grid">
                                    <div className="overview-card">
                                        <h3>{preference ? t("profile.overview.tasteDoneTitle") : t("profile.overview.tasteTodoTitle")}</h3>
                                        <p>{preference ? t("profile.overview.tasteDoneText") : t("profile.overview.tasteTodoText")}</p>
                                        <button type="button" className="link-btn" onClick={() => openSection("taste")}>
                                            {preference ? t("profile.overview.tasteEdit") : t("profile.overview.tasteStart")} →
                                        </button>
                                    </div>
                                    <div className="overview-card">
                                        <h3>{t("profile.overview.wishlistTitle")}</h3>
                                        <p>{t("profile.overview.wishlistText", { count: wishlistCount })}</p>
                                        <Link href="/wishlist-page" className="link-btn">{t("profile.overview.wishlistLink")} →</Link>
                                    </div>
                                    <div className="overview-card">
                                        <h3>{t("profile.overview.cartTitle")}</h3>
                                        <p>{t("profile.overview.cartText", { count: cartCount })}</p>
                                        <Link href="/cart-page" className="link-btn">{t("profile.overview.cartLink")} →</Link>
                                    </div>
                                </div>
                                <Link href="/" className="primary-btn continue-btn">{t("profile.overview.continue")}</Link>
                            </>
                        )}

                        {section === "details" && (
                            <>
                                {panelHeader(t("profile.detailsTitle"), t("profile.detailsText"))}
                                <form className="profile-form" onSubmit={handleSaveProfile}>
                                    <div className="form-field">
                                        <label htmlFor="name-input">{t("profile.name")}</label>
                                        <input id="name-input" type="text" placeholder={t("profile.namePlaceholder")} value={name} onChange={(e) => setName(e.target.value)} />
                                    </div>
                                    <div className="form-field">
                                        <label htmlFor="phone-input">{t("profile.phone")}</label>
                                        <input id="phone-input" type="tel" placeholder="+995 555 00 00 00" value={phone} onChange={(e) => setPhone(e.target.value)} />
                                    </div>
                                    <div className="form-field">
                                        <label htmlFor="email-input">{t("profile.email")}</label>
                                        <input id="email-input" type="text" value={email} disabled />
                                    </div>
                                    <button type="submit" className="primary-btn">{t("profile.save")}</button>
                                </form>
                            </>
                        )}

                        {section === "taste" && (
                            <>
                                {panelHeader(t("profile.nav.taste"), preference === null ? t("profile.tasteEmpty") : t("profile.tasteText"))}
                                <PreferencesForm saved={preference} onSaved={setPreference} />
                            </>
                        )}

                        {section === "orders" && (
                            <>
                                {panelHeader(t("profile.ordersTitle"))}
                                {orders.length === 0 ? (
                                    <div className="orders-empty">
                                        <p>{t("profile.ordersEmpty")}</p>
                                        <Link href="/" className="secondary-btn">{t("profile.ordersEmptyCta")}</Link>
                                    </div>
                                ) : (
                                    <div className="order-list">
                                        {orders.map((order) => (
                                            <div key={order.id} className="order-row">
                                                <div>
                                                    <strong>{t("profile.orderNumber", { number: order.orderNumber })}</strong>
                                                    <span>{dayText(order.createdAt)} · {t("profile.orderItems", { count: order.items.length })}</span>
                                                </div>
                                                <span className="order-status">{t(`profile.status.${order.status}`)}</span>
                                                <strong className="order-total">{fp(order.total, true)}</strong>
                                            </div>
                                        ))}
                                    </div>
                                )}
                            </>
                        )}

                        {section === "security" && (
                            <>
                                {panelHeader(t("profile.securityTitle"), t("profile.securityText"))}
                                <form className="profile-form" onSubmit={handleChangePassword}>
                                    <div className="form-field">
                                        <label htmlFor="current-password">{t("profile.currentPassword")}</label>
                                        <input id="current-password" type="password" placeholder="••••••••" value={currentPassword} onChange={(e) => setCurrentPassword(e.target.value)} />
                                    </div>
                                    <div className="form-field">
                                        <label htmlFor="new-password">{t("profile.newPassword")}</label>
                                        <input id="new-password" type="password" placeholder="••••••••" value={newPassword} onChange={(e) => setNewPassword(e.target.value)} />
                                    </div>
                                    <button type="submit" className="primary-btn">{t("profile.updatePassword")}</button>
                                </form>
                            </>
                        )}
                    </section>
                </div>
            </main>
        </div>
    );
}
