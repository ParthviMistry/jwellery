import React, { useState } from "react";
import { Navigate, useLocation, useNavigate } from "react-router-dom";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { TextField } from "@/components/common/FormField";
import { Label } from "@/components/ui/label";
import BrandLogo from "@/components/common/BrandLogo";
import GoldDust from "@/components/common/GoldDust";
import StoneFacets from "@/components/common/StoneFacets";
import { useClientTheme } from "@/context/ClientThemeContext";
import { getAdminSession, signInAdmin } from "@/services/auth";

export default function Login() {
  const navigate = useNavigate();
  const { state } = useLocation();
  const returnTo = state?.from ?? "/";
  const { selectedTheme } = useClientTheme();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [remember, setRemember] = useState(false);
  const [error, setError] = useState("");

  function handleSubmit(e) {
    e.preventDefault();
    if (signInAdmin({ email, password, remember })) {
      navigate(returnTo, { replace: true });
    } else {
      setPassword("");
      setError("Incorrect email or password.");
    }
  }

  if (getAdminSession()) return <Navigate to={returnTo} replace />;

  return (
    <div className="grid min-h-screen bg-card lg:grid-cols-2">
      <div className="relative flex flex-col justify-between overflow-hidden bg-ink px-6 py-8 text-white sm:px-12 lg:p-14">
        <GoldDust className="text-gold" />
        <StoneFacets animated className="pointer-events-none absolute -right-24 top-1/2 w-72 -translate-y-1/2 text-gold/40 lg:-right-32 lg:top-[45%] lg:w-[540px]" />
        <div className="relative">
          <BrandLogo className="animate-breathe h-14 max-w-full lg:h-20" />
          <p className="mt-3 text-sm text-white/80">
            {selectedTheme.logoSubtitle}
          </p>
        </div>
        <p className="animate-breathe relative mt-24 hidden max-w-md font-display text-4xl font-semibold leading-tight lg:block">
          Every stone, order and sale in one place.
        </p>
      </div>

      <div className="relative isolate flex items-start justify-center px-6 py-12 sm:px-12 lg:items-center">
        <GoldDust className="-z-10 text-gold" />
        <div className="form-rise w-full max-w-sm">
          <h1 className="title-shine font-display text-3xl font-semibold text-foreground">
            Welcome back
          </h1>
          <p className="mt-2 text-sm text-muted-foreground">
            Sign in to manage your jewellery operations.
          </p>

          <form onSubmit={handleSubmit} className="form-rise mt-8 space-y-5">
            {error && (
              <Alert variant="destructive">
                <AlertDescription>{error}</AlertDescription>
              </Alert>
            )}
            <TextField
              label="Email"
              id="email"
              type="email"
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              inputClassName="h-11"
              placeholder="you@example.com"
              required
            />
            <TextField
              label="Password"
              id="password"
              type="password"
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              inputClassName="h-11"
              placeholder="••••••••"
              required
            />
            <div className="flex items-center justify-between text-sm">
              <div className="flex items-center gap-2">
                <Checkbox
                  id="remember"
                  checked={remember}
                  onCheckedChange={(checked) => setRemember(checked === true)}
                />
                <Label
                  htmlFor="remember"
                  className="font-normal text-muted-foreground"
                >
                  Remember me
                </Label>
              </div>
              <a
                href="#"
                className="font-medium text-gold-deep hover:underline"
              >
                Forgot password?
              </a>
            </div>
            <Button type="submit" size="lg" className="button-sheen h-11 w-full">
              Sign in
            </Button>
          </form>
        </div>
      </div>
    </div>
  );
}
