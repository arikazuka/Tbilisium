"use client";

import Image from "next/image";
import Link from "next/link";
import Header from "../components/header/Header";
import "./style.css";
import { useEffect, useState } from "react";
import AuthModal from "../components/auth-modal/AuthModal";
import { apiClient } from "@/apiClient/apilClient";
import { apiEndpoints, BASE_URL, statusCodeRegex } from "@/utils/constants";
import { message } from 'antd';
import CatalogToolbar from "@/components/catalog-toolbar/CatalogToolbar";
import PreferencesPoll from "@/components/preferences/PreferencesPoll";

// If the customer closes the quiz, ask again after this long
const QUIZ_REPEAT_MS = 10 * 60 * 1000;

export default function Home() {
  const addToCartSuccess = () => {
    message.success('Added to cart!');
  };

  const addToCartError = () => {
    message.error('Error adding to cart!');
  };
  const addToWishListSuccess = () => {
    message.success('Added to wishlist!');
  };

  const addToWishListError = () => {
    message.error('Error adding to wishlist!');
  };

  const [selectedProductId, setSelectedProductId] = useState("");
  const [username, setUsername] = useState("");
  const [signedIn, setSignedIn] = useState(false);
  const [productsList, setProductsList] = useState<any>([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [activeTab, setActiveTab] = useState("login");
  // What the toolbar asked for: the selected tab and the API parameters
  const [catalogQuery, setCatalogQuery] = useState<any>(null);
  // Quiz answers. undefined = still loading, null = never answered
  const [preference, setPreference] = useState<any>(undefined);
  const [showQuiz, setShowQuiz] = useState(false);

  const addToCart = (productId: number, quantity: number = 1) => {
    apiClient.post(apiEndpoints.addToCart, { productId: productId, quantity: quantity }).then(() => {
      addToCartSuccess();
    }).catch((err) => {
      message.error(err.response.data.message);
      setTimeout(() => {
        addToCartError();
      }, 2000);
    })
  }

  const addToWishList = (id: number) => {
    apiClient.post(apiEndpoints.addToWishlist(id)).then(() => {
      addToWishListSuccess();
    }).catch((err) => {
      message.error(err.response.data.message);
      setTimeout(() => {
        addToWishListError();
      }, 2000);
    })
  }

  const visibleProducts = productsList.items || [];
  const isRecommendedTab = catalogQuery?.tab === "recommended";

  // Load the products whenever the tab, search, sort or filters change
  useEffect(() => {
    if (!catalogQuery) return;
    const request = isRecommendedTab
      ? apiClient.get(apiEndpoints.getRecommended)
      : apiClient.get(apiEndpoints.getProducts, { params: catalogQuery.params });
    request.then(res => setProductsList(res.data)).catch(err => console.log(err));
  }, [catalogQuery]);

  // Has the customer answered the style quiz?
  useEffect(() => {
    if (!signedIn) return;
    apiClient.get(apiEndpoints.preferences).then(res => setPreference(res.data || null));
  }, [signedIn]);

  // Show the quiz on the first visit, and again after a while if it was closed without answering
  useEffect(() => {
    if (preference !== null) return;
    const askIfDue = () => {
      const closedAt = Number(localStorage.getItem("quizClosedAt") || 0);
      if (Date.now() - closedAt > QUIZ_REPEAT_MS) setShowQuiz(true);
    };
    const first = setTimeout(askIfDue, 2000);
    const repeat = setInterval(askIfDue, 60 * 1000);
    return () => { clearTimeout(first); clearInterval(repeat); };
  }, [preference]);

  // Join The Guild (newsletter)
  const [newsletterEmail, setNewsletterEmail] = useState("");

  const handleSubscribe = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    apiClient.post(apiEndpoints.newsletter, { email: newsletterEmail })
      .then(() => {
        message.success("Welcome to the Guild! We will be in touch.");
        setNewsletterEmail("");
      })
      .catch(() => message.error("Please enter a valid email address"));
  };

  const closeQuiz = () => {
    localStorage.setItem("quizClosedAt", String(Date.now()));
    setShowQuiz(false);
  };

  const handleQuizSaved = (saved: any) => {
    setPreference(saved);
    setShowQuiz(false);
    setCatalogQuery({ ...catalogQuery }); // reload so the recommendations use the new answers
  };

  useEffect(() => {
    const token = localStorage.getItem("token")
    if (token) {
      setSignedIn(true)
    }
  }, [])

  return (
    <div className="main-wrapper">
      {/* ─── NEW: Top Announcement Banner ─── */}
      <div className="promo-announcement-bar">
        <span>✨ Complimented Express Shipping on Orders Over $150 | Handcrafted in Tbilisi</span>
      </div>

      <Header
        setIsModalOpen={setIsModalOpen}
        setActiveTab={setActiveTab}
        signedIn={signedIn}
        setSignedIn={setSignedIn}
        username={username}
      />

      {isModalOpen && <AuthModal
        setIsModalOpen={setIsModalOpen}
        setActiveTab={setActiveTab}
        activeTab={activeTab}
        setSignedIn={setSignedIn}
        username={username}
        setUsername={setUsername}
      />}

      {signedIn && showQuiz && <PreferencesPoll onClose={closeQuiz} onSaved={handleQuizSaved} />}

      {/* Product List Grid */}
      {signedIn ? (
        /* ================= LOGGED IN: PRODUCT GRID ================= */
        <div className="ecommerce-main-content">

          {/* ─── NEW: E-Commerce Hero Banner ─── */}
          <section className="hero-promo-banner">
            <div className="hero-promo-content">
              <span className="promo-tag">Exclusive Collection</span>
              <h2>Authentic Georgian Craftsmanship</h2>
              <p>Explore centuries-old artisan traditions curated for contemporary living.</p>
              <button
                type="button"
                className="promo-cta-btn"
                onClick={() => document.getElementById("catalog")?.scrollIntoView({ behavior: "smooth" })}
              >
                Explore Highlights
              </button>
            </div>
          </section>

          {/* ─── NEW: Trust Badges / Value Props Bar ─── */}
          <section className="value-props-bar">
            <div className="value-prop-item"><span className="prop-icon">🚚</span><div><h4>Express Worldwide</h4><p>Fully insured delivery</p></div></div>
            <div className="value-prop-item"><span className="prop-icon">✨</span><div><h4>100% Authentic</h4><p>Handcrafted by Georgian masters</p></div></div>
            <div className="value-prop-item"><span className="prop-icon">🔒</span><div><h4>Secure Payments</h4><p>Encrypted checkout</p></div></div>
            <div className="value-prop-item"><span className="prop-icon">🎁</span><div><h4>Signature Packaging</h4><p>Ready for luxury gifting</p></div></div>
          </section>

          {/* ─── NEW: Category Pills & Header Controls ─── */}
          {/* Scroll target for the hero button (offset for the sticky header) */}
          <div id="catalog" style={{ scrollMarginTop: 90 }} />
          <CatalogToolbar count={visibleProducts.length} onChange={setCatalogQuery} />

          {isRecommendedTab && (
            <div className="rec-banner">
              {productsList.personalized ? (
                <>
                  <span>✦ Picked for your taste.</span>
                  <Link href="/profile-page">Edit your preferences</Link>
                </>
              ) : (
                <>
                  <span>Recommendations may be less precise until you tell us what you like.</span>
                  <button type="button" onClick={() => setShowQuiz(true)}>Take the 30-second quiz</button>
                </>
              )}
            </div>
          )}

          {/* ─── YOUR ORIGINAL PRODUCT GRID MAP (with subtle card tags added) ─── */}
          <div className="productsGrid">
            {visibleProducts.length === 0 && (
              <p className="catalog-empty">No pieces match your choices. Try removing a filter.</p>
            )}
            {visibleProducts.map((product: any) => (
              <div key={product.id} className="productCard">

                {/* NEW: Stock Badge Overlay */}
                <span className="product-badge">{product.stock && product.stock !== null ? product.stock : "0"} In Stock</span>

                <Link
                  href={`/item-page/${product.id}`}
                  style={{ textDecoration: 'none', color: 'inherit' }}
                  onClick={() => setSelectedProductId(product.id)}
                >
                  <div className="product-image-container">
                    <img src={product.thumbnail} alt={product.title} width={1000} height={1000} loading="lazy" decoding="async" />
                  </div>

                  <div className="product-details">
                    {/* NEW: Category Tag */}
                    <span className="product-category-tag">
                      {typeof product.category === 'string' ? product.category : product.category?.name || 'Artisan Collection'}
                    </span>

                    <h3>{product.title}</h3>

                    {/* NEW: Star Rating display */}
                    <div className="product-rating-row">
                      <span className="stars">{"★".repeat(Math.round(product.rating || 0)) + "☆".repeat(5 - Math.round(product.rating || 0))}</span>
                      <span className="rating-score">{(product.rating || 0).toFixed(1)}</span>
                    </div>
                  </div>
                </Link>

                <p className="price">
                  ${product.discountedPrice}
                  {product.discountPercentage > 0 && (
                    <s>${product.price}</s>
                  )}
                </p>

                {/* ─── YOUR ORIGINAL BUTTON GROUP (100% UNTOUCHED) ─── */}
                <div className="buttonGroup">
                  <button type="button" className="addToCartBtn" onClick={() => addToCart(product.id)}>
                    Add to Cart
                  </button>
                  <button type="button" className="wishlistBtn" onClick={() => addToWishList(product.id)}>
                    Add to wishlist
                  </button>
                  <Link
                    href={`/item-page/${product.id}`}
                    className="watchItemBtn"
                    style={{ textDecoration: 'none', display: 'inline-flex', alignItems: 'center', justifyContent: 'center' }}
                    onClick={() => setSelectedProductId(product.id)}
                  >
                    Watch Item
                  </Link>
                </div>

              </div>
            ))}
          </div>

          {/* ─── NEW: Newsletter Block ─── */}
          <section className="newsletter-section">
            <div className="newsletter-card">
              <span className="newsletter-badge">Join The Guild</span>
              <h3>Receive Private Collection Drops</h3>
              <p>Be the first to access limited artisan releases and private events.</p>
              <form className="newsletter-form" onSubmit={handleSubscribe}>
                <input
                  type="email"
                  required
                  placeholder="Enter your email address..."
                  value={newsletterEmail}
                  onChange={(e) => setNewsletterEmail(e.target.value)}
                />
                <button type="submit">Subscribe</button>
              </form>
            </div>
          </section>

        </div>
      ) : (
        /* ================= LOGGED OUT: TBILISI STORY HERO ================= */
        <div className="tbilisi-story-container">
          <div className="story-hero-content">
            <span className="story-badge">Discover Tbilisium</span>
            <h1>Where Ancient Crafts Meet Modern Luxury</h1>
            <p className="story-description">
              Inspired by the cobblestone streets, vibrant balcony architectures, and centuries-old artisan traditions of Tbilisi, Georgia. We curate unique pieces that celebrate authentic heritage and timeless design.
            </p>

            {/* NEW: Quick Stats Accent Row */}
            <div className="hero-stats-row">
              <div className="stat-item"><h3>100%</h3><p>Authentic Crafts</p></div>
              <div className="stat-divider"></div>
              <div className="stat-item"><h3>250+</h3><p>Master Artisans</p></div>
              <div className="stat-divider"></div>
              <div className="stat-item"><h3>15k+</h3><p>Happy Collectors</p></div>
            </div>

            {/* Feature Highlights */}
            <div className="story-features">
              <div className="story-feature-card">
                <div className="feature-icon">✨</div>
                <h3>Handcrafted Elegance</h3>
                <p>Every piece is selected for its distinct artistic character and Georgian roots.</p>
              </div>

              <div className="story-feature-card">
                <div className="feature-icon">🏛️</div>
                <h3>Tbilisi Heritage</h3>
                <p>Connecting historic craftsmanship with a modern aesthetic experience.</p>
              </div>

              <div className="story-feature-card">
                <div className="feature-icon">🔒</div>
                <h3>Exclusive Access</h3>
                <p>Sign in to unlock full catalog pricing, personalized wishlists, and express checkout.</p>
              </div>
            </div>

            {/* Call To Action */}
            <div className="story-actions">
              <button
                type="button"
                className="story-primary-btn"
                onClick={() => {
                  setActiveTab("login");
                  setIsModalOpen(true);
                }}
              >
                Sign In to Shop Collection
              </button>

              <button
                type="button"
                className="story-secondary-btn"
                onClick={() => {
                  setActiveTab("register");
                  setIsModalOpen(true);
                }}
              >
                Create an Account
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}