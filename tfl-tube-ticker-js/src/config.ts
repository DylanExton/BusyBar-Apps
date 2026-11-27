import { loadValues, type SettingsValues } from "@shared/settings";
import { APP, report } from "./app";
import { lineById } from "./lines";

export interface Config {
  line: string;
  station: string;
  direction: string;
  holdFirst: boolean;
  scrollInterval: number;
  refreshInterval: number;
  color: string;
  testMode: boolean;
}

/** The settings that can also be changed from the in-app menu. */
export type MenuSettings = Pick<Config, "line" | "station" | "direction" | "holdFirst" | "scrollInterval">;
type MenuKey = keyof MenuSettings;
const MENU_KEYS: MenuKey[] = ["line", "station", "direction", "holdFirst", "scrollInterval"];

export const DEFAULTS: Config = {
  line: "district",
  station: "Earl's Court",
  direction: "westbound",
  holdFirst: false,
  scrollInterval: 5,
  refreshInterval: 30,
  color: "#F08000FF",
  testMode: false,
};

export interface Favourite {
  line: string;
  station: string;
  direction: string;
}

export const MAX_FAVOURITES = 5;

/**
 * Menu choices made on the bar, with the firmware value each one replaced.
 * Apps cannot write their firmware settings, so menu choices live here. When a firmware value changes
 * (from the settings screen or web UI), it no longer matches `base` and that override is dropped: the latest change wins.
 */
interface Overrides {
  values: Partial<MenuSettings>;
  base: Partial<MenuSettings>;
}

const OVERRIDES_KEY = "overrides";
const FAVOURITES_KEY = "favourites";

let firmware: Config = DEFAULTS;

function readJson<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch (err) {
    report(err);
    return fallback;
  }
}

function writeJson(key: string, value: unknown): void {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch (err) {
    report(err);
  }
}

function normaliseColor(value: unknown): string {
  if (typeof value !== "string" || !/^#[0-9A-Fa-f]{6}([0-9A-Fa-f]{2})?$/.test(value)) return DEFAULTS.color;
  return value.length === 7 ? `${value}FF` : value;
}

const str = (v: unknown, fallback: string) => (typeof v === "string" && v ? v : fallback);
const bool = (v: unknown, fallback: boolean) => (typeof v === "boolean" ? v : fallback);
const int = (v: unknown, fallback: number, min: number, max: number) =>
  typeof v === "number" && Number.isFinite(v) ? Math.min(max, Math.max(min, Math.round(v))) : fallback;

function fromValues(values: SettingsValues): Config {
  const line = str(values.line, DEFAULTS.line);
  return {
    line: lineById(line) ? line : DEFAULTS.line,
    station: str(values.station, DEFAULTS.station),
    direction: str(values.direction, DEFAULTS.direction).toLowerCase(),
    holdFirst: bool(values.hold_first, DEFAULTS.holdFirst),
    scrollInterval: int(values.scroll_interval, DEFAULTS.scrollInterval, 2, 30),
    refreshInterval: int(values.refresh_interval, DEFAULTS.refreshInterval, 15, 300),
    color: normaliseColor(values.text_color),
    testMode: bool(values.test_mode, DEFAULTS.testMode),
  };
}

export async function loadConfig(): Promise<Config> {
  const values = await loadValues(APP);
  firmware = values ? fromValues(values) : DEFAULTS;

  const overrides = readJson<Overrides>(OVERRIDES_KEY, { values: {}, base: {} });
  const config: Config = { ...firmware };
  let dropped = false;
  for (const key of MENU_KEYS) {
    if (!(key in overrides.values)) continue;
    // Without the firmware values there is nothing to compare against: keep the menu choices rather than lose them.
    if (!values || overrides.base[key] === firmware[key]) {
      (config as Record<MenuKey, unknown>)[key] = overrides.values[key];
    } else {
      delete overrides.values[key];
      delete overrides.base[key];
      dropped = true;
    }
  }
  if (dropped) writeJson(OVERRIDES_KEY, overrides);
  return config;
}

export function saveMenuSettings(changes: Partial<MenuSettings>): void {
  const overrides = readJson<Overrides>(OVERRIDES_KEY, { values: {}, base: {} });
  for (const key of Object.keys(changes) as MenuKey[]) {
    const value = changes[key];
    if (value === firmware[key]) {
      delete overrides.values[key];
      delete overrides.base[key];
    } else {
      (overrides.values as Record<MenuKey, unknown>)[key] = value;
      (overrides.base as Record<MenuKey, unknown>)[key] = firmware[key];
    }
  }
  writeJson(OVERRIDES_KEY, overrides);
}

export function loadFavourites(): Favourite[] {
  const favs = readJson<Favourite[]>(FAVOURITES_KEY, []);
  return Array.isArray(favs) ? favs.slice(0, MAX_FAVOURITES) : [];
}

export function saveFavourites(favs: Favourite[]): void {
  writeJson(FAVOURITES_KEY, favs);
}
