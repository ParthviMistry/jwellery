export const clientThemes = {
  // "Modern Premium": royal navy and copper-gold taken from the logo artwork.
  default: {
    id: "default",
    name: "Regnor",
    label: "Regnor",
    logoText: "Regnor",
    logoSubtitle: "Jewellery Operations",
    // Optional. Themes without a logo show logoText instead.
    logo: {
      src: "/regnor-logo.webp",
      markSrc: "/regnor-mark.webp",
      width: 560,
      height: 178,
    },
    fonts: {
      sans: "'IBM Plex Sans', sans-serif",
      display: "'IBM Plex Sans', sans-serif",
    },
    cssVars: {
      "--brand-primary": "225 68% 27%",
      "--brand-primary-foreground": "210 40% 98%",
      "--brand-background": "220 20% 95%",
      "--brand-foreground": "217 22% 15%",
      "--brand-card": "0 0% 100%",
      "--brand-card-foreground": "217 22% 15%",
      "--brand-muted": "220 22% 97%",
      "--brand-muted-foreground": "216 14% 38%",
      "--brand-accent": "220 22% 97%",
      "--brand-accent-foreground": "225 68% 27%",
      "--brand-border": "218 19% 89%",
      "--brand-input": "218 17% 81%",
      "--brand-ring": "225 68% 27%",
      "--brand-sidebar": "227 100% 16.7%",
      "--brand-sidebar-foreground": "210 40% 98%",
      "--brand-sidebar-accent": "226 70% 25%",
      "--brand-sidebar-accent-foreground": "210 40% 98%",
      "--brand-success": "156 60% 25%",
      "--brand-success-foreground": "210 40% 98%",
      "--brand-warning": "38 100% 24%",
      "--brand-warning-soft": "41 100% 90%",
      "--brand-destructive": "0 58% 42%",
      "--brand-destructive-foreground": "40 20% 98%",
      "--brand-highlight": "32 64% 57%",
      "--brand-highlight-soft": "35 72% 93%",
      "--brand-highlight-deep": "29 64% 33%",
      "--brand-radius": "0.375rem",
      "--brand-shadow": "0 1px 2px rgba(0, 18, 85, 0.04)",
    },
  },
  clientA: {
    id: "client-a",
    name: "Client A",
    label: "Regnor Signature",
    logoText: "Regnor",
    logoSubtitle: "Signature Collection",
    fonts: {
      sans: "'Inter', sans-serif",
      display: "'Playfair Display', serif",
    },
    cssVars: {
      "--brand-primary": "216 42% 18%",
      "--brand-primary-foreground": "210 40% 98%",
      "--brand-background": "220 24% 97%",
      "--brand-foreground": "216 42% 18%",
      "--brand-card": "0 0% 100%",
      "--brand-card-foreground": "216 42% 18%",
      "--brand-muted": "220 14% 96%",
      "--brand-muted-foreground": "217 15% 42%",
      "--brand-accent": "220 14% 96%",
      "--brand-accent-foreground": "216 42% 18%",
      "--brand-border": "217 22% 91%",
      "--brand-input": "216 20% 85%",
      "--brand-ring": "216 42% 18%",
      "--brand-sidebar": "217 46% 13%",
      "--brand-sidebar-foreground": "210 40% 98%",
      "--brand-sidebar-accent": "216 36% 20%",
      "--brand-sidebar-accent-foreground": "210 40% 98%",
      "--brand-success": "156 60% 28%",
      "--brand-success-foreground": "210 40% 98%",
      "--brand-destructive": "0 72% 52%",
      "--brand-destructive-foreground": "40 20% 98%",
      "--brand-highlight": "34 62% 56%",
      "--brand-highlight-soft": "36 70% 94%",
      "--brand-highlight-deep": "30 62% 34%",
      "--brand-radius": "0.75rem",
      "--brand-shadow": "0 1px 2px rgba(14, 31, 54, 0.04), 0 10px 24px -16px rgba(14, 31, 54, 0.14)",
    },
  },
  clientB: {
    id: "client-b",
    name: "Client B",
    label: "Verdant Group",
    logoText: "Verdant",
    logoSubtitle: "Growth Admin",
    fonts: {
      sans: "'Poppins', sans-serif",
      display: "'Playfair Display', serif",
    },
    cssVars: {
      "--brand-primary": "146 63% 40%",
      "--brand-primary-foreground": "0 0% 100%",
      "--brand-background": "150 20% 98%",
      "--brand-foreground": "140 24% 12%",
      "--brand-card": "0 0% 100%",
      "--brand-card-foreground": "140 24% 12%",
      "--brand-muted": "150 25% 95%",
      "--brand-muted-foreground": "150 11% 32%",
      "--brand-accent": "150 25% 95%",
      "--brand-accent-foreground": "146 63% 40%",
      "--brand-border": "146 22% 88%",
      "--brand-input": "146 22% 88%",
      "--brand-ring": "146 63% 40%",
      "--brand-sidebar": "150 23% 12%",
      "--brand-sidebar-foreground": "150 20% 96%",
      "--brand-sidebar-accent": "150 26% 18%",
      "--brand-sidebar-accent-foreground": "150 20% 96%",
      "--brand-success": "146 63% 40%",
      "--brand-success-foreground": "0 0% 100%",
      "--brand-destructive": "0 72% 52%",
      "--brand-destructive-foreground": "0 0% 100%",
      "--brand-highlight": "146 50% 52%",
      "--brand-highlight-soft": "146 40% 92%",
      "--brand-highlight-deep": "146 63% 26%",
      "--brand-radius": "0.875rem",
      "--brand-shadow": "0 12px 28px rgba(16, 32, 24, 0.08)",
    },
  },
  clientC: {
    id: "client-c",
    name: "Client C",
    label: "Noir Gold",
    logoText: "Noir Gold",
    logoSubtitle: "Jewellery House",
    fonts: {
      sans: "'Inter', sans-serif",
      display: "'Playfair Display', serif",
    },
    cssVars: {
      "--brand-primary": "40 78% 52%",
      "--brand-primary-foreground": "0 0% 100%",
      "--brand-background": "0 0% 8%",
      "--brand-foreground": "45 25% 94%",
      "--brand-card": "0 0% 11%",
      "--brand-card-foreground": "45 25% 94%",
      "--brand-muted": "0 0% 15%",
      "--brand-muted-foreground": "45 10% 78%",
      "--brand-accent": "0 0% 15%",
      "--brand-accent-foreground": "40 78% 52%",
      "--brand-border": "45 25% 24%",
      "--brand-input": "45 25% 24%",
      "--brand-ring": "40 78% 52%",
      "--brand-sidebar": "0 0% 10%",
      "--brand-sidebar-foreground": "45 25% 94%",
      "--brand-sidebar-accent": "0 0% 15%",
      "--brand-sidebar-accent-foreground": "45 25% 94%",
      "--brand-success": "150 32% 44%",
      "--brand-success-foreground": "0 0% 100%",
      "--brand-warning": "41 90% 66%",
      "--brand-warning-soft": "41 45% 18%",
      "--brand-destructive": "0 70% 55%",
      "--brand-destructive-foreground": "0 0% 100%",
      "--brand-highlight": "40 78% 56%",
      "--brand-highlight-soft": "40 30% 18%",
      "--brand-highlight-deep": "40 78% 66%",
      "--brand-radius": "0.75rem",
      "--brand-shadow": "0 15px 35px rgba(0, 0, 0, 0.3)",
    },
  },
};

export const defaultClientId = "default";

export function resolveClientId(clientId) {
  if (!clientId) return defaultClientId;

  if (clientThemes[clientId]) return clientId;

  const normalized = Object.keys(clientThemes).find((key) => {
    const theme = clientThemes[key];
    return (
      theme?.id === clientId ||
      theme?.name === clientId ||
      theme?.label === clientId
    );
  });

  return normalized || defaultClientId;
}

export function getClientTheme(clientId = defaultClientId) {
  return (
    clientThemes[resolveClientId(clientId)] || clientThemes[defaultClientId]
  );
}

export function getClientThemeOptions() {
  return Object.entries(clientThemes).map(([key, theme]) => ({
    value: key,
    label: theme.label,
    name: theme.name,
  }));
}
