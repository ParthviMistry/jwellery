# Client Portal Scope Reference

The client site is in `src/storefront/`, with routes in `src/routes/storefront.js`. It has browsing, a bag, a wishlist and a registration form. The bag and wishlist are saved in the browser only.

Every page except `/login` and `/register` needs a signed-in customer (`StoreLayout.jsx`). This is a demo: `src/storefront/services/auth.js` checks one account from `src/storefront/data/customerAccount.js` in the browser. It does not secure the API, and accounts created with the registration form cannot sign in.

Real customer sign-in is not implemented. Treat it, tenant isolation, and portal security as future work unless explicitly implemented.
