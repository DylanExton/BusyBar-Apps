import type { TextElement } from "@busy-app/busy-lib";
import { device } from "@shared/device";
import { APP, report } from "./app";

export type Frame = TextElement[];

type Job = { kind: "frame"; frame: Frame } | { kind: "clear" };

let drawn = new Set<string>();
let pending: Job | null = null;
let busy = false;

/**
 * Queues a frame. At most one display request is in flight; a newer frame replaces one still waiting.
 * Elements from the previous frame that are missing from this one are cleared first.
 */
export function show(frame: Frame): void {
  pending = { kind: "frame", frame };
  if (!busy) void flush();
}

/** Clears everything the app drew; resolves once the request has settled. */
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
        const ids = new Set(job.frame.map((e) => e.id));
        const stale = [...drawn].filter((id) => !ids.has(id));
        if (stale.length > 0) await device.DisplayClear({ application_name: APP, element_ids: stale });
        await device.DisplayDraw({ application_name: APP, priority: 50, elements: job.frame });
        drawn = ids;
      } catch (err) {
        report(err);
      }
    }
  } finally {
    busy = false;
  }
}
