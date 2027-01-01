import React, { useState } from "react";
import { Heart, Search, ShoppingBag } from "lucide-react";
import { Link } from "react-router-dom";
import { useStore } from "@/storefront/context/StoreProvider";
import {
  FALLBACK_PRODUCT_IMAGE,
  money,
  productImage,
} from "@/storefront/utils/formatters";

function ProductCard({ p, index = 0 }) {
  const s = useStore(),
    [quick, setQuick] = useState(false);
  const secondImage =
    Array.isArray(p.images) && p.images.length > 1 ? p.images[1] : null;
  const inStock = Number(p.stockQuantity) > 0;
  return (
    <article
      className="product-card"
      style={{ "--card-index": Math.min(index, 8) }}
    >
      <div className="product-image">
        <Link
          to={`/product/${p.id}`}
          onClick={() => s.track(p)}
          className="product-image-link"
        >
          <img
            className="product-image-primary"
            src={productImage(p)}
            onError={(e) => {
              e.currentTarget.onerror = null;
              e.currentTarget.src = FALLBACK_PRODUCT_IMAGE;
            }}
            alt={p.name}
            loading={index > 3 ? "lazy" : "eager"}
          />
          {secondImage && (
            <img
              className="product-image-secondary"
              src={secondImage}
              onError={(e) => {
                e.currentTarget.style.display = "none";
              }}
              alt={`${p.name} alternate view`}
              loading="lazy"
            />
          )}
        </Link>
        <span className="product-tag">REGNOR EDIT</span>
        <button
          className={`wish ${s.wishlist.some((x) => String(x.id) === String(p.id)) ? "active" : ""}`}
          onClick={() => s.toggleWish(p)}
          aria-label="Save piece"
        >
          <Heart
            size={17}
            fill={
              s.wishlist.some((x) => String(x.id) === String(p.id))
                ? "currentColor"
                : "none"
            }
          />
        </button>
        <button
          className="quick-add"
          onClick={() => setQuick(!quick)}
          aria-expanded={quick}
        >
          <Search size={14} />
          {quick ? "Close" : "Quick view"}
        </button>
      </div>
      <div className="product-meta">
        <div>
          <span className="product-category">
            {p.category} · {p.material}
          </span>
          <Link
            to={`/product/${p.id}`}
            onClick={() => s.track(p)}
            className="product-name"
          >
            {p.name}
          </Link>
          <span className={`stock-note ${inStock ? "in-stock" : "out-stock"}`}>
            {inStock ? "Available now" : "Enquire for availability"}
          </span>
        </div>
        <strong>{money(p.price, s.currency)}</strong>
      </div>
      <button
        className="product-add-button"
        disabled={!p.isActive}
        onClick={() => s.add(p)}
      >
        <ShoppingBag size={15} />
        {p.isActive ? "Add to cart" : "No longer available"}
      </button>
      {quick && (
        <div className="quick-panel">
          <p>{p.description}</p>
          <Link to={`/product/${p.id}`} onClick={() => s.track(p)}>
            View details
          </Link>
        </div>
      )}
    </article>
  );
}

export default ProductCard;
