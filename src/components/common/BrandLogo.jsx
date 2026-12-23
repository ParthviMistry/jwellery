import React from "react";
import { useClientTheme } from "@/context/ClientThemeContext";
import { cn } from "@/lib/utils";

// The current client's logo, or its name in text when the theme has no artwork.
export default function BrandLogo({ compact = false, className }) {
  const { selectedTheme } = useClientTheme();
  const { logo, logoText } = selectedTheme;

  if (compact) {
    return logo?.markSrc ? (
      <img src={logo.markSrc} alt={logoText} className={cn("h-8 w-8", className)} />
    ) : (
      <span aria-label={logoText} role="img" className={cn("font-display text-xl font-semibold leading-none text-gold", className)}>
        {logoText.charAt(0)}
      </span>
    );
  }

  return logo?.src ? (
    <img src={logo.src} alt={logoText} width={logo.width} height={logo.height} className={cn("h-9 w-auto", className)} />
  ) : (
    <span className={cn("truncate font-display text-2xl font-semibold leading-none text-gold", className)}>{logoText}</span>
  );
}
