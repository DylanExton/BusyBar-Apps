// Input binding with a safe quit. Copy to src/lib/input.ts.

export type InputHandler = (event: BusyInputEvent) => void;

export interface InputBinding {
  /**
   * Releases the input listener so the app can exit. Run your own cleanup first
   * (clear timers, clear the screen); the app exits once nothing else is pending.
   */
  quit(): void;
}

/**
 * Attaches the app's single input handler (`listen` throws if one is already attached).
 * After `quit()`, further events are ignored.
 */
export function bindInput(handler: InputHandler): InputBinding {
  let stopped = false;
  const unbind = listen("input", (event) => {
    if (!stopped) handler(event);
  });
  return {
    quit() {
      if (stopped) return;
      stopped = true;
      // Never unbind the last handle from inside its own callback: the app would stop mid-callback.
      setTimeout(unbind, 0);
    },
  };
}

/** A normal tap of `ok`, `start` or `back`. Prefer this over `press`, which fires before the gesture completes. */
export function isTap(event: BusyInputEvent, key: "ok" | "start" | "back"): boolean {
  return event.key === key && event.action === "short";
}

/** A hold of `ok` or `start`. Holding `back` is reserved by the firmware to force-quit the app. */
export function isHold(event: BusyInputEvent, key: "ok" | "start"): boolean {
  return event.key === key && event.action === "long";
}

/** +1 / -1 for an encoder click, 0 for anything else. */
export function encoderDelta(event: BusyInputEvent): number {
  return event.key === "encoder" ? event.delta : 0;
}
