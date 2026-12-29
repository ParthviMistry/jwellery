const storageKey = "regnor-store-settings";

// There is no settings endpoint yet, so values stay in this browser only.
export function getStoredSettings() {
  try {
    return JSON.parse(localStorage.getItem(storageKey)) || {};
  } catch {
    return {};
  }
}

export function storeSettings(changes) {
  localStorage.setItem(
    storageKey,
    JSON.stringify({ ...getStoredSettings(), ...changes }),
  );
}
