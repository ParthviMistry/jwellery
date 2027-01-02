# Client Deployment

## Current frontend

This repository builds a single Vite frontend.

Available commands:

```bash
npm install
npm run build
npm run preview
```

## URLs on one domain

One build serves both sites from the same domain:

| Path     | Serves                                                             |
| -------- | ------------------------------------------------------------------ |
| `/`      | Client site (`src/storefront/`)                                    |
| `/admin` | Admin panel (`src/admin/`)                                         |
| `/api`   | Backend API                                                        |

`src/main.jsx` picks the app from the URL. The web server must:

1. Forward `/api/*` to the backend, never to `index.html`.
2. Serve files that exist in `dist/` as they are.
3. Return `/index.html` for every other path, so refreshing `/admin/products` works.

The `/admin` path does not provide any access control.

## Environment configuration

Use Vite environment variables for environment-specific frontend configuration.

Example:

```env
VITE_API_BASE_URL=/api
```

Access them with:

```js
const apiBaseUrl = import.meta.env.VITE_API_BASE_URL;
```

Do not commit secrets.

## Uploaded images

The backend saves uploaded images to disk and serves them from `/api/uploads`. On a live server:

1. Set `Uploads__RootPath` to a folder outside the app, so a new release does not delete the images.
2. Give the backend write access to that folder.
3. Include the folder in backups, together with the database.

## Multi-client deployment

The current codebase has presentation/theme configuration, but it does not yet implement a complete hostname-based client resolution system.

Possible future deployment models:

- one application with a client path
- one application with subdomain/hostname resolution
- separate deployments using client-specific environment configuration

Choose the model based on the actual backend/data/security requirements.

## Important

A different frontend theme or deployment does not by itself provide tenant isolation or data security.
