# Frontend Architecture

## Current scope

This repository is the React frontend for a white-label jewellery business: the admin and the client site. The API and database are in `../Regnor-Backend`.

Current stack:
- React 19
- Vite
- JavaScript
- Tailwind CSS
- shadcn-style components using Radix UI
- React Router DOM
- Lucide React
- Recharts
- Axios
- Formik

`AGENTS.md` lists which screens use the API and which still use sample data.

## Folder ownership

### `src/config/`
Configuration and application metadata:
- `app.js` — global application metadata and default branding
- `clientThemes.js` — client presentation/theme definitions
- `clientOnboarding.js` — onboarding checklist/configuration
- `navigation.js` — shared navigation and page titles

### `src/context/`
Cross-page state, currently including selected client theme state.

### `src/routes/`
The route registry: `index.js` for the admin, `storefront.js` for the client site. Do not create another.

### `src/admin/`
Admin-only code, served from `/admin`. `pages/` holds route-level screens grouped by business area. `layout/` holds the application shell:
- admin layout
- sidebar
- topbar
- sign-in guard

### `src/storefront/`
Client-site-only code, served from `/`: pages, components, bag and wishlist state, API calls and `storefront.css`.

### `src/components/ui/`
Low-level reusable shadcn-style/Radix primitives.

### `src/components/common/`
Application-specific reusable compositions built from UI primitives.

### `src/hooks/`
Reusable view state and derived data.

### `src/services/`
Data access/business operations. `index.js` holds the shared Axios client. Most files call the API; `auth.js`, `settings.js` and the sales figures in `dashboard.js` do not.

### `src/data/`
Sample records for screens that have no API yet.

### `src/lib/`
Shared utilities and theme application logic.

### `src/index.css`
Global styles and default semantic tokens.

## Change ownership

Use the smallest appropriate layer.

- New route → `src/routes/`
- Navigation → `src/config/navigation.js`
- Reusable primitive → `src/components/ui/`
- Shared application composition → `src/components/common/`
- Page-specific UI → owning `src/admin/pages/` or `src/storefront/pages/` module
- Reusable view state → `src/hooks/`
- Data operations → `src/services/`
- Sample records → `src/data/`
- Client presentation → `src/config/clientThemes.js`
- Global application metadata → `src/config/app.js`

## General rules

- Search before creating.
- Reuse before duplicating.
- Keep client branding configuration-driven.
- Use semantic theme tokens.
- Do not invent backend contracts. Check `../Regnor-Backend/src`.
- Keep changes scoped.
- Preserve unrelated user changes.
