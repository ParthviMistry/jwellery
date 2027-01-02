# Regnor Jewellery Admin

A React + Vite frontend for a white-label jewellery administration platform. The sibling `../Regnor-Backend` project contains the ASP.NET Core API and PostgreSQL/EF Core data layer.

The application is a mix of API-backed and mock-data modules. Purchases, the product catalog, inventory, coupons, media, admin users, and the master-data pages use the backend API. Several other screens (including dashboard, orders, sales, and customers) still use local mock data and are not fully backed by the API.

## Tech stack

- React 19
- Vite
- JavaScript
- Tailwind CSS
- shadcn-style UI components
- Radix UI
- React Router DOM
- Lucide React
- Recharts

## Project structure

```text
.
├── AGENTS.md
├── .agents/
│   └── skills/
├── .ai/
│   ├── architecture/
│   ├── backend/
│   ├── database/
│   ├── features/
│   ├── ui/
│   └── workflows/
├── docs/
├── public/
└── src/
    ├── admin/          # admin only, served from /admin
    │   ├── layout/
    │   └── pages/
    ├── storefront/     # client site only, served from /
    ├── components/     # shared UI
    │   ├── common/
    │   └── ui/
    ├── config/
    ├── context/
    ├── data/
    ├── hooks/
    ├── lib/
    ├── routes/
    └── services/
```

The backend is maintained alongside this frontend in `../Regnor-Backend`:

```text
Regnor-Backend/
├── src/
│   ├── Jewelry.API/
│   ├── Jewelry.Application/
│   ├── Jewelry.Domain/
│   └── Jewelry.Infrastructure/
└── docs/
```

## Architecture

API-backed screens use the shared Axios client and feature service modules. Screens that have not yet been connected to the API continue to read local data:

```text
routes/navigation
      ↓
pages
      ↓
components/hooks/services
      ├── API client → ASP.NET Core API → EF Core → PostgreSQL
      └── local mock data (for modules not yet API-backed)
```

See `.ai/architecture/frontend.md` for detailed ownership rules.

## Implemented API-backed modules

| Module           | Current implementation                                                                                                                                                                                                 |
| ---------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Purchases        | Step-by-step entry: supplier bill, then items (each saved as it is added), then payment. Totals and `P-MMDDYYYY-####` invoice numbers come from the server. Purchases do not change stock. |
| Purchase returns | API-backed list, details, create, edit and delete. A return starts from a purchase and does not change stock. |
| Products         | API-backed product list and create/edit form. Product records include SKU, name, category/catalog references, price, metal, weight, images, and active state. New products start at zero stock.                 |
| Inventory        | API-backed stock view. Purchases no longer adjust the stored stock; manual stock adjustment is not exposed here. |
| Coupons          | API-backed list and form, plus the coupon box on the shop's bag page. The server checks the code and works out the discount from its own prices. Uses and the usage limit wait for orders. |
| Catalog masters  | API-backed list, create, edit and delete for categories, subcategories, product types, styles, and brands. |
| Images           | Every admin image field accepts an upload or a link. Uploads are saved on the backend's disk and served from `/api/uploads`. See `.agents/skills/image-upload/SKILL.md`. |

`AGENTS.md` lists the data source of every screen. For purchase-specific assumptions and API routes, see `../Regnor-Backend/docs/purchasing.md`.

The backend uses EF Core migrations. It currently applies pending migrations automatically when started in the Development environment. Review migration behavior and database configuration before running against any non-development database.

## White-label themes

Client presentation is configured in:

```text
src/config/clientThemes.js
```

Theme state is handled by:

```text
src/context/ClientThemeContext.jsx
```

Theme CSS variables are applied through:

```text
src/lib/theme.js
```

This is currently a presentation/theme mechanism. It does not provide tenant isolation, authentication, authorization, or client-specific navigation.

See:

```text
.ai/architecture/multi-client.md
docs/onboarding/client-onboarding.md
```

## AI agent instructions

The repository is designed to work across multiple coding agents.

Universal project rules:

```text
AGENTS.md
```

Portable task skills:

```text
.agents/skills/
```

Project knowledge:

```text
.ai/
```

Human/project documentation:

```text
docs/
```

The `.agents/skills/` location is intentionally shared rather than creating separate copies for each AI tool.

## Install

```bash
npm install
```

## Development

```bash
npm run dev
```

### Run the backend locally

Install the .NET 10 SDK and run PostgreSQL. Configure the `connStr` connection string for the `JewelryDbContext` in the backend configuration, then start the API from the repository root:

```powershell
cd ..\Regnor-Backend
dotnet run --project .\src\Jewelry.API\Jewelry.API.csproj
```

The default HTTP launch profile listens on `http://localhost:5284`; Swagger is available at `http://localhost:5284/swagger` in Development. Leave the backend terminal open while using the frontend. The Vite proxy defaults to `http://localhost:5284`; override `VITE_API_PROXY_TARGET` if using another profile or port.

Do not start a second API process on the same port. Stop the running process with Ctrl+C before rebuilding/restarting it.

## Build

```bash
npm run build
```

## Preview

```bash
npm run preview
```

The frontend package currently defines `dev`, `build`, and `preview` scripts; it does not define automated test or lint scripts. No automated test project is currently configured in the backend solution.

## Import alias

The project uses `@` for `src`.

```js
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
```

The alias is defined in `jsconfig.json` and `vite.config.js`.

## Adding UI

Before creating a new UI component:

1. Check `src/components/ui/`.
2. Check `src/components/common/`.
3. Search for an existing implementation.
4. Reuse the existing shadcn-style/Radix primitives.
5. Use semantic theme tokens.
6. Avoid adding another UI framework.

## Environment variables

Use Vite environment variables for environment-specific configuration.

Example:

```env
VITE_API_BASE_URL=/api
VITE_API_PROXY_TARGET=http://localhost:5284
```

The frontend API client uses `VITE_API_BASE_URL`; during local development, Vite proxies requests from `/api` to `VITE_API_PROXY_TARGET`. The backend HTTP launch profile listens on `http://localhost:5284`; the HTTPS profile listens on `https://localhost:7242`. Change the proxy target to the profile you are running, then restart Vite.

Do not commit secrets.

Recommended local-only environment files:

```text
.env
.env.local
.env.*.local
```

## Security status

The backend currently does not configure authentication or authorization middleware, and its API endpoints allow anonymous access. The admin login is a demo: `src/services/auth.js` checks one account from `src/data/mock/adminAccount.js` in the browser and hides the admin screens until it matches. The client site login (`src/storefront/services/auth.js`) checks the customer's password through `POST /api/UserMaster/LoginUserMaster`, but no token is issued, so the cart API trusts the customer ID it is sent. Neither login secures API requests. Do not expose the backend to an untrusted network until authentication and role/permission checks are implemented and verified.

## Git workflow

Use focused feature/bugfix branches.

Example:

```bash
git checkout -b feature/product-management
git status
git add .
git commit -m "Add product management UI"
git push origin feature/product-management
```

Create a Pull Request when the work is ready for review.

## Documentation

- Architecture → `.ai/architecture/`
- UI rules → `.ai/ui/`
- Feature scope → `.ai/features/`
- Validation/workflows → `.ai/workflows/`
- Client onboarding → `docs/onboarding/`
- Deployment → `docs/deployment/`
- Roadmap → `docs/roadmap/`
