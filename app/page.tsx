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

export default function Home() {
  const success = () => {
    message.success('Added to cart!');
  };

  const error = () => {
    message.error('Error adding to cart!');
  };

  const [selectedProductId, setSelectedProductId] = useState("");

  const [username, setUsername] = useState("");

  const [signedIn, setSignedIn] = useState(false);
  const [productsList, setProductsList] = useState<any>([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [activeTab, setActiveTab] = useState("login");



  const addToCart = (productId: number, quantity: number = 1) => {
    apiClient.post(apiEndpoints.addToCart, { productId: productId, quantity: quantity }).then(() => {
      success();
    }).catch(() => {
      error();
    })

  }

  const addToWishList = (id: number) => {
    apiClient.post(apiEndpoints.addToWishlist(id)).then(() => {
      success();
      console.log("added to wishlist")
    }).catch(() => {
      error();
    })
  }



  useEffect(() => {
    const productResponse = apiClient.get(apiEndpoints.getProducts);
    productResponse.then(data => setProductsList(data.data)).catch(err => console.log(err))
  }, [])

  console.log(productsList)

  useEffect(() => {
    const token = localStorage.getItem("token")
    if (token) {
      setSignedIn(true)
    }
  }, [])


  return (
    <div>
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

      {/* Product List Grid */}
      {signedIn ? (
        /* ================= LOGGED IN: PRODUCT GRID ================= */
        <div className="productsGrid">
          {(productsList.items || productsList)?.map((product: any) => (
            <div key={product.id} className="productCard">
              <Link
                href={`/item-page/${product.id}`}
                style={{ textDecoration: 'none', color: 'inherit' }}
                onClick={() => setSelectedProductId(product.id)}
              >
                <img src={product.thumbnail} alt={product.title} />
                <h3>{product.title}</h3>
              </Link>
              <p className="price">${product.price}</p>

              {/* Buttons Group */}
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
      ) : (
        /* ================= LOGGED OUT: TBILISI STORY HERO ================= */
        <div className="tbilisi-story-container">
          <div className="story-hero-content">
            <span className="story-badge">Discover Tbilisium</span>
            <h1>Where Ancient Crafts Meet Modern Luxury</h1>
            <p className="story-description">
              Inspired by the cobblestone streets, vibrant balcony architectures, and centuries-old artisan traditions of Tbilisi, Georgia. We curate unique pieces that celebrate authentic heritage and timeless design.
            </p>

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
