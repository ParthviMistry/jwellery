# Authentication Scope Reference

The admin login is a demo: `src/services/auth.js` checks a demo account in the browser, and `RequireAdmin` redirects signed-out visitors to `/admin/login`.

The client site login checks the customer's password through the API, but the API issues no token.

Neither login provides:

- protection for the API, which is open to everyone
- a secure session
- authorization
- token validation
- tenant isolation

When real authentication is added, use the actual backend/authentication contract. Do not replace production security with a client-side mock.
