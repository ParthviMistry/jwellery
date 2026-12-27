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
import { money, productImage } from "@/storefront/utils/formatters";
import Footer from "@/storefront/components/Footer";

function CartPage() {
  const s = useStore(),
    subtotal = s.cart.reduce((a, x) => a + x.product.price * x.qty, 0);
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
                    <span>{p.material}</span>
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
                <b>{money(subtotal, s.currency)}</b>
              </div>
              <div>
                <span>Shipping</span>
                <span>Calculated at checkout</span>
              </div>
              <div className="summary-total">
                <span>Total</span>
                <b>{money(subtotal, s.currency)}</b>
              </div>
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
            <h3>Your bag is empty.</h3>
            <p>Some things are too beautiful to leave behind.</p>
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
