import React from "react";
import BrandLogo from "@/components/common/BrandLogo";

// Placeholder until the client site is built.
export default function Home() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center gap-6 bg-ink px-6 text-center text-white">
      <BrandLogo className="h-16 max-w-full sm:h-20" />
      <h1 className="font-display text-3xl font-semibold sm:text-4xl">
        Our store is opening soon
      </h1>
      <p className="max-w-md text-sm text-white/80">
        We are preparing our jewellery collection. Please check back shortly.
      </p>
    </main>
  );
}
