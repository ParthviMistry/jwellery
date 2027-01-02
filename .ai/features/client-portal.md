# Client Portal Scope Reference

The client site is in `src/storefront/`, with routes in `src/routes/storefront.js`. It has browsing, a bag with coupons, a wishlist, registration and sign-in. Products, the bag, the wishlist and customer accounts come from the API. If the API has no products to show, sample products appear instead. Checkout and orders are not implemented.

Every page except `/login` and `/register` needs a signed-in customer (`StoreLayout.jsx`). `src/storefront/services/auth.js` checks the password through `POST /api/UserMaster/LoginUserMaster`, and accounts created with the registration form can sign in.

The API issues no token and trusts the customer ID it is sent, so the sign-in does not protect the bag or wishlist data. Treat API security and tenant isolation as future work.
