---
name: frontend-feature-workflow
description: Use when adding, changing, refactoring, or debugging a frontend page, route, navigation item, reusable UI component, API-backed or sample-data CRUD flow, responsive UI, or client theme in this React and Vite project.
---

# Frontend Feature Workflow

## Purpose

Provide the standard implementation workflow for frontend changes in this repository.

The project is JavaScript/Vite with Tailwind CSS, shadcn-style Radix UI wrappers, React Router, and client-theme configuration.

Most screens use the API in the separate backend repository, `../Regnor-Backend`. A few still use sample data. `AGENTS.md` lists which. Do not invent backend behavior.

## When to use

Use this skill when:
- creating a new page or feature
- modifying an existing page
- adding or changing a route
- adding navigation
- creating or refactoring reusable UI
- changing CRUD behavior, or connecting a sample-data screen to the API
- changing responsive behavior
- changing client branding/theme behavior
- fixing a frontend feature-level defect

## Before editing

1. Read `AGENTS.md`.
2. Identify the owning page, route, component, hook, service, config, or data file.
3. Search for existing implementations before creating anything new.
4. Check:
   - `src/components/ui/`
   - `src/components/common/`
   - `src/admin/layout/`
   - `src/storefront/` (client site)
   - `src/hooks/`
   - `src/services/`
   - `src/data/`
   - `src/config/`
   - `src/routes/`
5. Inspect nearby callers/usages so existing APIs are preserved.
6. Identify the smallest relevant validation check.

## Ownership rules

- Route registration → `src/routes/`
- Shared navigation → `src/config/navigation.js`
- Low-level reusable primitives → `src/components/ui/`
- App-specific reusable compositions → `src/components/common/`
- Admin layout/shell → `src/admin/layout/`
- Admin screens → `src/admin/pages/`
- Client site screens → `src/storefront/pages/`
- Reusable view state/derived state → `src/hooks/`
- Data access/business operations → `src/services/`
- Sample records for screens without an API → `src/data/`
- Client presentation configuration → `src/config/clientThemes.js`
- Global application metadata → `src/config/app.js`

Do not create a second implementation when an existing component already satisfies the requirement.

## UI implementation

1. Prefer existing shadcn-style components.
2. Use semantic Tailwind/theme tokens.
3. Reuse existing icon and interaction patterns.
4. Keep components focused and reusable.
5. Avoid unnecessary state and prop complexity.
6. Do not introduce another UI library without explicit approval.
7. Do not add a dependency when existing project code can solve the problem.
8. Keep JavaScript unless TypeScript is explicitly requested.

## Client/theme implementation

When changing branding:
- keep client-specific values in configuration
- use `src/config/clientThemes.js`
- use semantic tokens
- do not hardcode a client name into reusable UI
- do not duplicate pages for presentation-only differences
- do not claim theme switching provides tenant isolation, authentication, or authorization

Current navigation is shared. Do not create client-specific navigation unless it is explicitly requested.

## Data implementation

Before editing, check whether the screen uses the API or sample data.

For API-backed screens:
- check the route, DTO and validation rules in `../Regnor-Backend/src`; do not guess them
- put requests in `src/services/`, using `apiClient` from `@/services` and `checkApiResponse` from `@/utils/common`
- do not call Axios or `fetch` from a page, and do not hardcode the API address
- use `useTableList` for a list loaded in full, and `useServerTableList` for a paged endpoint
- handle loading, empty, error, create, update and delete states
- for image fields, use the `image-upload` skill

For sample-data screens:
- preserve the existing data shape and follow existing service/hook patterns
- do not present sample data as saved data
- connect the screen to the API only when the endpoint exists and the task asks for it

If a task needs an endpoint that does not exist, say so. When the task includes backend work, follow `../Regnor-Backend/AGENTS.md`.

## Accessibility and responsive behavior

For user-facing changes, consider:
- keyboard interaction
- accessible labels
- focus states
- disabled states
- loading states
- empty states
- validation/error states
- long text
- narrow/mobile layouts
- wide desktop layouts

Icon-only controls need an accessible name.

## Validation

Use the narrowest relevant check first.

Then run:

```bash
npm run build
```

when feasible.

This repository currently has no configured automated test or lint script.

Do not claim automated tests passed when no test command was run.

## Completion report

When finished, report:
- files changed
- behavior implemented
- validation performed
- anything skipped or blocked
- any endpoint that is still missing, and whether the backend must be restarted
