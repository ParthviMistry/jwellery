import { api } from "@/storefront/services/api";

// Separate from the admin session, so signing in to one does not open the other.
const storageKey = "regnor-customer-session";

// The API checks the password but issues no token yet. The session only tells the browser who
// is signed in; it does not protect the API or its data.
export function getCustomerSession() {
  try {
    const session = JSON.parse(
      sessionStorage.getItem(storageKey) ?? localStorage.getItem(storageKey),
    );
    return session?.id ? session : null;
  } catch {
    return null;
  }
}

// Returns the session. Throws an error with a message for the customer when sign-in fails.
// "remember" keeps the session after the tab is closed.
export async function signInCustomer({ email, password, remember }) {
  const customer = await api.loginCustomer({ email: email.trim(), password });
  const session = {
    id: customer.id,
    name: customer.name,
    email: customer.email,
  };
  signOutCustomer();
  (remember ? localStorage : sessionStorage).setItem(
    storageKey,
    JSON.stringify(session),
  );
  return session;
}

export function signOutCustomer() {
  sessionStorage.removeItem(storageKey);
  localStorage.removeItem(storageKey);
}
