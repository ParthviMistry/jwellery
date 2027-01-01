import React, { useEffect, useMemo, useState } from "react";
import { ShoppingBag, X, ArrowRight, Plus, Minus, Trash2 } from "lucide-react";
import { Link } from "react-router-dom";
import { useStore } from "@/storefront/context/StoreProvider";
import { money, productImage } from "@/storefront/utils/formatters";

function CartDrawer() {
  const s = useStore(),
    subtotal = s.cart.reduce((a, x) => a + x.product.price * x.qty, 0);
  return (
    <>
      {s.drawer && (
        <div className="overlay" onClick={() => s.setDrawer(false)}>
          <aside className="cart-drawer" onClick={(e) => e.stopPropagation()}>
            <div className="drawer-head">
              <div>
                <span className="eyebrow">YOUR SELECTION</span>
                <h2>
                  Your bag{" "}
                  <small>({s.cart.reduce((a, x) => a + x.qty, 0)})</small>
                </h2>
              </div>
              <button className="icon-btn" onClick={() => s.setDrawer(false)}>
                <X />
              </button>
            </div>
            {s.cart.length ? (
              <>
                <div className="drawer-items">
                  {s.cart.map(({ product: p, qty }) => (
                    <div className="drawer-item" key={p.id}>
                      <img src={productImage(p)} />
                      <div className="drawer-item-info">
                        <Link
                          to={`/product/${p.id}`}
                          onClick={() => s.setDrawer(false)}
                        >
                          {p.name}
                        </Link>
                        <span>
                          {p.isActive
                            ? money(p.price, s.currency)
                            : "No longer available"}
                        </span>
                        <div className="qty-control">
                          <button onClick={() => s.changeQty(p.id, qty - 1)}>
                            <Minus size={12} />
                          </button>
                          <b>{qty}</b>
                          <button onClick={() => s.changeQty(p.id, qty + 1)}>
                            <Plus size={12} />
                          </button>
                          <button
                            className="remove"
                            onClick={() => s.changeQty(p.id, 0)}
                          >
                            <Trash2 size={13} />
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
                <div className="drawer-bottom">
                  <div className="subtotal">
                    <span>Subtotal</span>
                    <b>{money(subtotal, s.currency)}</b>
                  </div>
                  <p>Shipping and taxes calculated at checkout.</p>
                  <button
                    className="btn btn-dark full-btn"
                    onClick={() => {
                      s.setDrawer(false);
                      s.notify(
                        "Checkout is a preview — order APIs and payment are not available yet.",
                      );
                    }}
                  >
                    Continue to checkout <ArrowRight size={15} />
                  </button>
                  <Link
                    to="/cart"
                    onClick={() => s.setDrawer(false)}
                    className="under-link centered"
                  >
                    View full bag
                  </Link>
                </div>
              </>
            ) : (
              <div className="empty-state">
                <ShoppingBag />
                <h3>
                  {s.cartStatus === "loading"
                    ? "Loading your bag…"
                    : s.cartStatus === "error"
                      ? "We couldn't load your bag."
                      : "Your bag is taking a little break."}
                </h3>
                <p>
                  {s.cartStatus === "error"
                    ? "Please refresh the page to try again."
                    : "Find a piece that feels like you."}
                </p>
                <button
                  className="btn btn-dark"
                  onClick={() => s.setDrawer(false)}
                >
                  Continue exploring
                </button>
              </div>
            )}
          </aside>
        </div>
      )}
    </>
  );
}

export default CartDrawer;
