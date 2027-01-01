import React, { useEffect, useMemo, useState } from "react";
import {
  ShoppingBag,
  ArrowRight,
  Plus,
  Minus,
  Trash2,
  ChevronRight,
} from "lucide-react";
import { Link } from "react-router-dom";
import { useStore } from "@/storefront/context/StoreProvider";
import { useCoupon } from "@/storefront/hooks/useCoupon";
import { exactMoney, money, productImage } from "@/storefront/utils/formatters";
import Footer from "@/storefront/components/Footer";
import CouponBox from "@/storefront/pages/cart/CouponBox";

function CartPage() {
  const s = useStore(),
    coupon = useCoupon(s.cart),
    bagTotal =
      Math.round(
        s.cart.reduce((a, x) => a + x.product.price * x.qty, 0) * 100,
      ) / 100,
    subtotal = coupon.applied?.subtotal ?? bagTotal;
  return (
    <>
      <main className="page-shell">
        <div className="breadcrumbs">
          <Link to="/">Home</Link>
          <ChevronRight size={13} /> Your bag
        </div>
        <div className="shop-intro compact">
          <span className="eyebrow">YOUR SELECTION</span>
          <h1>
            Your <em>bag.</em>
          </h1>
        </div>
        {s.cart.length ? (
          <div className="cart-layout">
            <div>
              {s.cart.map(({ product: p, qty }) => (
                <div className="cart-line" key={p.id}>
                  <img src={productImage(p)} />
                  <div>
                    <Link to={`/product/${p.id}`}>{p.name}</Link>
                    <span>{p.isActive ? p.material : "No longer available"}</span>
                    <div className="qty-control">
                      <button onClick={() => s.changeQty(p.id, qty - 1)}>
                        <Minus size={13} />
                      </button>
                      <b>{qty}</b>
                      <button onClick={() => s.changeQty(p.id, qty + 1)}>
                        <Plus size={13} />
                      </button>
                    </div>
                  </div>
                  <strong>{money(p.price * qty, s.currency)}</strong>
                  <button
                    className="icon-btn"
                    onClick={() => s.changeQty(p.id, 0)}
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
              ))}
            </div>
            <aside className="order-summary">
              <span className="eyebrow">ORDER SUMMARY</span>
              <div>
                <span>Subtotal</span>
                <b>{exactMoney(subtotal, s.currency)}</b>
              </div>
              {coupon.applied && (
                <div className="summary-discount">
                  <span>Discount ({coupon.applied.code})</span>
                  <b>−{exactMoney(coupon.applied.discount, s.currency)}</b>
                </div>
              )}
              <div>
                <span>Shipping</span>
                <span>Calculated at checkout</span>
              </div>
              <CouponBox coupon={coupon} />
              <div className="summary-total">
                <span>Total</span>
                <b>
                  {exactMoney(coupon.applied?.total ?? subtotal, s.currency)}
                </b>
              </div>
              {subtotal !== bagTotal && (
                <p role="status">
                  Some prices have changed since you added these pieces. The
                  amounts here use today's prices.
                </p>
              )}
              <button
                className="btn btn-dark full-btn"
                onClick={() =>
                  s.notify(
                    "Checkout is a preview — payment and order APIs are not available yet.",
                  )
                }
              >
                Proceed to checkout <ArrowRight size={15} />
              </button>
              <p>
                Secure checkout will be enabled once payment and order services
                are connected.
              </p>
            </aside>
          </div>
        ) : (
          <div className="empty-state">
            <ShoppingBag />
            <h3>
              {s.cartStatus === "loading"
                ? "Loading your bag…"
                : s.cartStatus === "error"
                  ? "We couldn't load your bag."
                  : "Your bag is empty."}
            </h3>
            <p>
              {s.cartStatus === "error"
                ? "Please refresh the page to try again."
                : "Some things are too beautiful to leave behind."}
            </p>
            <Link className="btn btn-dark" to="/shop">
              Explore the collection
            </Link>
          </div>
        )}
      </main>
      <Footer />
    </>
  );
}

export default CartPage;
