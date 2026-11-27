// Reading the firmware settings described by src/appmeta/settings.json. Copy to src/lib/settings.ts.
// Apps can only read their settings; the bar's settings screen and web UI write them.

import { device } from "@shared/device";
import manifest from "../appmeta/manifest.json";

export type SettingsValues = Record<string, unknown>;

/** The stored values keyed by field id (groups are nested objects), or null if they cannot be read. */
export async function loadSettings(): Promise<SettingsValues | null> {
  try {
    const doc = await device.AppsSettingsGet({ app_id: manifest.id });
    return doc.values;
  } catch {
    return null;
  }
}

// Typed getters with fallbacks, so a missing or malformed value never breaks the app.

export function getString(values: SettingsValues | null, key: string, fallback: string): string {
  const v = values?.[key];
  return typeof v === "string" && v !== "" ? v : fallback;
}

export function getBool(values: SettingsValues | null, key: string, fallback: boolean): boolean {
  const v = values?.[key];
  return typeof v === "boolean" ? v : fallback;
}

export function getInt(values: SettingsValues | null, key: string, fallback: number, min: number, max: number): number {
  const v = values?.[key];
  return typeof v === "number" && Number.isFinite(v) ? Math.min(max, Math.max(min, Math.round(v))) : fallback;
}

export function getEnum<T extends string>(values: SettingsValues | null, key: string, options: readonly T[], fallback: T): T {
  const v = values?.[key];
  return typeof v === "string" && (options as readonly string[]).includes(v) ? (v as T) : fallback;
}
