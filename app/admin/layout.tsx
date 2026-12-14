'use client';

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Button, ConfigProvider, Form, Input, message, theme } from "antd";
import { apiClient } from "@/apiClient/apilClient";
import { apiEndpoints } from "@/utils/constants";
import {
    AppstoreOutlined,
    DashboardOutlined,
    GiftOutlined,
    LogoutOutlined,
    MailOutlined,
    ShoppingOutlined,
    TagsOutlined,
    TeamOutlined,
    UnorderedListOutlined,
} from "@ant-design/icons";
import "./admin.css";

const links = [
    { href: "/admin", label: "Dashboard", icon: <DashboardOutlined /> },
    { href: "/admin/products", label: "Products", icon: <ShoppingOutlined /> },
    { href: "/admin/categories", label: "Categories", icon: <AppstoreOutlined /> },
    { href: "/admin/orders", label: "Orders", icon: <UnorderedListOutlined /> },
    { href: "/admin/users", label: "Users", icon: <TeamOutlined /> },
    { href: "/admin/coupons", label: "Coupons", icon: <GiftOutlined /> },
    { href: "/admin/subscribers", label: "Subscribers", icon: <MailOutlined /> },
];

const themeConfig = {
    algorithm: theme.darkAlgorithm,
    token: {
        colorPrimary: "#c5a059",
        colorBgBase: "#140c0f",
        colorBgContainer: "#211216",
        colorBgElevated: "#2b171c",
        colorBorder: "rgba(197, 160, 89, 0.25)",
        colorTextBase: "#f1e6d0",
        borderRadius: 10,
        fontSize: 15,
    },
    components: {
        Button: { primaryColor: "#140c0f", fontWeight: 600, controlHeight: 38 },
        Input: { controlHeight: 38 },
        Select: { controlHeight: 38 },
    },
};

export default function AdminLayout({ children }: { children: React.ReactNode }) {
    const pathname = usePathname();
    // loading -> checking the token, login -> no token, denied -> not an admin, ok -> admin
    const [status, setStatus] = useState<"loading" | "login" | "denied" | "ok">("loading");

    const checkAdmin = () => {
        if (!localStorage.getItem("token")) {
            setStatus("login");
            return;
        }
        apiClient.get(apiEndpoints.getProfile)
            .then(res => setStatus(res.data.role === "ADMIN" ? "ok" : "denied"))
            .catch(() => setStatus("login"));
    };

    useEffect(checkAdmin, []);

    const handleLogin = async (values: { login: string; password: string }) => {
        try {
            const res = await apiClient.post(apiEndpoints.login, values);
            localStorage.setItem("token", res.data.accessToken);
            checkAdmin();
        } catch (err: any) {
            message.error(String(err.response?.data?.message));
        }
    };

    const handleLogout = () => {
        localStorage.removeItem("token");
        setStatus("login");
    };

    if (status === "loading") return null;

    if (status !== "ok") {
        return (
            <ConfigProvider theme={themeConfig}>
                <div className="admin-center">
                    <div className="admin-login-card">
                        <h1>Tbilisium Admin</h1>
                        {status === "denied" ? (
                            <>
                                <p>This account is not an admin.</p>
                                <Button block onClick={handleLogout}>Log out</Button>
                            </>
                        ) : (
                            <>
                                <p>Sign in with an admin account.</p>
                                <Form layout="vertical" onFinish={handleLogin}>
                                    <Form.Item name="login" label="Email or username" rules={[{ required: true }]}>
                                        <Input />
                                    </Form.Item>
                                    <Form.Item name="password" label="Password" rules={[{ required: true }]}>
                                        <Input.Password />
                                    </Form.Item>
                                    <Button type="primary" htmlType="submit" block>Sign in</Button>
                                </Form>
                            </>
                        )}
                    </div>
                </div>
            </ConfigProvider>
        );
    }

    return (
        <ConfigProvider theme={themeConfig}>
            <div className="admin-shell">
                <aside className="admin-sidebar">
                    <div className="admin-brand">TBILISIUM</div>
                    <div className="admin-brand-sub">Admin panel</div>
                    {links.map(link => (
                        <Link
                            key={link.href}
                            href={link.href}
                            className={`admin-link ${pathname === link.href ? "active" : ""}`}
                        >
                            {link.icon}
                            {link.label}
                        </Link>
                    ))}
                    <div className="admin-sidebar-footer">
                        <Link href="/" className="admin-link"><ShoppingOutlined />View store</Link>
                        <a className="admin-link" onClick={handleLogout} style={{ cursor: "pointer" }}><LogoutOutlined />Log out</a>
                    </div>
                </aside>
                <main className="admin-main">{children}</main>
            </div>
        </ConfigProvider>
    );
}
