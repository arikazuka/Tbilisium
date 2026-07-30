import "./header.styles.css";

type HeaderProps = {
    setIsModalOpen: (value: boolean) => void
    setActiveTab: (value: 'login' | 'register') => void
    signedIn: boolean
    setSignedIn: (value: boolean) => void
}

const Header = ({ setIsModalOpen, setActiveTab, signedIn, setSignedIn }: HeaderProps) => {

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

    return (
        <header className="header">
            <div className="left">
                <div className="icon" aria-label="Tbilisium Logo"></div>
                <span className="brand-title">Tbilisium</span>
            </div>

            <nav className="right">
                {signedIn ? (
                    <div className="user-nav">
                        <button type="button" className="cart-btn" aria-label="Cart">
                            🛒
                        </button>
                        <button type="button" className="user-profile-btn">
                            👤 <span className="welcome-label">Welcome Back</span>
                        </button>
                        <button type="button" className="logout-btn" onClick={handleLogout}>Logout</button>
                    </div>
                ) : (
                    <>
                        <button type="button" className="btn-sign-in" onClick={handleClickLogin}>Sign In</button>
                        <button type="button" className="btn-sign-up" onClick={handleClickRegister}>Sign Up</button>
                    </>
                )}
            </nav>
        </header>
    );
};

export default Header;  