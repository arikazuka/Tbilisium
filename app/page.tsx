"use client";

import Image from "next/image";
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





  const [signedIn, setSignedIn] = useState(false);
  const [productsList, setProductsList] = useState([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [activeTab, setActiveTab] = useState("login");

  const addToCart = (productId: number, quantity: number = 1) => {
    apiClient.post(apiEndpoints.addToCart, { productId: productId, quantity: quantity }).then(() => {
      success();
    }).catch(() => {
      error();
    })

  }


  useEffect(() => {
    const ProductResponse = apiClient.get(apiEndpoints.getProducts);
    ProductResponse.then(data => setProductsList(data.data)).catch(err => console.log(err))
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
        setSignedIn={setSignedIn} />


      {isModalOpen && <AuthModal
        setIsModalOpen={setIsModalOpen}
        setActiveTab={setActiveTab}
        activeTab={activeTab}
        setSignedIn={setSignedIn}

      />}

      {/* Product List Grid */}
      <div className="productsGrid">
        {(productsList.items || productsList)?.map((product) => (
          <div key={product.id} className="productCard">
            <img src={product.thumbnail} alt={product.title} />
            <h3>{product.title}</h3>
            <p className="price">${product.price}</p>

            {/* Buttons Group */}
            <div className="buttonGroup">
              <button type="button" className="addToCartBtn" onClick={() => addToCart(product.id)} >
                Add to Cart
              </button>
              <button type="button" className="buyNowBtn">
                Buy Now
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
