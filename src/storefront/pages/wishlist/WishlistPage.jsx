import React, { useEffect, useMemo, useState } from "react";
import { Heart } from "lucide-react";
import { Link } from "react-router-dom";
import { useStore } from "@/storefront/context/StoreProvider";

import ProductCard from "@/storefront/components/ProductCard";
import Footer from "@/storefront/components/Footer";

function Wishlist() {
  const s = useStore();
  return (
    <>
      <main className="page-shell">
        <div className="shop-intro compact">
          <span className="eyebrow">YOUR PERSONAL EDIT</span>
          <h1>
            Saved <em>for later.</em>
          </h1>
        </div>
        {s.wishlist.length ? (
          <div className="product-grid">
            {s.wishlist.map((p, i) => (
              <ProductCard p={p} key={p.id} index={i} />
            ))}
          </div>
        ) : (
          <div className="empty-state">
            <Heart />
            <h3>
              {s.wishlistStatus === "loading"
                ? "Loading your saved pieces…"
                : s.wishlistStatus === "error"
                  ? "We couldn't load your saved pieces."
                  : "Your saved pieces live here."}
            </h3>
            <p>
              {s.wishlistStatus === "error"
                ? "Please refresh the page to try again."
                : "Tap the heart on anything that catches your eye."}
            </p>
            <Link className="btn btn-dark" to="/shop">
              Discover pieces
            </Link>
          </div>
        )}
      </main>
      <Footer />
    </>
  );
}

export default Wishlist;
