// An input stack: lets several parts of an app take turns with the controls. Provided.
//
// The bar allows one input listener per app. InputStack is that one listener, and passes each event
// to whichever handler was pushed last. A prompt pushes its handler while it's open and pops it when
// it closes, and the screen underneath gets the controls back.

export type InputHandler = (event: BusyInputEvent) => void;

export class InputStack {
  private readonly handlers: InputHandler[] = [];
  private readonly unbind: BusyUnbind;
  private stopped = false;

  constructor() {
    this.unbind = listen("input", (event) => {
      if (this.stopped) return;
      this.handlers[this.handlers.length - 1]?.(event);
    });
  }

  /** Puts `handler` on top: it gets every event until the returned function removes it again. */
  push(handler: InputHandler): () => void {
    this.handlers.push(handler);
    return () => {
      const at = this.handlers.lastIndexOf(handler);
      if (at !== -1) this.handlers.splice(at, 1);
    };
  }

  /**
   * Releases the input listener so the app can exit. Run your own cleanup first
   * (clear timers, clear the screen); the app exits once nothing else is pending.
   */
  quit(): void {
    if (this.stopped) return;
    this.stopped = true;
    // Never unbind the last handle from inside its own callback: the app would stop mid-callback.
    setTimeout(this.unbind, 0);
  }
}

/** A normal tap of `ok`, `start` or `back`. */
export function isTap(event: BusyInputEvent, key: "ok" | "start" | "back"): boolean {
  return event.key === key && event.action === "short";
}

/** A hold of `ok` or `start`. Holding `back` is reserved by the firmware to force-quit the app. */
export function isHold(event: BusyInputEvent, key: "ok" | "start"): boolean {
  return event.key === key && event.action === "long";
}
