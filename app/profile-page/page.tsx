'use client';

import AuthModal from "@/components/auth-modal/AuthModal";
import Header from "@/components/header/Header";
import { useEffect, useState } from "react";
import "./profileStyle.css";
import { apiClient } from "@/apiClient/apilClient"
import { apiEndpoints } from "@/utils/constants"

export default function ProfilePage() {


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
                                <img src="/default-avatar.png" alt="Avatar" />
                            </div>
                            <div className="avatar-skeleton">
                                <div className="line line-long"></div>
                                <div className="line line-short"></div>
                            </div>
                        </div>
                        <label htmlFor="avatar-file-input" className="change-btn">
                            Change
                        </label>
                        <input id="avatar-file-input" type="file" accept="image/*" hidden />
                    </div>

                    {/* Progress Bar Placeholder (Uncomment/Toggle when implementing upload state) */}
                    {/* 
                    <div className="upload-progress-container">
                        <div className="upload-progress-bar" style={{ width: '60%' }}></div>
                    </div> 
                    */}

                    {/* Error State Badges (Uncomment to view/style state variants) */}
                    {/* <div className="error-alert">400 Bad Request: File too large (Max 2 MB)</div> */}
                    {/* <div className="error-alert">400 Bad Request: File must be an image</div> */}

                    {/* 2. Editable Name & Phone Form */}
                    <form className="profile-form">
                        <div className="form-field">
                            <label htmlFor="name-input">NAME</label>
                            <input
                                id="name-input"
                                type="text"
                                placeholder="John Doe"
                            />
                        </div>

                        <div className="form-field">
                            <label htmlFor="phone-input">PHONE</label>
                            <input
                                id="phone-input"
                                type="tel"
                                placeholder="+995 555 00 00 00"
                            />
                        </div>

                        <button type="submit" className="primary-btn">
                            Save
                        </button>
                    </form>

                    {/* 3. Stats Row */}
                    <div className="stats-row">
                        <div className="stat-box">
                            {/* 👈 Remove .items if wishlist is already an array */}
                            <span className="stat-value">{wishlist?.length || 0}</span>
                            <span className="stat-label">WISHLIST</span>
                        </div>

                        <div className="stat-box">
                            {/* 👈 Remove .items if cart is already an array */}
                            <span className="stat-value">{cart?.length || 0}</span>
                            <span className="stat-label">CART</span>
                        </div>
                    </div>

                    {/* 4. Change Password Form */}
                    <div className="password-section">
                        <h2 className="section-title">CHANGE PASSWORD</h2>

                        {/* <div className="error-alert">400 Bad Request: Wrong current password</div> */}

                        <form className="profile-form">
                            <div className="form-field">
                                <label htmlFor="current-password">CURRENT PASSWORD</label>
                                <input
                                    id="current-password"
                                    type="password"
                                    placeholder="••••••••"
                                />
                            </div>

                            <div className="form-field">
                                <label htmlFor="new-password">NEW PASSWORD</label>
                                <input
                                    id="new-password"
                                    type="password"
                                    placeholder="••••••••"
                                />
                            </div>

                            <button type="submit" className="secondary-btn">
                                Update Password
                            </button>
                        </form>
                    </div>

                </div>
            </main>
        </div>
    );
}


