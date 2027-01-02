import React, { useEffect, useMemo, useState } from "react";
import {
  Heart,
  ShoppingBag,
  Plus,
  Minus,
  ShieldCheck,
  Truck,
  RotateCcw,
  ChevronRight,
} from "lucide-react";
import { Link, useParams } from "react-router-dom";
import { useStore } from "@/storefront/context/StoreProvider";
import {
  convertAmounts,
  FALLBACK_PRODUCT_IMAGE,
  money,
  productImage,
} from "@/storefront/utils/formatters";
import { fallbackProducts } from "@/storefront/data/mockData";
import Footer from "@/storefront/components/Footer";
import FullScreenGallery from "@/storefront/components/FullScreenGallery";
import ProductCard from "@/storefront/components/ProductCard";
import SectionHeading from "@/storefront/components/SectionHeading";
import ZoomImage from "@/storefront/components/ZoomImage";

function ProductDetail() {
  const { id } = useParams(),
    s = useStore(),
    p =
      s.products.find((x) => String(x.id) === id) ||
      fallbackProducts.find((x) => String(x.id) === id),
    [qty, setQty] = useState(1),
    [active, setActive] = useState(0),
    [galleryOpen, setGalleryOpen] = useState(false);
  useEffect(() => {
    setActive(0);
    if (p) s.track(p);
  }, [id]);
  if (!p)
    return (
      <main className="page-shell empty-state">
        <h2>Piece not found</h2>
        <Link to="/shop">Back to collection</Link>
      </main>
    );
  const images = p.images?.length ? p.images : [productImage(p)];
  return (
    <>
      <main className="page-shell">
        <div className="breadcrumbs">
          <Link to="/">Home</Link>
          <ChevronRight size={13} />
          <Link to="/shop">Shop</Link>
          <ChevronRight size={13} />
          {p.name}
        </div>
        <div className="product-detail">
          <div className="detail-gallery">
            <div className="detail-thumbs">
              {images.map((im, i) => (
                <button
                  key={i}
                  className={active === i ? "active" : ""}
                  onClick={() => setActive(i)}
                >
                  <img
                    src={im}
                    onError={(e) => {
                      e.currentTarget.onerror = null;
                      e.currentTarget.src = FALLBACK_PRODUCT_IMAGE;
                    }}
                    alt={`${p.name} view ${i + 1}`}
                  />
                </button>
              ))}
            </div>
            <div className="detail-main-image">
              <ZoomImage
                src={images[active] || productImage(p)}
                alt={p.name}
                onOpen={() => setGalleryOpen(true)}
              />
              <FullScreenGallery
                images={images}
                name={p.name}
                open={galleryOpen}
                index={active}
                onIndexChange={setActive}
                onClose={() => setGalleryOpen(false)}
              />
              <span>REGNOR / OBJECTS OF BEAUTY</span>
            </div>
          </div>
          <div className="detail-info">
            <span className="eyebrow">
              {p.category} · {p.sku || "REGNOR COLLECTION"}
            </span>
            <h1>{p.name}</h1>
            <div className="detail-price">{money(p.price, s.currency)}</div>
            <p className="detail-desc">{p.description}</p>
            <div className="detail-rule" />
            <div className="spec-row">
              <span>Material</span>
              <b>{p.material}</b>
            </div>
            <div className="spec-row">
              <span>Approx. weight</span>
              <b>{p.weight || "—"} g</b>
            </div>
            <div className="spec-row">
              <span>Availability</span>
              <b>
                {p.stockQuantity > 0 ? "In stock" : "Made to order / enquire"}
              </b>
            </div>
            <div className="detail-rule" />
            <div className="qty-line">
              <span>Quantity</span>
              <div className="qty-control">
                <button onClick={() => setQty(Math.max(1, qty - 1))}>
                  <Minus size={14} />
                </button>
                <b>{qty}</b>
                <button onClick={() => setQty(qty + 1)}>
                  <Plus size={14} />
                </button>
              </div>
            </div>
            <button
              className="btn btn-dark full-btn"
              onClick={() => s.add(p, qty)}
            >
              Add to bag <ShoppingBag size={16} />
            </button>
            <button
              className="btn btn-outline full-btn"
              onClick={() => s.toggleWish(p)}
            >
              <Heart size={16} /> Save to wishlist
            </button>
            <div className="detail-perks">
              <span>
                <Truck />{" "}
                {convertAmounts(
                  "Complimentary shipping over ₹7,500",
                  s.currency,
                )}
              </span>
              <span>
                <ShieldCheck /> Thoughtful quality, considered details
              </span>
              <span>
                <RotateCcw /> Returns within 7 days
              </span>
            </div>
            <div className="detail-accordion">
              <details>
                <summary>
                  Care & materials <Plus size={15} />
                </summary>
                <p>
                  Keep your jewellery away from moisture, perfume and harsh
                  chemicals. Store separately in a soft pouch when not being
                  worn.
                </p>
              </details>
              <details>
                <summary>
                  Shipping & returns <Plus size={15} />
                </summary>
                <p>
                  Orders are carefully packed. Shipping timelines and return
                  eligibility are confirmed at checkout once those services are
                  connected.
                </p>
              </details>
            </div>
          </div>
        </div>
        <section className="section">
          <SectionHeading
            eyebrow="COMPLETE THE LOOK"
            title="You may also love"
          />
          <div className="product-grid">
            {s.products
              .filter((x) => String(x.id) !== String(p.id))
              .slice(0, 4)
              .map((x, i) => (
                <ProductCard p={x} key={x.id} index={i} />
              ))}
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}

export default ProductDetail;
