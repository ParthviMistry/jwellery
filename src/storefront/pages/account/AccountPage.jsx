import React from "react";
import { Link, useNavigate } from "react-router-dom";
import { Heart, ArrowRight, Package, Gem } from "lucide-react";

import { getCustomerSession, signOutCustomer } from "@/storefront/services/auth";
import Footer from "@/storefront/components/Footer";

function Account() {
  const navigate = useNavigate();
  const customer = getCustomerSession();

  return (
    <>
      <main className="page-shell account-shell">
        <div className="account-card">
          <div className="account-aside">
            <span className="eyebrow">THE REGNOR EXPERIENCE</span>
            <h2>
              Make it
              <br />
              <em>personal.</em>
            </h2>
            <p>
              Keep your favourites close, follow your orders and make every
              visit feel like yours.
            </p>
            <div className="account-benefits">
              <span>
                <Heart /> Your saved pieces
              </span>
              <span>
                <Package /> Order history
              </span>
              <span>
                <Gem /> A more personal edit
              </span>
            </div>
          </div>
          <div className="account-form">
            <h2>{customer?.name}</h2>
            <p className="muted">Signed in as {customer?.email}</p>
            <Link className="btn btn-dark full-btn" to="/shop">
              Continue shopping <ArrowRight size={15} />
            </Link>
            <button
              type="button"
              className="btn full-btn"
              onClick={() => {
                signOutCustomer();
                navigate("/login", { replace: true });
              }}
            >
              Sign out
            </button>
          </div>
        </div>
      </main>
      <Footer />
    </>
  );
}

export default Account;
