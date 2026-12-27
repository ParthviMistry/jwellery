import React from "react";
import BrandLogo from "@/components/common/BrandLogo";
import StoneFacets from "@/components/common/StoneFacets";

// Two-column frame shared by the login and registration pages.
export default function AuthPage({ children }) {
  return (
    <main className="login-page">
      <div className="account-aside">
        <StoneFacets className="login-stone" />
        <BrandLogo className="login-logo" />
        <div className="login-tagline">
          <h2>
            Made to be
            <br />
            <em>treasured.</em>
          </h2>
          <p>Explore the collection and keep your favourites close.</p>
        </div>
      </div>
      <div className="account-form">{children}</div>
    </main>
  );
}
