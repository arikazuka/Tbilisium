'use client';

import Link from "next/link";
import { useEffect, useState } from "react";
import { apiClient } from "@/apiClient/apilClient";
import { apiEndpoints } from "@/utils/constants";
import { useLanguage } from "@/components/i18n/LanguageProvider";
import LanguageSwitcher from "@/components/language-switcher/LanguageSwitcher";
import "./header.styles.css";
import {
    UserOutlined,
    HeartOutlined,
    ShoppingCartOutlined,
    LogoutOutlined,
    DownOutlined
} from '@ant-design/icons';
import { Dropdown, MenuProps } from "antd";
import { link } from "fs";

type HeaderProps = {
    setIsModalOpen: (value: boolean) => void
    setActiveTab: (value: any) => void
    signedIn: boolean
    setSignedIn: (value: boolean) => void
    username?: string
    wishlistCount?: number
    cartCount?: number
}

const Header = ({
    setIsModalOpen,
    setActiveTab,
    signedIn,
    setSignedIn,
    username = "",
    wishlistCount = 0,
    cartCount = 0,
}: HeaderProps) => {
    const { t } = useLanguage();

    const handleClickLogin = () => {
        setIsModalOpen(true);
        setActiveTab("login");
    }

    const handleClickRegister = () => {
        setIsModalOpen(true);
        setActiveTab("register");
    }

    const handleLogout = () => {
        localStorage.removeItem("token");
        setSignedIn(false);
    }

    // Name and avatar come from the backend (GET /auth/me)
    const [name, setName] = useState("");
    const [avatarUrl, setAvatarUrl] = useState("");

    useEffect(() => {
        if (!signedIn) return;

        const loadProfile = () => {
            apiClient.get(apiEndpoints.getProfile).then(res => {
                setName(res.data.name || "");
                setAvatarUrl(res.data.avatarUrl || "");
            });
        };

        loadProfile();
        // The profile page fires this event after saving
        window.addEventListener("profile-updated", loadProfile);
        return () => window.removeEventListener("profile-updated", loadProfile);
    }, [signedIn]);

    const initials = name
        ? name.split(" ").map(w => w[0]).join("").toUpperCase().slice(0, 2)
        : "?";

    const userMenuItems: MenuProps['items'] = [
        {
            key: 'profile',
            label: <Link href="/profile-page">{t("header.myProfile")}</Link>,
            icon: <UserOutlined />,
        },
        {
            key: 'wishlist',
            label: <Link href="/wishlist-page">{t("header.wishlist")}</Link>,
            icon: <HeartOutlined />,
        },
        {
            key: 'cart',
            label: <Link href="/cart-page">{t("header.cart")}</Link>,
            icon: <ShoppingCartOutlined />,
        },
        { type: 'divider' },
        {
            key: 'logout',
            label: <Link href="/">{t("header.logout")}</Link>,
            icon: <LogoutOutlined />,
            danger: true,
            onClick: handleLogout,
        },
    ];

    return (
        <header className="header">
            {/* Brand */}
            <Link href="/" className="left" style={{ textDecoration: 'none', color: 'inherit' }}>
                <div className="icon" aria-label="Tbilisium Logo" />
                <span className="brand-title">Tbilisium</span>
            </Link>

            {/* Nav */}
            <nav className="right">
                <LanguageSwitcher />
                {signedIn ? (
                    <div className="user-nav">

                        {/* Wishlist chip */}
                        <Link href="/wishlist-page" className="wishlist-btn" aria-label={t("header.wishlist")}>
                            ❤️
                            {wishlistCount > 0 && (
                                <span className="chip-count">{wishlistCount}</span>
                            )}
                        </Link>

                        <div className="nav-sep" />

                        {/* Cart chip */}
                        <Link href="/cart-page" className="cart-btn" aria-label={t("header.cart")}>
                            🛒
                            {cartCount > 0 && (
                                <span className="chip-count">{cartCount}</span>
                            )}
                        </Link>

                        <div className="nav-sep" />

                        {/* Profile pill dropdown */}
                        <Dropdown
                            menu={{ items: userMenuItems }}
                            placement="bottomRight"
                            trigger={['click']}
                            classNames={{ root: "tbilisium-dropdown" }}
                        >
                            <button type="button" className="user-profile-btn">
                                <div className="user-avatar">
                                    {avatarUrl
                                        ? <img src={avatarUrl} alt="" className="avatar-img" />
                                        : initials}
                                </div>
                                <span className="welcome-label">{name}</span>
                                <DownOutlined style={{ fontSize: '8px', opacity: 0.6 }} />
                            </button>
                        </Dropdown>

                    </div>
                ) : (
                    <>
                        <button type="button" className="btn-sign-in" onClick={handleClickLogin}>
                            {t("header.signIn")}
                        </button>
                        <button type="button" className="btn-sign-up" onClick={handleClickRegister}>
                            {t("header.signUp")}
                        </button>
                    </>
                )}
            </nav>
        </header>
    );
};

export default Header;