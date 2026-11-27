// Provided: save and load values as JSON in localStorage.
// localStorage is per app and survives restarts, but every setItem rewrites the whole store to flash:
// keep values small and write only when something actually changed.

export function readJson<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

export function writeJson(key: string, value: unknown): void {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch (err) {
    console.error(`storage: ${err instanceof Error ? err.message : String(err)}`);
  }
}
