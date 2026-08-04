import Link from "next/link";
import "./header.styles.css";
import {
    UserOutlined,
    HeartOutlined,
    ShoppingCartOutlined,
    LogoutOutlined,
    DownOutlined
} from '@ant-design/icons';
import { Dropdown, MenuProps } from "antd";

type HeaderProps = {
    setIsModalOpen: (value: boolean) => void
    setActiveTab: (value: 'login' | 'register') => void
    signedIn: boolean
    setSignedIn: (value: boolean) => void
    username: string
}

const Header = ({ setIsModalOpen, setActiveTab, signedIn, setSignedIn, username }: HeaderProps) => {



    const handleClickLogin = () => {
        setIsModalOpen(true);
        setActiveTab("login");
    }
    const handleClickRegister = () => {
        setIsModalOpen(true);
        setActiveTab("register");
    }

    const handleLogout = () => {
        localStorage.removeItem("token")
        setSignedIn(false)

    }

    const userMenuItems: MenuProps['items'] = [
        {
            key: 'profile',
            label: <Link href="/profile">My Profile</Link>,
            icon: <UserOutlined />,
        },
        {
            key: 'wishlist',
            label: <Link href="/wishlist-page">Saved Wishlist</Link>,
            icon: <HeartOutlined />,
        },
        {
            key: 'cart',
            label: <Link href="/cart-page">Shopping Cart</Link>,
            icon: <ShoppingCartOutlined />,
        },
        {
            type: 'divider',
        },
        {
            key: 'logout',
            label: 'Logout',
            icon: <LogoutOutlined />,
            danger: true,
            onClick: handleLogout,
        },
    ];

    return (
        <header className="header">
            {/* Brand Logo & Title */}
            <Link href="/" className="left" style={{ textDecoration: 'none', color: 'inherit' }}>
                <div className="icon" aria-label="Tbilisium Logo"></div>
                <span className="brand-title">Tbilisium</span>
            </Link>

            {/* Navigation Actions */}
            <nav className="right">
                {signedIn ? (
                    <div className="user-nav">
                        {/* 1. Wishlist Icon Link */}
                        <Link
                            href="/wishlist-page"
                            className="wishlist-btn"
                            aria-label="Wishlist"
                            title="Wishlist"
                            style={{ textDecoration: 'none', display: 'inline-flex', alignItems: 'center', justifyContent: 'center' }}
                        >
                            ❤️
                        </Link>

                        {/* 2. Cart Icon Link */}
                        <Link
                            href="/cart-page"
                            className="cart-btn"
                            aria-label="Cart"
                            title="Cart"
                            style={{ textDecoration: 'none', display: 'inline-flex', alignItems: 'center', justifyContent: 'center' }}
                        >
                            🛒
                        </Link>

                        {/* 3. Ant Design User Profile Dropdown */}
                        <Dropdown
                            menu={{ items: userMenuItems }}
                            placement="bottomRight"
                            trigger={['click']}
                            overlayClassName="tbilisium-dropdown"
                        >
                            <button type="button" className="user-profile-btn">
                                <UserOutlined style={{ fontSize: '15px' }} />
                                <span className="welcome-label">Welcome {username}</span>
                                <DownOutlined style={{ fontSize: '10px', marginLeft: '2px' }} />
                            </button>
                        </Dropdown>
                    </div>
                ) : (
                    <>
                        <button type="button" className="btn-sign-in" onClick={handleClickLogin}>
                            Sign In
                        </button>
                        <button type="button" className="btn-sign-up" onClick={handleClickRegister}>
                            Sign Up
                        </button>
                    </>
                )}
            </nav>
        </header>
    );
};

export default Header;  