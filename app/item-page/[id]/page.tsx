'use client';

import React, { useState, useEffect } from 'react';
import './StyleItemPage.css';
import { apiClient } from "@/apiClient/apilClient";
import { apiEndpoints } from "@/utils/constants";
import { useParams } from 'next/navigation';
import Header from "../../../components/header/Header";
import AuthModal from "../../../components/auth-modal/AuthModal";
import { message } from 'antd';
import { useLanguage } from "@/components/i18n/LanguageProvider";


export default function ItemPage() {
    const { t, tc, lang } = useLanguage();
    const [product, setProduct] = useState<any>(null);
    const [quantity, setQuantity] = useState<number>(1);

    // Header & Authentication States
    const [username, setUsername] = useState("");
    const [signedIn, setSignedIn] = useState(false);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [activeTab, setActiveTab] = useState("login");

    const params = useParams();
    const productId = params.id;

    const success = () => {
        message.success(t("toast.cartAdded"));
    };

    const error = () => {
        message.error(t("toast.cartError"));
    };


    const successWishlist = () => {
        message.success(t("toast.wishlistAdded"));
    };

    const errorWishlist = () => {
        message.error(t("toast.wishlistError"));
    };




    const addToCart = (productId: number | string, quantity: number = 1) => {
        apiClient.post(apiEndpoints.addToCart, { productId: productId, quantity: quantity }).then(() => {
            success();
        }).catch((err) => {
            message.error(err.response.data.message);
            setTimeout(() => {
                error();
            }, 2000);
        })

    }

    const addToWishList = (id: number | string) => {
        apiClient.post(apiEndpoints.addToWishlist(id)).then(() => {
            successWishlist();
        }).catch((err) => {
            message.error(err.response.data.message);
            setTimeout(() => {
                errorWishlist();
            }, 2000);
        })
    }
    // Check token on mount
    useEffect(() => {
        const token = localStorage.getItem("token");
        if (token) {
            setSignedIn(true);
        }
    }, []);

    // Fetch Product Data
    useEffect(() => {
        if (!productId) return;
        const idToFetch = Array.isArray(productId) ? productId[0] : productId;

        apiClient.get(apiEndpoints.getProduct(idToFetch))
            .then(data => {
                setProduct(data.data || data);
            })
            .catch(err => console.log("Error loading product:", err));
    }, [productId]);

    // Quantity Handlers
    const handleDecrease = () => {
        if (quantity > 1) {
            setQuantity(quantity - 1);
        }
    };

    const handleIncrease = () => {
        if (product?.stock && quantity >= product.stock) return;
        setQuantity(quantity + 1);
    };

    // Render header early if product is loading so page layout remains consistent
    if (!product) {
        return (
            <div>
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
                <div style={{ padding: '40px', color: '#c5a059', textAlign: 'center' }}>
                    {t("item.loading")}
                </div>
            </div>
        );
    }

    // Safely extract category string whether it's an object or a string
    const categoryText = tc(product.category) || t("item.shop");

    return (
        <div>
            {/* Header Navigation */}
            <Header
                setIsModalOpen={setIsModalOpen}
                setActiveTab={setActiveTab}
                signedIn={signedIn}
                setSignedIn={setSignedIn}
                username={username}
            />

            {/* Login / Auth Modal */}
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

            {/* Main Product Card */}
            <div className="simple-item-container">
                {/* Category Breadcrumb */}
                <div className="breadcrumb">
                    <span>{lang === "en" ? categoryText.toUpperCase() : categoryText}</span>
                </div>

                {/* 1. Product Image */}
                <div className="item-image-box">
                    <img
                        src={product.thumbnail || product.images?.[0]}
                        alt={product.title || "Product Visual"}
                        width={1000}
                        height={1000}
                        fetchPriority="high"
                    />
                </div>

                {/* 2. Details & Controls */}
                <div className="item-details">
                    <h1 style={{ fontSize: '24px', margin: '8px 0', color: '#ffffff' }}>{product.title}</h1>
                    <p style={{ color: '#a38c7e', marginBottom: '16px' }}>{product.description}</p>

                    {/* Pricing & Discount */}
                    <div className="price-block">
                        <span className="discounted-price">
                            ${product.discountedPrice || product.price}
                        </span>

                        {product.discountedPrice && product.discountedPrice < product.price && (
                            <span className="original-price">${product.price}</span>
                        )}
                    </div>

                    {/* Quantity Stepper */}
                    <div className="quantity-block">
                        <label className="qty-label">{t("item.quantity")}</label>
                        <div className="quantity-stepper">
                            <button type="button" className="qty-btn" onClick={handleDecrease}>-</button>
                            <span className="qty-value">{quantity}</span>
                            <button type="button" className="qty-btn" onClick={handleIncrease}>+</button>
                        </div>
                    </div>
                    {/* 3. Static Action Buttons */}
                    <div className="action-buttons-row">
                        <button type="button" className="add-to-cart-btn" onClick={() => addToCart(product.id)}>
                            {t("common.addToCart")}
                        </button>
                        <button type="button" className="wishlist-btn" title={t("item.wishlistTitle")} onClick={() => addToWishList(product.id)}>
                            ♥
                        </button>
                    </div>

                </div>
            </div>
        </div>
    );
}