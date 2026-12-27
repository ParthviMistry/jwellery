import React from "react";

// Two-column frame shared by the login and registration pages.
export default function AuthPage({ children }) {
  return (
    <main className="login-page">
      <div className="account-aside">
        <div className="wordmark light">
          REGNOR<small>FINE JEWELLERY</small>
        </div>
        <div>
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
