# Implementation Roadmap

"Done" lists what already works with the API. The other items are still planned or only partly built.

## Phase 1 — Regnor brand foundation

- remove stale Lumière branding
- verify Regnor logo/wordmark
- align default theme
- verify login/sidebar/topbar branding
- preserve multi-client theme architecture

## Phase 2 — Product/catalog foundation

- jewelry-specific product attributes
- SKU/product code support
- category/subcategory relationships
- product variants
- media handling

Done: SKU, metal and weight details, categories and subcategories, and image upload or links.

## Phase 3 — Inventory

- stock movement
- low-stock visibility
- inventory adjustments
- purchase/sales stock impact

## Phase 4 — Purchase and supplier workflows

- supplier management
- purchase entry
- purchase returns
- supplier balances/reporting

Done: purchase entry and purchase returns. Neither changes stock.

## Phase 5 — Orders and customers

- order lifecycle
- customer workflow
- pricing rules
- order history and notes

Done on the client site: registration, sign-in, bag and wishlist. The admin order and customer screens still use sample data.

## Phase 6 — Pricing, reports, notifications

- pricing rules
- customer-specific pricing
- sales/stock reports
- notification templates and triggers

Done: coupons. Reports still use sample data.

## Phase 7 — Production backend/security

- real authentication
- protected routes
- authorization/RBAC
- real API integration
- deployment/environment configuration
- backend/data security

Done: API integration for the catalog, masters, media, coupons, purchasing and the client site.

Not started: API security. Every endpoint is open, so this must be finished before the site goes live.
