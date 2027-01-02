import React, { useState } from "react";
import { ArrowRight } from "lucide-react";
import { Link, Navigate, useLocation, useNavigate } from "react-router-dom";
import AuthPage from "@/storefront/components/AuthPage";
import { getCustomerSession, signInCustomer } from "@/storefront/services/auth";

export default function LoginPage() {
  const navigate = useNavigate();
  const { state } = useLocation();
  const returnTo = state?.from ?? "/";
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [remember, setRemember] = useState(false);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    setBusy(true);
    try {
      await signInCustomer({ email, password, remember });
      navigate(returnTo, { replace: true });
    } catch (err) {
      setPassword("");
      setError(err.message);
      setBusy(false);
    }
  }

  if (getCustomerSession()) return <Navigate to={returnTo} replace />;

  return (
    <AuthPage>
      <form className="login-panel form-rise" onSubmit={handleSubmit}>
        <h1 className="title-shine">Welcome back.</h1>
        <p className="muted">Sign in to order and save your favourite pieces.</p>
        {error && (
          <div className="form-message" role="alert">
            {error}
          </div>
        )}
        <label>
          Email address
          <input
            required
            type="email"
            autoComplete="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="you@example.com"
          />
        </label>
        <label>
          Password
          <input
            required
            type="password"
            autoComplete="current-password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Your password"
          />
        </label>
        <label className="login-remember">
          <input
            type="checkbox"
            checked={remember}
            onChange={(e) => setRemember(e.target.checked)}
          />
          Remember me
        </label>
        <button className="btn btn-dark full-btn button-sheen" disabled={busy}>
          {busy ? "Signing in…" : "Sign in"} <ArrowRight size={15} />
        </button>
        <p className="login-switch">
          New here?{" "}
          <Link to="/register" state={state}>
            Create an account
          </Link>
        </p>
        <p className="login-switch">
          <Link to="/shop">Continue browsing without signing in</Link>
        </p>
      </form>
    </AuthPage>
  );
}
