# Jewellery Admin Panel: AI Brief and Variant Prompt

Use this document with an AI coding assistant to create a jewellery administration
panel for client approval. It describes the project scope and the
expected presentation. The variants are design prototypes that use sample data.

## 1. Basic Project Details

### Product

Build a white-label jewellery operations admin panel for managing catalog,
inventory, orders, customers, purchasing, sales, reports, and configuration.

### Current Technology

- React 19
- Vite
- JavaScript, without TypeScript
- Tailwind CSS
- shadcn-style components built with Radix UI
- React Router DOM
- Lucide React icons
- Recharts
- ASP.NET Core API with PostgreSQL, in the separate `Regnor-Backend` repository

The catalog, masters, media, coupons and purchasing screens use the API. Orders,
customers, sales, reports and the dashboard sales figures still use sample data.

Do not represent the app as a finished production system. The API has no
authentication or authorization, the admin login is a demo, and there is no
tenant isolation.

### Application Layout

- Left sidebar for primary navigation
- Collapsible mobile sidebar
- Top application bar with breadcrumbs and user controls
- Main content area with page headers and action buttons
- Responsive tables and cards
- Accessible dialogs, dropdowns, inputs, and icon controls

## 2. Required Navigation and Modules

The approved design must support these modules:

### Dashboard

- Revenue and order summary cards
- Low-stock and out-of-stock alerts
- Sales trend chart
- Sales-by-category chart
- Recent orders
- Quick actions
- Date/range filters where appropriate

### Products

- Product list with search, filters, sorting, and pagination
- Active, inactive, low-stock, and out-of-stock views
- Product detail view
- Add/edit product form
- SKU or product code
- Category, subcategory, product type, product style, and brand
- Jewellery weight and metal information
- Pricing and stock quantity
- Multiple media/images
- Active/inactive status

### Product Master Data

- Categories
- Subcategories
- Product types
- Product styles
- Brands

### Stone Master

- Stone master records
- Stone shapes

### Metal Master

- Metal types
- Metal colours
- Metal karat/caret values

### Location Master

- Countries
- States
- Cities

### Purchase Management

- Purchase list
- Search and supplier/date filters
- Purchase number and supplier invoice
- Subtotal, discount, tax, round-off, paid amount, and payment method
- Purchase create, detail, edit, and delete workflows
- Purchase returns

### Sales Management

- Sales master
- Sales return master
- Invoice-oriented transaction views
- Date, customer, status, and amount information

### Orders

- Order list
- Order detail
- Status, customer, channel, item, payment, and total information
- Order lifecycle presentation

### Customers

- Customer list
- Customer detail
- Contact details
- Order history
- Customer status

### Inventory

- Product stock overview
- Low-stock visibility
- Out-of-stock visibility
- Stock movement or adjustment presentation

### Admin and System Users

- Customer users
- Admin users
- User status and basic profile information
- Display-only role labels

Do not claim that frontend role labels provide real authorization.

### Coupons

- Coupon list
- Coupon code
- Discount type and value
- Validity dates
- Minimum order value
- Active/inactive status

### Reports

- Sales report
- Purchase report
- Inventory report
- Category and brand reports
- Filters and export actions
- Charts and summary cards

### Settings

- General settings
- Financial year
- Media and image settings
- UI/component showcase
- Branding/theme configuration

## 3. Visual Requirements

- Use a premium jewellery aesthetic, not a generic retail dashboard.
- Prefer restrained gold, ivory, navy, charcoal, and white palettes.
- Use semantic theme tokens instead of hardcoded reusable colors.
- Use clear headings, readable tables, and consistent spacing.
- Display prices in Indian rupee format with Indian number formatting.
- Use Lucide icons for actions and navigation.
- Use skeleton/loading states, empty states, validation states, and error states.
- Keep icon-only controls accessible with labels or tooltips.
- Avoid oversized dashboard sections and excessive borders.
- Support desktop, tablet, and mobile widths.
- Avoid page-wide horizontal overflow on mobile.
- Put wide tables in a horizontal overflow container.
- Stack form grids and action groups on narrow screens.
- Preserve accessible contrast and keyboard navigation.

## 4. Interaction Requirements

Each list page should normally include:

- Search
- Relevant filters
- Clear add/create action
- View, edit, and delete/cancel actions
- Pagination or progressive loading
- Loading and empty states
- Confirmation before destructive actions
- Success and error notifications

Each form should include:

- Logical field groups
- Inline validation
- Required-field indicators
- Cancel and save actions
- Disabled loading state while saving
- Mobile-friendly layout

Do not invent a backend API, database schema, authentication flow, or
authorization policy unless the prompt explicitly requests future design
documentation. Use sample data for approval variants only, and keep the API calls
in existing screens.

## 5. Existing Project Constraints

- Add routes in `src/routes/index.js`.
- Keep shared navigation in `src/config/navigation.js`.
- Keep brand metadata in `src/config/app.js`.
- Keep client presentation values in `src/config/clientThemes.js`.
- Reuse existing primitives in `src/components/ui/`.
- Build application compositions in `src/components/common/`.
- Keep route screens in `src/admin/pages/`.
- Keep sample records in `src/data/`.
- Keep API calls and other data operations in `src/services/`.
- Use the existing `@` import alias.
- Reuse the existing React and shadcn-style patterns.
- Do not introduce another UI framework or dependency.

## 6. Copy-Ready Prompt

```text
Create three or four visually distinct, high-quality approval variants of a
premium jewellery administration panel for an Indian jewellery business.

Project purpose:
The result will be used to show a client different UI directions before final
approval. Build this as a realistic React frontend prototype using local/mock
data. Do not claim or implement a production backend, database, authentication,
authorization, tenant isolation, or real API integration.

Technology constraints:
- React 19
- Vite
- JavaScript, not TypeScript
- Tailwind CSS
- shadcn-style components using Radix UI
- React Router DOM
- Lucide React
- Recharts
- Existing project routes and shared layout patterns

Application modules:
1. Dashboard
2. Products and product detail/create/edit
3. Categories, subcategories, product types, product styles, and brands
4. Stone and stone shape masters
5. Metal type, metal colour, and metal karat/caret masters
6. Country, state, and city masters
7. Purchase management and purchase returns
8. Sales management and sales returns
9. Orders and order details
10. Customers and customer details
11. Inventory
12. Coupons
13. Reports
14. Admin/customer users
15. General settings, financial year, media, and UI components

Required screen coverage:
- Dashboard
- Products list
- Product create/edit/detail
- One representative transaction page
- Orders or purchase detail
- One master-data page
- One reports or settings page
- Login page

Design direction:
Create each variant as a separate, internally consistent visual style:

Variant 1: Classic Luxury
- Warm ivory and gold
- Elegant serif or luxury-inspired headings
- Refined borders and subtle shadows
- Premium jewellery catalogue presentation

Variant 2: Modern Premium
- Dark navy or deep charcoal with gold accents
- Crisp typography and compact enterprise layout
- Strong data density
- Clear chart and KPI hierarchy

Variant 3: Minimal Clean
- White, soft neutral grey, and muted gemstone accents
- Spacious layout
- Simple cards and low visual weight
- Efficient, easy-to-use operations experience

Variant 4: Boutique Editorial
- Distinctive heading typography
- Editorial product imagery and luxury spacing
- Warm neutrals and an elegant but usable sidebar
- Strong visual identity while remaining practical for administration

Only create Variant 4 if the environment supports polished imagery and additional
custom styling. Every variant must remain usable and accessible.

Visual rules:
- Use premium, jewellery-specific design rather than a generic SaaS dashboard.
- Use semantic theme tokens for reusable colors.
- Keep client branding configuration-driven.
- Use Indian rupee formatting and Indian number grouping.
- Use Lucide React icons.
- Provide loading, empty, validation, disabled, and error states.
- Make pages responsive at desktop, tablet, and mobile widths.
- Preserve a clear sidebar, topbar, breadcrumbs, search, and primary actions.
- Use existing shadcn-style UI primitives instead of introducing another UI library.
- Do not hardcode a new client name or logo into shared components.

Mock data:
- Use realistic jewellery products, categories, stones, metals, suppliers,
  customers, orders, purchases, and sales.
- Use varied statuses and stock levels.
- Include at least low-stock and out-of-stock examples.
- Include chart and report data.
- Use placeholders or local demo imagery; do not rely on inaccessible external assets.

Interaction requirements:
- Working navigation between major modules
- Working filters, search, sorting, pagination, and tabs where relevant
- Working add/edit/detail presentation for key entities
- Confirmation dialog for delete/cancel actions
- Toast notifications for success/error actions
- Forms with sensible validation
- Responsive mobile navigation
- Accessible labels for icon-only controls

Deliverables:
1. State how the four variants differ.
2. Create or update a route for a variant selector or clearly separate preview.
3. Implement the approved design direction from an existing route structure.
4. Keep the implementation consistent with the repository architecture.
5. Do not reset or overwrite unrelated user changes.
6. Validate the app with the narrowest relevant build or browser check.

At the final stage, list:
- Which variant is implemented
- Which files were changed
- Any mock/demo limitations
- Validation performed
```

## 7. Recommended Client Approval Questions

Ask the client to approve these items before visual implementation:

- Preferred navigation density: compact or spacious
- Preferred primary visual style
- Brand colours, logo, and wordmark
- Required modules for the first release
- Required fields for products and transactions
- Default dashboard KPIs
- Currency and number-format convention
- Desktop-only or mobile-responsive priority
- Data import/export requirements
- Reports required at launch
- Whether the prototype will use demo data or connect to the existing API

## 8. What to Include in the Approval Presentation

For each variant, provide:

- One dashboard screenshot
- One product-list screenshot
- One create/edit form screenshot
- One transaction or order screenshot
- One mobile screenshot
- A short list of strengths
- Any known limitation or unresolved requirement
