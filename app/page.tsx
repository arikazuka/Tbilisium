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
import { useLanguage } from "@/components/i18n/LanguageProvider";

// If the customer closes the quiz, ask again after this long
const QUIZ_REPEAT_MS = 10 * 60 * 1000;

export default function Home() {
  const { t, tc, fp, tx } = useLanguage();
  const addToCartSuccess = () => {
    message.success(t("toast.cartAdded"));
  };

  const addToCartError = () => {
    message.error(t("toast.cartError"));
  };
  const addToWishListSuccess = () => {
    message.success(t("toast.wishlistAdded"));
  };

  const addToWishListError = () => {
    message.error(t("toast.wishlistError"));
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
        message.success(t("home.newsletter.success"));
        setNewsletterEmail("");
      })
      .catch(() => message.error(t("home.newsletter.error")));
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
        <span>{t("home.promoBar", { amount: fp(150) })}</span>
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
              <span className="promo-tag">{t("home.heroTag")}</span>
              <h2>{t("home.heroTitle")}</h2>
              <p>{t("home.heroText")}</p>
              <button
                type="button"
                className="promo-cta-btn"
                onClick={() => document.getElementById("catalog")?.scrollIntoView({ behavior: "smooth" })}
              >
                {t("home.heroButton")}
              </button>
            </div>
          </section>

          {/* ─── NEW: Trust Badges / Value Props Bar ─── */}
          <section className="value-props-bar">
            <div className="value-prop-item"><span className="prop-icon">🚚</span><div><h4>{t("home.valueProps.shippingTitle")}</h4><p>{t("home.valueProps.shippingText")}</p></div></div>
            <div className="value-prop-item"><span className="prop-icon">✨</span><div><h4>{t("home.valueProps.authenticTitle")}</h4><p>{t("home.valueProps.authenticText")}</p></div></div>
            <div className="value-prop-item"><span className="prop-icon">🔒</span><div><h4>{t("home.valueProps.secureTitle")}</h4><p>{t("home.valueProps.secureText")}</p></div></div>
            <div className="value-prop-item"><span className="prop-icon">🎁</span><div><h4>{t("home.valueProps.packagingTitle")}</h4><p>{t("home.valueProps.packagingText")}</p></div></div>
          </section>

          {/* ─── NEW: Category Pills & Header Controls ─── */}
          {/* Scroll target for the hero button (offset for the sticky header) */}
          <div id="catalog" style={{ scrollMarginTop: 90 }} />
          <CatalogToolbar count={visibleProducts.length} onChange={setCatalogQuery} />

          {isRecommendedTab && (
            <div className="rec-banner">
              {productsList.personalized ? (
                <>
                  <span>{t("home.recommended.personalized")}</span>
                  <Link href="/profile-page">{t("home.recommended.edit")}</Link>
                </>
              ) : (
                <>
                  <span>{t("home.recommended.notPersonalized")}</span>
                  <button type="button" onClick={() => setShowQuiz(true)}>{t("home.recommended.takeQuiz")}</button>
                </>
              )}
            </div>
          )}

          {/* ─── YOUR ORIGINAL PRODUCT GRID MAP (with subtle card tags added) ─── */}
          <div className="productsGrid">
            {visibleProducts.length === 0 && (
              <p className="catalog-empty">{t("home.empty")}</p>
            )}
            {visibleProducts.map((product: any) => (
              <div key={product.id} className="productCard">

                {/* NEW: Stock Badge Overlay */}
                <span className="product-badge">{t("home.inStock", { count: product.stock || 0 })}</span>

                <Link
                  href={`/item-page/${product.id}`}
                  style={{ textDecoration: 'none', color: 'inherit' }}
                  onClick={() => setSelectedProductId(product.id)}
                >
                  <div className="product-image-container">
                    <img src={product.thumbnail} alt={tx(product.title, product.titleKa)} width={1000} height={1000} loading="lazy" decoding="async" />
                  </div>

                  <div className="product-details">
                    {/* NEW: Category Tag */}
                    <span className="product-category-tag">
                      {tc(product.category)}
                    </span>

                    <h3>{tx(product.title, product.titleKa)}</h3>

                    {/* NEW: Star Rating display */}
                    <div className="product-rating-row">
                      <span className="stars">{"★".repeat(Math.round(product.rating || 0)) + "☆".repeat(5 - Math.round(product.rating || 0))}</span>
                      <span className="rating-score">{(product.rating || 0).toFixed(1)}</span>
                    </div>
                  </div>
                </Link>

                <p className="price">
                  {fp(product.discountedPrice)}
                  {product.discountPercentage > 0 && (
                    <s>{fp(product.price)}</s>
                  )}
                </p>

                {/* ─── YOUR ORIGINAL BUTTON GROUP (100% UNTOUCHED) ─── */}
                <div className="buttonGroup">
                  <button type="button" className="addToCartBtn" onClick={() => addToCart(product.id)}>
                    {t("common.addToCartShort")}
                  </button>
                  <button type="button" className="wishlistBtn" onClick={() => addToWishList(product.id)}>
                    {t("common.addToWishlistShort")}
                  </button>
                  <Link
                    href={`/item-page/${product.id}`}
                    className="watchItemBtn"
                    style={{ textDecoration: 'none', display: 'inline-flex', alignItems: 'center', justifyContent: 'center' }}
                    onClick={() => setSelectedProductId(product.id)}
                  >
                    {t("common.watchItem")}
                  </Link>
                </div>

              </div>
            ))}
          </div>

          {/* ─── NEW: Newsletter Block ─── */}
          <section className="newsletter-section">
            <div className="newsletter-card">
              <span className="newsletter-badge">{t("home.newsletter.badge")}</span>
              <h3>{t("home.newsletter.title")}</h3>
              <p>{t("home.newsletter.text")}</p>
              <form className="newsletter-form" onSubmit={handleSubscribe}>
                <input
                  type="email"
                  required
                  placeholder={t("home.newsletter.placeholder")}
                  value={newsletterEmail}
                  onChange={(e) => setNewsletterEmail(e.target.value)}
                />
                <button type="submit">{t("home.newsletter.button")}</button>
              </form>
            </div>
          </section>

        </div>
      ) : (
        /* ================= LOGGED OUT: TBILISI STORY HERO ================= */
        <div className="tbilisi-story-container">
          <div className="story-hero-content">
            <span className="story-badge">{t("home.story.badge")}</span>
            <h1>{t("home.story.title")}</h1>
            <p className="story-description">
              {t("home.story.description")}
            </p>

            {/* NEW: Quick Stats Accent Row */}
            <div className="hero-stats-row">
              <div className="stat-item"><h3>100%</h3><p>{t("home.story.statCrafts")}</p></div>
              <div className="stat-divider"></div>
              <div className="stat-item"><h3>250+</h3><p>{t("home.story.statArtisans")}</p></div>
              <div className="stat-divider"></div>
              <div className="stat-item"><h3>15k+</h3><p>{t("home.story.statCollectors")}</p></div>
            </div>

            {/* Feature Highlights */}
            <div className="story-features">
              <div className="story-feature-card">
                <div className="feature-icon">✨</div>
                <h3>{t("home.story.feature1Title")}</h3>
                <p>{t("home.story.feature1Text")}</p>
              </div>

              <div className="story-feature-card">
                <div className="feature-icon">🏛️</div>
                <h3>{t("home.story.feature2Title")}</h3>
                <p>{t("home.story.feature2Text")}</p>
              </div>

              <div className="story-feature-card">
                <div className="feature-icon">🔒</div>
                <h3>{t("home.story.feature3Title")}</h3>
                <p>{t("home.story.feature3Text")}</p>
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
                {t("home.story.signInCta")}
              </button>

              <button
                type="button"
                className="story-secondary-btn"
                onClick={() => {
                  setActiveTab("register");
                  setIsModalOpen(true);
                }}
              >
                {t("home.story.createAccountCta")}
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}