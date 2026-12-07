// Remembers registrations made on this phone, so people can find their
// payment/status page again without searching their email.

export type SavedRegistration = {
  token: string;
  code: string;
  name: string;
  category: "general" | "vip";
};

const KEY = "forge-registrations";
const EVENT_NAME = "forge-registrations-changed";

export function readSaved(): SavedRegistration[] {
  try {
    const raw = window.localStorage.getItem(KEY);
    const list = raw ? (JSON.parse(raw) as SavedRegistration[]) : [];
    return Array.isArray(list) ? list.filter((r) => r && typeof r.token === "string") : [];
  } catch {
    return [];
  }
}

export function saveRegistration(entry: SavedRegistration) {
  try {
    const list = readSaved().filter((r) => r.token !== entry.token);
    list.unshift(entry);
    window.localStorage.setItem(KEY, JSON.stringify(list.slice(0, 10)));
    window.dispatchEvent(new Event(EVENT_NAME));
  } catch {
    // Storage may be unavailable (private browsing); the page link still works.
  }
}

let cache: { raw: string | null; list: SavedRegistration[] } = { raw: null, list: [] };

export function getSnapshot(): SavedRegistration[] {
  let raw: string | null = null;
  try {
    raw = window.localStorage.getItem(KEY);
  } catch {
    raw = null;
  }
  if (raw !== cache.raw) cache = { raw, list: readSaved() };
  return cache.list;
}

const EMPTY: SavedRegistration[] = [];
export function getServerSnapshot(): SavedRegistration[] {
  return EMPTY;
}

export function subscribe(callback: () => void) {
  window.addEventListener("storage", callback);
  window.addEventListener(EVENT_NAME, callback);
  return () => {
    window.removeEventListener("storage", callback);
    window.removeEventListener(EVENT_NAME, callback);
  };
}
