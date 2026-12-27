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

  function handleSubmit(e) {
    e.preventDefault();
    if (signInCustomer({ email, password, remember })) {
      navigate(returnTo, { replace: true });
    } else {
      setPassword("");
      setError("Incorrect email or password.");
    }
  }

  if (getCustomerSession()) return <Navigate to={returnTo} replace />;

  return (
    <AuthPage>
      <form className="login-panel" onSubmit={handleSubmit}>
        <h1>Welcome back.</h1>
        <p className="muted">Sign in to enter the store.</p>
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
        <button className="btn btn-dark full-btn">
          Sign in <ArrowRight size={15} />
        </button>
        <p className="login-switch">
          New here? <Link to="/register">Create an account</Link>
        </p>
      </form>
    </AuthPage>
  );
}
