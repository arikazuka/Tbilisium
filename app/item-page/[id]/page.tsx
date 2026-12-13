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
    const { t, tc, lang, fp, tx } = useLanguage();
    const [product, setProduct] = useState<any>(null);
    const [quantity, setQuantity] = useState<number>(1);

    // Header & Authentication States
    const [username, setUsername] = useState("");
    const [signedIn, setSignedIn] = useState(false);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [activeTab, setActiveTab] = useState("login");

    const params = useParams();
    const productId = params.id;

    const addToCart = (productId: number | string, quantity: number = 1) => {
        apiClient.post(apiEndpoints.addToCart, { productId: productId, quantity: quantity }).then(() => {
            message.success(t("toast.cartAdded"));
        }).catch((err) => {
            message.error(err.response.data.message);
            setTimeout(() => {
                message.error(t("toast.cartError"));
            }, 2000);
        })
    }

    const addToWishList = (id: number | string) => {
        apiClient.post(apiEndpoints.addToWishlist(id)).then(() => {
            message.success(t("toast.wishlistAdded"));
        }).catch((err) => {
            message.error(err.response.data.message);
            setTimeout(() => {
                message.error(t("toast.wishlistError"));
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

    const header = (
        <>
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
        </>
    );

    // Render header early if product is loading so page layout remains consistent
    if (!product) {
        return (
            <div>
                {header}
                <div style={{ padding: '40px', color: '#c5a059', textAlign: 'center' }}>
                    {t("item.loading")}
                </div>
            </div>
        );
    }

    const categoryText = tc(product.category) || t("item.shop");
    const title = tx(product.title, product.titleKa);
    const story = tx(product.story, product.storyKa);
    const specs: any[] = product.specs || [];
    const reviews: any[] = product.reviews || [];

    // The stored shipping and return texts are English, so we only read them to choose a translated message
    const madeToOrder = product.shippingInformation?.toLowerCase().includes("made to order");
    const finalSale = product.returnPolicy?.toLowerCase().includes("final sale");

    const stockNote = product.stock === 0
        ? t("item.soldOut")
        : product.stock === 1
            ? t("item.oneLeft")
            : product.stock <= 3
                ? t("item.limited", { count: product.stock })
                : null;

    const badges = [
        { icon: "🏛️", title: t("item.badges.handmadeTitle"), text: t("item.badges.handmadeText") },
        { icon: "✦", title: t("item.badges.authenticTitle"), text: t("item.badges.authenticText") },
        { icon: "🧵", title: t("item.badges.repairTitle"), text: t("item.badges.repairText") },
        { icon: "🚚", title: t("item.badges.deliveryTitle"), text: t("item.badges.deliveryText", { amount: fp(150) }) },
        finalSale
            ? { icon: "📏", title: t("item.badges.finalSaleTitle"), text: t("item.badges.finalSaleText") }
            : { icon: "↩", title: t("item.badges.returnsTitle"), text: t("item.badges.returnsText") },
    ];

    return (
        <div>
            {header}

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
                        alt={title || "Product Visual"}
                        width={1000}
                        height={1000}
                        fetchPriority="high"
                    />
                </div>

                {/* 2. Details & Controls */}
                <div className="item-details">
                    <span className="item-atelier">{t("item.byAtelier", { brand: product.brand })}</span>
                    <h1 style={{ fontSize: '24px', margin: '8px 0', color: '#ffffff' }}>{title}</h1>

                    <div className="item-rating">
                        <span className="item-stars">
                            {"★".repeat(Math.round(product.rating || 0)) + "☆".repeat(5 - Math.round(product.rating || 0))}
                        </span>
                        <span>{(product.rating || 0).toFixed(1)}</span>
                        <span className="item-rating-count">({t("item.reviewCount", { count: product.reviewCount || 0 })})</span>
                    </div>

                    <p style={{ color: '#a38c7e', marginBottom: '16px' }}>{tx(product.description, product.descriptionKa)}</p>

                    {/* Pricing & Discount */}
                    <div className="price-block">
                        <span className="discounted-price">
                            {fp(product.discountedPrice || product.price)}
                        </span>

                        {product.discountedPrice && product.discountedPrice < product.price && (
                            <span className="original-price">{fp(product.price)}</span>
                        )}
                    </div>

                    {stockNote && <p className={`item-stock-note ${product.stock === 0 ? "sold-out" : ""}`}>{stockNote}</p>}
                    <p className="item-ships">{madeToOrder ? t("item.shipsMadeToOrder") : t("item.shipsInStock")}</p>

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
                        <button type="button" className="add-to-cart-btn" onClick={() => addToCart(product.id, quantity)}>
                            {t("common.addToCart")}
                        </button>
                        <button type="button" className="wishlist-btn" title={t("item.wishlistTitle")} onClick={() => addToWishList(product.id)}>
                            ♥
                        </button>
                    </div>

                </div>
            </div>

            <div className="item-sections">
                {/* The story of the piece */}
                {story && (
                    <section className="item-section">
                        <h2>{t("item.story")}</h2>
                        <p className="item-story">{story}</p>
                    </section>
                )}

                {/* Materials and facts */}
                {specs.length > 0 && (
                    <section className="item-section">
                        <h2>{t("item.details")}</h2>
                        <dl className="spec-list">
                            {specs.map((spec, index) => (
                                <div key={index} className="spec-row">
                                    <dt>{tx(spec.label, spec.labelKa)}</dt>
                                    <dd>{tx(spec.value, spec.valueKa)}</dd>
                                </div>
                            ))}
                        </dl>
                    </section>
                )}

                {/* Trust badges */}
                <section className="item-badges">
                    {badges.map((badge) => (
                        <div key={badge.title} className="item-badge">
                            <span className="item-badge-icon">{badge.icon}</span>
                            <div>
                                <strong>{badge.title}</strong>
                                <p>{badge.text}</p>
                            </div>
                        </div>
                    ))}
                </section>

                {/* Reviews */}
                <section className="item-section">
                    <h2>{t("item.reviews")}</h2>
                    {reviews.length === 0 ? (
                        <p className="item-story">{t("item.noReviews")}</p>
                    ) : (
                        <div className="review-list">
                            {reviews.map((review) => (
                                <div key={review.id} className="review-card">
                                    <div className="review-top">
                                        <span className="item-stars">{"★".repeat(review.rating) + "☆".repeat(5 - review.rating)}</span>
                                        <strong>{review.reviewerName}</strong>
                                        <span className="review-date">
                                            {new Date(review.createdAt).toLocaleDateString(lang === "ka" ? "ka-GE" : "en-US")}
                                        </span>
                                    </div>
                                    <p>{review.comment}</p>
                                </div>
                            ))}
                        </div>
                    )}
                </section>
            </div>
        </div>
    );
}
