import { apiEndpoints, BASE_URL, statusCodeRegex } from "@/utils/constants";
import "./authmodal.css";
import { useState } from "react";
import { apiClient } from "@/apiClient/apilClient";
import { message } from 'antd';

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


    const [password, setPassword] = useState("");
    // Local state: what is typed in the login box must not leak into the header's username.
    const [loginEmail, setLoginEmail] = useState("");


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


    const closemodal = () => {
        setIsModalOpen(false);
    }

    const handleLoginSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();


        const loginResponse = apiClient.post(apiEndpoints.login, { email: loginEmail, password: password })


        loginResponse.then(data => {
            localStorage.setItem("token", data.data.accessToken);
            setSignedIn(true);
            closemodal();
            setSignedIn(true);

            setIsModalOpen(false);

            // Modern Pop-Up Notification
            message.success({
                content: `Login successfull! You can now shop the collection`,
                duration: 3,
                style: { marginTop: '10vh' },
            });

        }).catch(error => {
            setErrorMessage(error.response.data.message)
        });



    }




    const handleRegisterSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        if (registerPassword !== registerConfirmPassword) {
            setErrorMessage('Passwords do not match');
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
                content: `Register successfull! You can now shop the collection`,
                duration: 3,
                style: { marginTop: '10vh' },
            });

        }).catch(error => {
            setErrorMessage(error.response.data.message)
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
                        {activeTab === "login" ? "Welcome Back" : "Create an Account"}
                    </h2>
                </div>

                {/* Navigation Tabs */}
                <div className="auth-tabs">
                    <button
                        type="button"
                        className={`tab-btn ${activeTab === "login" ? "active" : ""}`}
                        onClick={() => setActiveTab("login")}
                    >
                        Login
                    </button>
                    <button
                        type="button"
                        className={`tab-btn ${activeTab === "register" ? "active" : ""}`}
                        onClick={() => setActiveTab("register")}
                    >
                        Register
                    </button>
                </div>

                {/* Login Form */}
                {activeTab === "login" && (
                    <form className="auth-form" onSubmit={handleLoginSubmit}>
                        <div className="input-group">
                            <label htmlFor="login-username">Email</label>
                            <input
                                value={loginEmail}
                                onChange={(e) => setLoginEmail(e.target.value)}
                                id="login-username"
                                type="text"
                                placeholder="Enter your email"
                            />
                        </div>
                        {errorMessage && (
                            <p className="backendMessage">
                                <span aria-hidden="true">⚠️</span>
                                {errorMessage}
                            </p>
                        )}


                        <div className="input-group">
                            <label htmlFor="login-password">Password</label>
                            <input
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                id="login-password"
                                type="password"
                                placeholder="••••••••"
                            />
                        </div>

                        <button type="submit" className="submit-btn">
                            Login
                        </button>
                    </form>
                )}

                {/* Register Form */}
                {activeTab === "register" && (
                    <form className="auth-form" onSubmit={handleRegisterSubmit}>
                        <div className="input-group">
                            <label htmlFor="reg-email">Email</label>
                            <input
                                value={registerEmail}
                                onChange={(e) => setRegisterEmail(e.target.value)}
                                id="reg-email"
                                type="text"
                                placeholder="Enter your email"
                            />
                        </div>
                        <div className="input-group">
                            <label htmlFor="reg-username">Username</label>
                            <input
                                value={registerUsername}
                                onChange={(e) => setRegisterUsername(e.target.value)}
                                id="reg-username"
                                type="text"
                                placeholder="Choose a username"
                            />
                        </div>

                        <div className="input-group">
                            <label htmlFor="reg-password">Password</label>
                            <input
                                value={registerPassword}
                                onChange={(e) => setRegisterPassword(e.target.value)}
                                id="reg-password"
                                type="password"
                                placeholder="Create a password"
                            />
                        </div>
                        <div className="input-group">
                            <label htmlFor="reg-password">Confirm Password</label>
                            <input
                                value={registerConfirmPassword}
                                onChange={(e) => setRegisterConfirmPassword(e.target.value)}
                                id="reg-password"
                                type="password"
                                placeholder="Confirm Password"
                            />
                        </div>
                        {errorMessage && (
                            <p className="backendMessage">
                                <span aria-hidden="true">⚠️</span>
                                {errorMessage}
                            </p>
                        )}

                        <button type="submit" className="submit-btn">
                            Register
                        </button>
                    </form>
                )}
            </div>
        </div>
    );
};

export default AuthModal;