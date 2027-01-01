import React, { useEffect, useState } from "react";
import { ArrowRight } from "lucide-react";
import { Link, Navigate } from "react-router-dom";
import AuthPage from "@/storefront/components/AuthPage";
import { api } from "@/storefront/services/api";
import { getCustomerSession } from "@/storefront/services/auth";
import { cleanList } from "@/storefront/utils/formatters";

const emptyForm = { name: "", email: "", password: "", phoneNo: "", cityId: "" };

export default function RegisterPage() {
  const [form, setForm] = useState(emptyForm);
  const [cities, setCities] = useState([]);
  const [citiesFailed, setCitiesFailed] = useState(false);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [created, setCreated] = useState(false);

  useEffect(() => {
    api
      .cities()
      .then((data) => setCities(cleanList(data)))
      .catch(() => setCitiesFailed(true));
  }, []);

  const field = (name) => ({
    name,
    value: form[name],
    onChange: (e) => setForm((current) => ({ ...current, [name]: e.target.value })),
  });

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    setBusy(true);
    try {
      await api.registerCustomer({
        ...form,
        cityId: Number(form.cityId),
        type: "B2C",
        isActive: true,
      });
      setCreated(true);
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  if (getCustomerSession()) return <Navigate to="/" replace />;

  if (created)
    return (
      <AuthPage>
        <div className="login-panel" role="status">
          <h1 className="title-shine">Account created.</h1>
          <p className="muted">
            Thank you, {form.name}. You can now sign in with your email and
            password.
          </p>
          <Link className="btn btn-dark full-btn button-sheen" to="/login">
            Sign in <ArrowRight size={15} />
          </Link>
        </div>
      </AuthPage>
    );

  return (
    <AuthPage>
      <form className="login-panel register-panel" onSubmit={handleSubmit}>
        <h1 className="title-shine">Create an account.</h1>
        <p className="muted">Enter your details to get started.</p>
        {error && (
          <div className="form-message" role="alert">
            {error}
          </div>
        )}
        <label>
          Full name
          <input
            required
            maxLength={200}
            autoComplete="name"
            placeholder="Your name"
            {...field("name")}
          />
        </label>
        <label>
          Email address
          <input
            required
            type="email"
            maxLength={256}
            autoComplete="email"
            placeholder="you@example.com"
            {...field("email")}
          />
        </label>
        <label className="register-half">
          Password
          <input
            required
            type="password"
            minLength={6}
            autoComplete="new-password"
            placeholder="Min. 6 characters"
            {...field("password")}
          />
        </label>
        <label className="register-half">
          Phone (optional)
          <input
            type="tel"
            maxLength={50}
            autoComplete="tel"
            placeholder="+91"
            {...field("phoneNo")}
          />
        </label>
        <label>
          City
          <select required {...field("cityId")}>
            <option value="">Select city</option>
            {cities.map((city) => (
              <option key={city.id} value={city.id}>
                {city.name}
              </option>
            ))}
          </select>
        </label>
        {citiesFailed && (
          <div className="form-message" role="alert">
            We could not load the list of cities. Please try again later.
          </div>
        )}
        <button className="btn btn-dark full-btn button-sheen" disabled={busy}>
          {busy ? "Creating…" : "Create account"} <ArrowRight size={15} />
        </button>
        <p className="login-switch">
          Already have an account? <Link to="/login">Sign in</Link>
        </p>
      </form>
    </AuthPage>
  );
}
