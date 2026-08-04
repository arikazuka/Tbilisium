import { apiEndpoints, BASE_URL, statusCodeRegex } from "@/utils/constants";
import "./authmodal.css";
import { useState } from "react";
import { apiClient } from "@/apiClient/apilClient";

type AuthModalProps = {
    setIsModalOpen: (value: boolean) => void
    setActiveTab: (value: "login" | "register") => void
    activeTab: "login" | "register"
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


    const [registerEmail, setRegisterEmail] = useState("");
    const [registerUsername, setRegisterUsername] = useState("");
    const [registerPassword, setRegisterPassword] = useState("");
    const [registerConfirmPassword, setRegisterConfirmPassword] = useState("");

    const [errorMessage, setErrorMessage] = useState('');




    const closemodal = () => {
        setIsModalOpen(false);
    }

    const handleLoginSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();


        const loginResponse = apiClient.post(apiEndpoints.login, { email: username, password: password })


        loginResponse.then(data => {
            localStorage.setItem("token", data.data.accessToken);
            setSignedIn(true);
            closemodal();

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
                    <form className="auth-form" onSubmit={(e) => e.preventDefault()}>
                        <div className="input-group">
                            <label htmlFor="login-username">Username or Email</label>
                            <input
                                value={username}
                                onChange={(e) => setUsername(e.target.value)}
                                id="login-username"
                                type="text"
                                placeholder="Enter your username"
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

                        <button type="submit" className="submit-btn" onClick={handleLoginSubmit} >
                            Login
                        </button>
                    </form>
                )}

                {/* Register Form */}
                {activeTab === "register" && (
                    <form className="auth-form" onSubmit={(e) => e.preventDefault()}>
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

                        <button type="submit" className="submit-btn" onClick={handleRegisterSubmit} >
                            Register
                        </button>
                    </form>
                )}
            </div>
        </div>
    );
};

export default AuthModal;