import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useClientTheme } from "@/context/ClientThemeContext";

// Line drawing of a brilliant-cut stone seen from above.
function StoneFacets({ className }) {
  const point = (radius, step) => {
    const angle = (step * Math.PI) / 8;
    return [200 + radius * Math.cos(angle), 200 + radius * Math.sin(angle)];
  };
  const path = (points) => `M${points.map((p) => p.map((n) => n.toFixed(1)).join(" ")).join("L")}Z`;
  const steps = Array.from({ length: 8 }, (_, index) => index * 2);

  return (
    <svg viewBox="0 0 400 400" fill="none" stroke="currentColor" aria-hidden="true" className={className}>
      <circle cx="200" cy="200" r="190" />
      <path d={path(steps.map((step) => point(90, step + 1)))} />
      {steps.map((step) => (
        <React.Fragment key={step}>
          <path d={path([point(90, step - 1), point(135, step), point(90, step + 1)])} />
          <path d={path([point(135, step), point(190, step + 1), point(90, step + 1)])} />
          <path d={path([point(135, step), point(190, step), point(190, step + 1)])} />
          <path d={path([point(135, step), point(190, step - 1), point(190, step)])} />
        </React.Fragment>
      ))}
    </svg>
  );
}

export default function Login() {
  const navigate = useNavigate();
  const { selectedTheme } = useClientTheme();
  const [email, setEmail] = useState("parthvi@gmail.com");
  const [password, setPassword] = useState("");

  function handleSubmit(e) {
    e.preventDefault();
    navigate("/");
  }

  return (
    <div className="grid min-h-screen bg-card lg:grid-cols-2">
      <div className="relative flex flex-col justify-between overflow-hidden bg-ink px-6 py-8 text-white sm:px-12 lg:p-14">
        <StoneFacets className="pointer-events-none absolute -right-24 top-1/2 w-72 -translate-y-1/2 text-gold/40 lg:-right-32 lg:top-[45%] lg:w-[540px]" />
        <div className="relative">
          <p className="font-display text-3xl font-semibold leading-none text-gold">
            {selectedTheme.logoText}
          </p>
          <p className="mt-2 text-sm text-white/60">{selectedTheme.logoSubtitle}</p>
        </div>
        <p className="relative mt-24 hidden max-w-md font-display text-4xl font-medium leading-tight lg:block">
          Every stone, order and sale in one place.
        </p>
      </div>

      <div className="flex items-start justify-center px-6 py-12 sm:px-12 lg:items-center">
        <div className="w-full max-w-sm">
          <h1 className="font-display text-3xl font-semibold text-foreground">Welcome back</h1>
          <p className="mt-2 text-sm text-muted-foreground">
            Sign in to manage your jewellery operations.
          </p>

          <form onSubmit={handleSubmit} className="mt-8 space-y-5">
            <div className="space-y-2">
              <Label htmlFor="email">Email</Label>
              <Input
                id="email"
                type="email"
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="h-11"
                placeholder="you@gmail.com"
                required
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="password">Password</Label>
              <Input
                id="password"
                type="password"
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="h-11"
                placeholder="••••••••"
                required
              />
            </div>
            <div className="flex items-center justify-between text-sm">
              <div className="flex items-center gap-2">
                <Checkbox id="remember" />
                <Label htmlFor="remember" className="font-normal text-muted-foreground">
                  Remember me
                </Label>
              </div>
              <a href="#" className="font-medium text-gold-deep hover:underline">
                Forgot password?
              </a>
            </div>
            <Button type="submit" size="lg" className="h-11 w-full">
              Sign in
            </Button>
          </form>

          <p className="mt-8 text-xs text-muted-foreground">
            Demo build: sign in with any details to continue.
          </p>
        </div>
      </div>
    </div>
  );
}
