import Link from "next/link";
import "./wishListStyle.css";

const WishlistPage = () => {
    return (
        <div style={{ padding: "40px", textAlign: "center", fontFamily: "Georgia, serif" }}>
            <h1>My Wishlist</h1>
            <p style={{ marginTop: "16px", color: "#666" }}>Your wishlist is currently empty.</p>
            <div style={{ marginTop: "24px" }}>
                <Link href="/" style={{ padding: "10px 20px", backgroundColor: "#3b0a12", color: "#c5a059", textDecoration: "none", borderRadius: "6px", fontWeight: "bold" }}>
                    Back to Shop
                </Link>
            </div>
        </div>
    );
};

export default WishlistPage;
