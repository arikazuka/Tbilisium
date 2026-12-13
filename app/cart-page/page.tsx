'use client';

import React, { useState, useEffect } from 'react';
import '../cart-page/styleCartPage.css';
import { apiClient } from "@/apiClient/apilClient";
import { apiEndpoints } from "@/utils/constants";
import Header from "@/components/header/Header";
import AuthModal from "@/components/auth-modal/AuthModal";
import { message } from 'antd';
import { useLanguage } from "@/components/i18n/LanguageProvider";

export default function CartPage() {
    const { t } = useLanguage();
    const [cart, setCart] = useState<any>(null);
    const [loading, setLoading] = useState(true);
    const [couponInput, setCouponInput] = useState("");
    const [applyingCoupon, setApplyingCoupon] = useState(false);

    // Header & Authentication States
    const [username, setUsername] = useState("");
    const [signedIn, setSignedIn] = useState(false);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [activeTab, setActiveTab] = useState("login");

    // Check token on mount
    useEffect(() => {
        const token = localStorage.getItem("token");
        if (token) {
            setSignedIn(true);
        }
    }, []);

    // Fetch Cart Data from Backend
    const fetchCart = () => {
        apiClient.get(apiEndpoints.getCart)
            .then((res) => {
                setCart(res.data || res);
                setLoading(false);
            })
            .catch((err) => {
                console.error("Error loading cart:", err);
                setLoading(false);
            });
    };

    useEffect(() => {
        fetchCart();
    }, []);

    // Quantity Handlers
    const handleQuantityChange = (itemId: number | string, newQuantity: number) => {
        if (newQuantity <= 0) {
            handleRemoveItem(itemId);
            return;
        }

        apiClient.patch(apiEndpoints.updateCartItem(itemId), { quantity: newQuantity })
            .then((res) => {
                setCart(res.data || res);
            })
            .catch((err) => {
                console.error("Error updating quantity:", err);
                message.error(err.response?.data?.message || t("cart.quantityFailed"));
            });
    };

    // Remove single item
    const handleRemoveItem = (itemId: number | string) => {
        apiClient.delete(apiEndpoints.removeCartItem(itemId))
            .then((res) => {
                setCart(res.data || res);
                message.success(t("cart.itemRemoved"));
            })
            .catch(() => {
                message.error(t("cart.removeFailed"));
            });
    };

    // Empty entire cart
    const handleClearCart = () => {
        apiClient.delete(apiEndpoints.clearCart)
            .then((res) => {
                setCart(res.data || res);
                message.success(t("cart.cleared"));
            })
            .catch(() => {
                message.error(t("cart.clearFailed"));
            });
    };

    // Apply Coupon
    const handleApplyCoupon = (e: React.FormEvent) => {
        e.preventDefault();
        if (!couponInput.trim()) return;

        setApplyingCoupon(true);
        apiClient.post(apiEndpoints.applyCoupon, { code: couponInput.trim() })
            .then((res) => {
                setCart(res.data || res);
                message.success(t("cart.couponApplied"));
                setCouponInput("");
            })
            .catch((err) => {
                const errorMsg = err.response?.data?.message || t("cart.couponInvalid");
                message.error(errorMsg);
            })
            .finally(() => {
                setApplyingCoupon(false);
            });
    };

    // Remove Applied Coupon
    const handleRemoveCoupon = () => {
        apiClient.delete(apiEndpoints.removeCoupon)
            .then((res) => {
                setCart(res.data || res);
                message.success(t("cart.couponRemoved"));
            })
            .catch(() => {
                message.error(t("cart.couponRemoveFailed"));
            });
    };

    const cartItems = cart?.items || [];
    const subtotal = cart?.subtotal ?? 0;
    const discount = cart?.discount ?? 0;
    const shipping = cart?.shipping ?? 0;
    const tax = cart?.tax ?? 0;
    const total = cart?.total ?? 0;

    return (
        <div>
            {/* Navigation Header */}
            <Header
                setIsModalOpen={setIsModalOpen}
                setActiveTab={setActiveTab}
                signedIn={signedIn}
                setSignedIn={setSignedIn}
                username={username}
            />

            {/* Auth Modal */}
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

            <div className="cart-container">
                <div className="cart-header-row">
                    <h1>{t("cart.title")}</h1>
                    {cartItems.length > 0 && (
                        <button type="button" className="clear-cart-btn" onClick={handleClearCart}>
                            {t("cart.empty")}
                        </button>
                    )}
                </div>

                {loading ? (
                    <div className="cart-state-msg">{t("cart.loading")}</div>
                ) : cartItems.length === 0 ? (
                    <div className="cart-state-msg">{t("cart.emptyMessage")}</div>
                ) : (
                    <div className="cart-layout">
                        {/* Left Side: Items List & Coupon */}
                        <div className="cart-items-section">
                            <div className="cart-items-list">
                                {cartItems.map((item: any, index: number) => {
                                    const product = item.product || item;
                                    const itemId = item.id || product.id || index;
                                    const quantity = item.quantity || 1;

                                    return (
                                        <div key={itemId} className="cart-item-card">
                                            <div className="cart-item-image">
                                                <img
                                                    src={product.thumbnail || product.images?.[0] || product.image || "https://placehold.co/100x100/211216/c5a059?text=Product"}
                                                    alt={product.title || "Product"}
                                                    loading="lazy"
                                                    decoding="async"
                                                />
                                            </div>

                                            <div className="cart-item-info">
                                                <h3>{product.title || "Product Title"}</h3>
                                                <p className="item-unit-price">
                                                    ${product.discountedPrice || product.price || "0.00"}
                                                </p>
                                            </div>

                                            {/* Stepper */}
                                            <div className="cart-quantity-stepper">
                                                <button
                                                    type="button"
                                                    onClick={() => handleQuantityChange(itemId, quantity - 1)}
                                                >
                                                    -
                                                </button>
                                                <span>{quantity}</span>
                                                <button
                                                    type="button"
                                                    onClick={() => handleQuantityChange(itemId, quantity + 1)}
                                                >
                                                    +
                                                </button>
                                            </div>

                                            <div className="cart-item-total">
                                                ${((product.discountedPrice || product.price || 0) * quantity).toFixed(2)}
                                            </div>

                                            <button
                                                type="button"
                                                className="cart-remove-item-btn"
                                                onClick={() => handleRemoveItem(itemId)}
                                                title={t("cart.removeItemTitle")}
                                            >
                                                ✕
                                            </button>
                                        </div>
                                    );
                                })}
                            </div>

                            {/* Coupon Form Section */}
                            <div className="cart-coupon-box">
                                {cart?.coupon ? (
                                    <div className="coupon-applied-badge">
                                        <span>{t("cart.appliedCoupon")} <strong>{cart.coupon.code || cart.coupon}</strong></span>
                                        <button type="button" onClick={handleRemoveCoupon}>{t("cart.remove")}</button>
                                    </div>
                                ) : (
                                    <form onSubmit={handleApplyCoupon} className="coupon-form">
                                        <input
                                            type="text"
                                            placeholder={t("cart.couponPlaceholder")}
                                            value={couponInput}
                                            onChange={(e) => setCouponInput(e.target.value)}
                                        />
                                        <button type="submit" disabled={applyingCoupon}>
                                            {applyingCoupon ? t("cart.applying") : t("cart.apply")}
                                        </button>
                                    </form>
                                )}

                                {cart?.coupon?.invalidReason && (
                                    <p className="coupon-warning-text">{cart.coupon.invalidReason}</p>
                                )}
                            </div>
                        </div>

                        {/* Right Side: Totals Summary Panel */}
                        <div className="cart-summary-panel">
                            <h2>{t("cart.summary")}</h2>
                            <div className="summary-row">
                                <span>{t("cart.subtotal")}</span>
                                <span>${Number(subtotal).toFixed(2)}</span>
                            </div>

                            {discount > 0 && (
                                <div className="summary-row discount-row">
                                    <span>{t("cart.discount")}</span>
                                    <span>-${Number(discount).toFixed(2)}</span>
                                </div>
                            )}

                            <div className="summary-row">
                                <span>{t("cart.shipping")}</span>
                                <span>{shipping === 0 ? t("cart.free") : `$${Number(shipping).toFixed(2)}`}</span>
                            </div>

                            <div className="summary-row">
                                <span>{t("cart.tax")}</span>
                                <span>${Number(tax).toFixed(2)}</span>
                            </div>

                            <div className="summary-divider" />

                            <div className="summary-row total-row">
                                <span>{t("cart.total")}</span>
                                <span>${Number(total).toFixed(2)}</span>
                            </div>

                            <button type="button" className="checkout-btn">
                                {t("cart.checkout")}
                            </button>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
}
