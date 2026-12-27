import { demoCustomer } from "@/storefront/data/customerAccount";

// Separate from the admin session, so signing in to one does not open the other.
const storageKey = "regnor-customer-session";

// There is no customer sign-in endpoint yet. This only decides which screens the browser
// shows; it does not protect the API or its data.
export function getCustomerSession() {
  try {
    const session = JSON.parse(
      sessionStorage.getItem(storageKey) ?? localStorage.getItem(storageKey),
    );
    return session?.email ? session : null;
  } catch {
    return null;
  }
}

// Returns the session, or null when the details are wrong.
// "remember" keeps the session after the tab is closed.
export function signInCustomer({ email, password, remember }) {
  if (
    email.trim().toLowerCase() !== demoCustomer.email ||
    password !== demoCustomer.password
  )
    return null;

  const session = { name: demoCustomer.name, email: demoCustomer.email };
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
