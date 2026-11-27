import { ascii } from "./app";

const TFL_API_BASE_URL = "https://api.tfl.gov.uk";
const REQUEST_TIMEOUT_MS = 15_000;

export interface Arrival {
  destination: string;
  minutes: number;
}

export const TEST_ARRIVALS: Arrival[] = [
  { destination: "Upminster", minutes: 0 },
  { destination: "Edgware Road (Circle Line)", minutes: 0 },
  { destination: "Tower Hill", minutes: 3 },
  { destination: "Ealing Broadway", minutes: 7 },
  { destination: "Richmond", minutes: 12 },
  { destination: "Kensington (Olympia)", minutes: 18 },
  { destination: "Heathrow Terminal 5", minutes: 24 },
];

interface Prediction {
  lineId?: string;
  platformName?: string;
  destinationName?: string;
  towards?: string;
  timeToStation?: number;
}

const KEPT_FIELDS = new Set(["lineId", "platformName", "destinationName", "towards", "timeToStation"]);

function withTimeout<T>(promise: Promise<T>, ms: number): Promise<T> {
  return new Promise((resolve, reject) => {
    const timer = setTimeout(() => reject(new Error("TfL request timed out")), ms);
    promise.then(
      (value) => {
        clearTimeout(timer);
        resolve(value);
      },
      (err) => {
        clearTimeout(timer);
        reject(err);
      },
    );
  });
}

async function fetchPredictions(line: string, naptan: string): Promise<Prediction[]> {
  const url = `${TFL_API_BASE_URL}/Line/${encodeURIComponent(line)}/Arrivals/${encodeURIComponent(naptan)}`;
  const resp = await withTimeout(fetch(url), REQUEST_TIMEOUT_MS);
  if (!resp.ok) throw new Error(`TfL HTTP ${resp.status}`);
  const text = await withTimeout(resp.text(), REQUEST_TIMEOUT_MS);
  // The heap is small: keep only the fields used, drop everything else (including nested objects) while parsing.
  const data: unknown = JSON.parse(text, (key, value) =>
    key === "" || /^\d+$/.test(key) || KEPT_FIELDS.has(key) ? value : undefined,
  );
  if (!Array.isArray(data)) throw new Error("Unexpected TfL response");
  return data as Prediction[];
}

export function formatDestination(name: string): string {
  if (name.startsWith("Check ")) return "Unknown";
  for (const suffix of [" Underground Station", " Station"]) {
    if (name.endsWith(suffix)) return ascii(name.slice(0, -suffix.length));
  }
  return ascii(name);
}

/** "Westbound - Platform 3" → "westbound"; null for platforms that name no direction. */
export function directionOf(platformName: string | undefined): string | null {
  const head = (platformName ?? "").split(" - ")[0].trim().toLowerCase();
  if (!head || head.startsWith("platform")) return null;
  return head;
}

export async function getArrivals(line: string, naptan: string, direction: string): Promise<Arrival[]> {
  const predictions = await fetchPredictions(line, naptan);
  return predictions
    .filter(
      (p) =>
        (p.lineId ?? "").toLowerCase() === line &&
        (direction === "all" || (p.platformName ?? "").toLowerCase().includes(direction)),
    )
    .map((p) => ({
      destination: formatDestination(p.destinationName || p.towards || "Unknown"),
      minutes: Math.max(0, Math.round((p.timeToStation ?? 0) / 60)),
    }))
    .sort((a, b) => a.minutes - b.minutes);
}

/** Directions that currently appear in the station's platform names for the line. */
export async function getDirections(line: string, naptan: string): Promise<string[]> {
  const predictions = await fetchPredictions(line, naptan);
  const found = new Set<string>();
  for (const p of predictions) {
    if ((p.lineId ?? "").toLowerCase() !== line) continue;
    const dir = directionOf(p.platformName);
    if (dir) found.add(dir);
  }
  return [...found].sort();
}
