'use client';

import "./wishListStyle.css";
import { useEffect, useState } from "react";
import { apiClient } from "@/apiClient/apilClient";
import { apiEndpoints } from "@/utils/constants";
import Header from "@/components/header/Header";
import AuthModal from "@/components/auth-modal/AuthModal";
import { message } from 'antd';
import { useLanguage } from "@/components/i18n/LanguageProvider";


const WishlistPage = () => {
    const { t, tc, fp, tx } = useLanguage();
    const [signedIn, setSignedIn] = useState(false);
    const [username, setUsername] = useState("");

    const [wishlistData, setWishlistData] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [activeTab, setActiveTab] = useState("login");


    const success = () => {
        message.success(t("toast.cartAdded"));
    };

    const error = () => {
        message.error(t("toast.cartError"));
    };

    // Fetch Wishlist Data directly
    useEffect(() => {
        apiClient.get(apiEndpoints.getWishlist)
            .then(data => {
                const items = data.data?.items || data.data || [];
                setWishlistData(Array.isArray(items) ? items : []);
                setLoading(false);
            })
            .catch(err => {
                console.log("Error loading wishlist:", err);
                setLoading(false);
            });
    }, []);

    const DeleteItems = (id: any) => {
        apiClient.delete(apiEndpoints.removeWishlist(id))
            .then(data => {
                const items = data.data?.items || data.data || [];
                setWishlistData(Array.isArray(items) ? items : []);
                setLoading(false);
            })

    }

    const addToCart = (productId: number, quantity: number = 1) => {
        apiClient.post(apiEndpoints.addToCart, { productId: productId, quantity: quantity }).then(() => {
            success();
        }).catch((err) => {
            message.error(err.response.data.message);
            setTimeout(() => {
                error();
            }, 2000);
        })

    }


    useEffect(() => {
        const token = localStorage.getItem("token");
        if (token) {
            setSignedIn(true);
        }
    }, []);

    return (
        <div>
            {/* Simple Header render without passing 5 auth state setters */}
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


            {/* Main Wishlist Container */}
            <div className="wishlist-container">

                <div className="wishlist-header">
                    <h1>{t("wishlist.title")}</h1>
                    <span className="item-count">{t("wishlist.saved", { count: wishlistData.length })}</span>
                </div>

                {loading ? (
                    <div style={{ textAlign: 'center', color: '#c5a059', padding: '40px 0' }}>
                        {t("wishlist.loading")}
                    </div>
                ) : wishlistData.length === 0 ? (
                    <div style={{ textAlign: 'center', color: '#a38c7e', padding: '40px 0' }}>
                        {t("wishlist.empty")}
                    </div>
                ) : (
                    <div className="wishlist-grid">
                        {wishlistData.map((item, index) => {
                            const product = item.product || item;

                            const categoryText = tc(product.category);

                            return (
                                <div key={item.id || product.id || index} className="wishlist-card">

                                    {/* Static Delete Button */}
                                    <button type="button" className="remove-btn" title={t("wishlist.removeTitle")} onClick={() => { DeleteItems(product.id), console.log("product", product.id, "item", item.id) }}>
                                        ✕
                                    </button>

                                    <div className="wishlist-image-box">
                                        <img
                                            src={product.thumbnail || product.images?.[0] || product.image || "https://placehold.co/400x400/211216/c5a059?text=Product"}
                                            alt={product.title || "Product"}
                                            loading="lazy"
                                            decoding="async"
                                        />
                                    </div>

                                    <div className="wishlist-info">
                                        <span className="wishlist-category">{categoryText}</span>
                                        <h3 className="wishlist-title">{tx(product.title, product.titleKa) || "Untitled Product"}</h3>
                                        <span className="wishlist-price">
                                            {fp(product.discountedPrice || product.price || 0)}
                                        </span>
                                    </div>

                                    <button type="button" className="move-to-cart-btn" onClick={() => { addToCart(product.id), console.log("product", product.id, "item", item.id) }}>
                                        {t("common.addToCart")}
                                    </button>

                                </div>
                            );
                        })}
                    </div>
                )}

            </div>
        </div>
    );
};

export default WishlistPage;