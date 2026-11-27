import { LINES, NAPTAN_PREFIX, type LineData } from "./stations";

export interface Station {
  code: string;
  name: string;
}

export { LINES };

export function lineById(id: string): LineData | undefined {
  return LINES.find((l) => l.id === id);
}

export function lineName(id: string): string {
  return lineById(id)?.name ?? id;
}

/** Parsed on demand so only the line being browsed is held as objects. */
export function stationsOf(lineId: string): Station[] {
  const line = lineById(lineId);
  if (!line) return [];
  return line.stations.split("|").map((entry) => {
    const sep = entry.indexOf(":");
    return { code: entry.slice(0, sep), name: entry.slice(sep + 1) };
  });
}

export function naptanOf(station: Station): string {
  return NAPTAN_PREFIX + station.code;
}

const normalise = (s: string) =>
  s
    .toLowerCase()
    .replace(/&/g, "and")
    .replace(/[^a-z0-9]/g, "");

/** Matches a typed station name ("earls court", "Kings Cross") against the line's stations. */
export function findStation(lineId: string, query: string): Station | null {
  const q = normalise(query);
  if (!q) return null;
  const stations = stationsOf(lineId);
  return (
    stations.find((s) => normalise(s.name) === q) ??
    stations.find((s) => normalise(s.name).startsWith(q)) ??
    stations.find((s) => normalise(s.name).includes(q)) ??
    null
  );
}
