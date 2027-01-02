# Regnor Jewellery Frontend — Agent Instructions

## Project scope

This repository is the React frontend for a white-label jewellery business: the admin (`/admin`) and the client site, or storefront (`/`).

Current stack:

- React 19
- Vite
- JavaScript (not TypeScript)
- Tailwind CSS
- shadcn-style UI components built with Radix UI
- React Router DOM
- Lucide React
- Recharts
- Axios (shared API client)
- Formik (most admin forms)

The backend is a separate git repository next to this one, `../Regnor-Backend`: ASP.NET Core Web API on .NET 10, Entity Framework Core and PostgreSQL. Read its `AGENTS.md` before changing it.

## Backend and data

In development, Vite runs on port 3000 and sends `/api` requests to the backend (`VITE_API_PROXY_TARGET`, default `http://localhost:5284`).

| Data | Source |
|---|---|
| Products, inventory, categories, subcategories, product types, styles, brands | API |
| Shapes, stones, metals, countries, states, cities, financial years, media, coupons, admin users | API |
| Purchases, purchase returns, suppliers | API |
| Storefront products, coupons, media, cart, wishlist, customer login | API; sample products are used when the product API has none to show |
| Dashboard sales figures, reports, orders, customers, sales, sales returns | Sample data, mostly in `src/data/` |
| Settings page | Saved in this browser only (`src/services/settings.js`) |
| Admin login | Demo account checked in the browser (`src/services/auth.js`) |

The API has no authentication or authorization yet, so every endpoint is open. The logins only decide which screens the browser shows.

This table can fall behind. Check the page and its service before relying on it.

## Core rules

1. Read the relevant existing code before editing.
2. Search for an existing component, hook, service, route, mock-data structure, or utility before creating a new one.
3. Use JavaScript. Do not convert files to TypeScript unless explicitly requested.
4. Use the existing `@` alias for imports.
5. Reuse the existing shadcn-style/Radix UI components.
6. Do not introduce another UI framework or dependency without explicit approval.
7. Use semantic theme tokens instead of hardcoded client colors.
8. Keep client-specific branding configuration-driven.
9. Do not hardcode client names, logos, API URLs, credentials, or environment-specific values into shared components.
10. Keep changes scoped to the requested task and preserve unrelated user changes.
11. Do not invent API endpoints, DTOs, database tables, authentication flows, or authorization rules. Check the controllers and DTOs in `../Regnor-Backend/src`. If an endpoint is missing, say so.
12. Do not claim sample data or the demo login is saved data or real security.

## Architecture ownership

- `src/routes/` — route registry: `index.js` for the admin (served from `/admin`), `storefront.js` for the client site (served from `/`).
- `src/admin/` — admin only: `App.jsx`, `layout/` (application shell, sidebar, topbar, sign-in guard) and `pages/` (route-level screens by business area).
- `src/storefront/` — client site only: `App.jsx`, `pages/`, `components/`, `context/` (bag, wishlist), `services/`, `data/`, `utils/` and `storefront.css`, whose rules must stay scoped to `.storefront-shell`. Do not import from `src/admin/` here, or from `src/storefront/` in the admin. Links inside the admin leave out `/admin`; links between the two apps use a plain `<a href>`.
- `src/config/navigation.js` — shared navigation labels and navigation structure.
- `src/config/app.js` — global application metadata/branding defaults.
- `src/config/clientThemes.js` — client theme definitions and presentation configuration.
- `src/config/clientOnboarding.js` — onboarding checklist/configuration.
- `src/context/` — cross-page client/theme state.
- `src/components/ui/` — low-level reusable UI primitives.
- `src/components/common/` — application-specific reusable compositions.
- `src/hooks/` — reusable view state and derived data.
- `src/services/` — data access/business operations. `index.js` holds the shared Axios client; most other files call the API through it.
- `src/data/` — sample records for screens that have no API yet.
- `src/lib/` — shared utilities and theme application.
- `src/index.css` — global CSS and default semantic tokens.

Do not create a second route registry or a second shared UI system.

## White-label / multi-client rules

The current client theme system is presentation-focused.

Current implementation:

- `src/config/clientThemes.js` contains theme definitions.
- `src/context/ClientThemeContext.jsx` stores the selected theme.
- `src/lib/theme.js` applies theme CSS variables.
- `src/config/navigation.js` is shared across clients.
- Client-specific navigation, permissions, tenant isolation, and data security are NOT implemented.
- The theme selector is not currently an exposed production client-resolution mechanism.

Therefore:

- Add client branding through configuration/theme data.
- Do not duplicate pages for a new client when only presentation changes.
- Do not claim that theme selection provides tenant isolation or authorization.
- Do not implement per-client navigation unless explicitly requested.

## UI rules

- Prefer existing `src/components/ui/` primitives.
- Build application-specific compositions in `src/components/common/`.
- Use Tailwind for layout and spacing.
- Use semantic tokens such as `bg-background`, `text-foreground`, `bg-card`, `border-border`, `bg-primary`, and `text-muted-foreground`.
- Use Lucide React for icons unless an existing project icon should be reused.
- Icon-only controls must have an accessible name.
- Preserve responsive behavior at mobile, tablet, and desktop widths.
- Handle relevant loading, empty, validation, error, disabled, and long-content states.

## Feature workflow

For substantial frontend implementation work, use:

`.agents/skills/frontend-feature-workflow/SKILL.md`

For any image field or saved image, also use:

`.agents/skills/image-upload/SKILL.md`

Other skills are available under `.agents/skills/` when their description matches the task.

## Validation

Available scripts:

- `npm run dev`
- `npm run build`
- `npm run preview`

There is currently no configured automated test or lint script.

After code changes:

1. Run the narrowest relevant check available.
2. Run `npm run build` when feasible.
3. For UI changes, inspect the affected screen and responsive states when a browser is available.
4. Never report tests/lint as passing if no such command exists or was not run.
5. Clearly report skipped or blocked validation.

## Git safety

- Preserve unrelated user changes.
- Do not reset, checkout, clean, or overwrite user work unless explicitly requested.
- Keep commits focused.
- Use feature/bugfix branches according to the team's Git workflow.

## Reference documentation

Project architecture:

- `.ai/architecture/frontend.md`
- `.ai/architecture/multi-client.md`

UI:

- `.ai/ui/shadcn.md`
- `.ai/ui/design-system.md`
- `.ai/ui/responsive.md`

Feature references:

- `.ai/features/admin-panel.md`
- `.ai/features/authentication.md`
- `.ai/features/client-portal.md`

Backend and database:

- `../Regnor-Backend/AGENTS.md`
- `../Regnor-Backend/README.md`
- `../Regnor-Backend/src/SkillFiles/`
- `.ai/architecture/backend.md`
- `.ai/architecture/database.md`
- `.ai/backend/`
- `.ai/database/`

Human documentation:

- `docs/onboarding/client-onboarding.md`
- `docs/deployment/client-deployment.md`
- `docs/roadmap/implementation-roadmap.md`
