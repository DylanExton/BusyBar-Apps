// Display queue: one request in flight, newest frame wins, removed elements cleared.
// Provided: you can use it without reading it all.

import type { DisplayDrawParams } from "@busy-app/busy-lib";
import { device } from "./device";
import manifest from "../appmeta/manifest.json";

export type Element = DisplayDrawParams["elements"][number];

const APP = manifest.id;

type Job = { kind: "frame"; elements: Element[]; led?: string } | { kind: "clear" };

let drawn = new Set<string>();
let pending: Job | null = null;
let busy = false;

/**
 * Queues a full frame: every element that should be on screen.
 * Elements drawn by the previous frame but missing from this one are cleared first.
 * While a request is in flight, a newer frame replaces the one waiting, so nothing piles up.
 * `led` blinks the status LED in that #RRGGBBAA colour.
 */
export function show(elements: Element[], led?: string): void {
  pending = { kind: "frame", elements, led };
  if (!busy) void flush();
}

/** Clears everything the app drew; resolves when done. Call on quit. */
export function clearAll(): Promise<void> {
  pending = { kind: "clear" };
  if (!busy) return flush();
  return new Promise((resolve) => {
    const wait = () => (busy ? setTimeout(wait, 20) : resolve());
    wait();
  });
}

async function flush(): Promise<void> {
  busy = true;
  try {
    while (pending) {
      const job = pending;
      pending = null;
      try {
        if (job.kind === "clear") {
          await device.DisplayClear({ application_name: APP });
          drawn = new Set();
          continue;
        }
        const ids = new Set(job.elements.map((e) => e.id));
        const stale = [...drawn].filter((id) => !ids.has(id));
        if (stale.length > 0) await device.DisplayClear({ application_name: APP, element_ids: stale });
        await device.DisplayDraw({
          application_name: APP,
          priority: 50,
          elements: job.elements,
          ...(job.led ? { led_notification_color: job.led } : {}),
        });
        drawn = ids;
      } catch (err) {
        console.error(`${APP}: display: ${err instanceof Error ? err.message : String(err)}`);
      }
    }
  } finally {
    busy = false;
  }
}
