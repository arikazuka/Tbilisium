import Link from "next/link";
import "./styleCartPage.css";

const CartPage = () => {
    return (
        <div style={{ padding: "40px", textAlign: "center", fontFamily: "Georgia, serif" }}>
            <h1>Shopping Cart</h1>
            <p style={{ marginTop: "16px", color: "#666" }}>Your cart is currently empty.</p>
            <div style={{ marginTop: "24px" }}>
                <Link href="/" style={{ padding: "10px 20px", backgroundColor: "#3b0a12", color: "#c5a059", textDecoration: "none", borderRadius: "6px", fontWeight: "bold" }}>
                    Back to Shop
                </Link>
            </div>
        </div>
    );
};

export default CartPage;
