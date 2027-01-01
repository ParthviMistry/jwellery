import React from "react";
import BrandLogo from "@/components/common/BrandLogo";
import GoldDust from "@/components/common/GoldDust";
import StoneFacets from "@/components/common/StoneFacets";

// Two-column frame shared by the login and registration pages.
export default function AuthPage({ children }) {
  return (
    <main className="login-page">
      <div className="account-aside">
        <GoldDust className="text-[#e3c995]" />
        <StoneFacets animated className="login-stone" />
        <BrandLogo className="login-logo animate-breathe" />
        <div className="login-tagline">
          <h2 className="animate-breathe">
            Made to be
            <br />
            <em>treasured.</em>
          </h2>
          <p>Explore the collection and keep your favourites close.</p>
        </div>
      </div>
      <div className="account-form relative isolate">
        <GoldDust className="-z-10 text-[color:var(--gold)]" />
        {children}
      </div>
    </main>
  );
}
