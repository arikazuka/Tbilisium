'use client';

import React, { useState, useEffect } from 'react';
import './StyleItemPage.css';
import { apiClient } from "@/apiClient/apilClient";
import { apiEndpoints, BASE_URL, statusCodeRegex } from "@/utils/constants";

export default function ItemPage() {





    return (
        <div className="simple-item-container">
            {/* 1. Product Image */}
            <div className="item-image-box">
                <img
                    src="https://placehold.co/600x600/3b0a12/c5a059?text=Product+Image"
                    alt="Product Visual"
                />
            </div>

            {/* 2. Details & Controls */}
            <div className="item-details">

                {/* Pricing & Discount */}
                <div className="price-block">
                    <span className="discounted-price">$95.00</span>
                    <span className="original-price">$120.00</span>
                    <span className="discount-badge">-20% OFF</span>
                </div>

                {/* Quantity Stepper */}
                <div className="quantity-block">
                    <label className="qty-label">Quantity</label>
                    <div className="quantity-stepper">
                        <button type="button" className="qty-btn">-</button>
                        <span className="qty-value">1</span>
                        <button type="button" className="qty-btn">+</button>
                    </div>
                </div>

            </div>
        </div>
    );
}


