import React, { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { Heart, ArrowRight, Package, Gem } from "lucide-react";

import { useStore } from "@/storefront/context/StoreProvider";
import { cleanList } from "@/storefront/utils/formatters";
import { api } from "@/storefront/services/api";
import Footer from "@/storefront/components/Footer";

function Account({ initialMode = "signin" }) {
  const s = useStore(),
    [mode, setMode] = useState(initialMode),
    [name, setName] = useState(""),
    [email, setEmail] = useState(""),
    [password, setPassword] = useState(""),
    [phone, setPhone] = useState(""),
    [cityId, setCityId] = useState(""),
    [cities, setCities] = useState([]),
    [message, setMessage] = useState(""),
    [busy, setBusy] = useState(false);
  useEffect(() => {
    api
      .cities()
      .then((d) => setCities(cleanList(d)))
      .catch(() => setCities([]));
  }, []);
  async function register(e) {
    e.preventDefault();
    setMessage("");
    if (!cityId) {
      setMessage(
        "Choose a city returned by the existing API. Customer registration requires a valid CityId.",
      );
      return;
    }
    setBusy(true);
    try {
      const result = await api.registerCustomer({
        name,
        email,
        password,
        type: "B2C",
        cityId: Number(cityId),
        phoneNo: phone,
        isActive: true,
      });
      setMessage(
        "Your customer profile was created. The backend currently has no login/token endpoint, so sign-in is not enabled yet.",
      );
      s.notify("Customer profile created");
    } catch (err) {
      setMessage(err.message);
    } finally {
      setBusy(false);
    }
  }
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
            <div className="form-tabs">
              <button
                className={mode === "signin" ? "active" : ""}
                onClick={() => {
                  setMode("signin");
                  setMessage("");
                }}
              >
                Sign in
              </button>
              <button
                className={mode === "register" ? "active" : ""}
                onClick={() => {
                  setMode("register");
                  setMessage("");
                }}
              >
                Create account
              </button>
            </div>
            {mode === "signin" ? (
              <>
                <h2>Welcome back.</h2>
                <p className="muted">
                  Customer sign-in is not available yet. You can still browse,
                  save pieces and fill your bag without an account.
                </p>
                <Link className="btn btn-dark full-btn" to="/shop">
                  Continue shopping <ArrowRight size={15} />
                </Link>
              </>
            ) : (
              <>
                <h2>Begin your story.</h2>
                <p className="muted">
                  Create a customer profile using the existing UserMaster API.
                </p>
                <form onSubmit={register}>
                  <label>
                    Full name
                    <input
                      required
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="Your name"
                    />
                  </label>
                  <label>
                    Email address
                    <input
                      required
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="you@example.com"
                    />
                  </label>
                  <label>
                    Password
                    <input
                      required
                      minLength="6"
                      type="password"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="At least 6 characters"
                    />
                  </label>
                  <label>
                    Phone number
                    <input
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="+91"
                    />
                  </label>
                  <label>
                    City
                    <select
                      required
                      value={cityId}
                      onChange={(e) => setCityId(e.target.value)}
                    >
                      <option value="">Select city</option>
                      {cities.map((c) => (
                        <option key={c.id} value={c.id}>
                          {c.name}
                        </option>
                      ))}
                    </select>
                  </label>
                  <button className="btn btn-dark full-btn" disabled={busy}>
                    {busy ? "Creating…" : "Create customer account"}{" "}
                    <ArrowRight size={15} />
                  </button>
                </form>
              </>
            )}
            {message && <div className="form-message">{message}</div>}
          </div>
        </div>
      </main>
      <Footer />
    </>
  );
}

export default Account;
