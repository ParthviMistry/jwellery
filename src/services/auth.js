import { demoAdmin } from "@/data/mock/adminAccount";

const storageKey = "regnor-admin-session";

// There is no sign-in endpoint yet. This only decides which screens the browser shows;
// it does not protect the API or its data.
export function getAdminSession() {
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
export function signInAdmin({ email, password, remember }) {
  if (
    email.trim().toLowerCase() !== demoAdmin.email ||
    password !== demoAdmin.password
  )
    return null;

  const { name, role } = demoAdmin;
  const session = { name, email: demoAdmin.email, role };
  signOutAdmin();
  (remember ? localStorage : sessionStorage).setItem(
    storageKey,
    JSON.stringify(session),
  );
  return session;
}

export function signOutAdmin() {
  sessionStorage.removeItem(storageKey);
  localStorage.removeItem(storageKey);
}
