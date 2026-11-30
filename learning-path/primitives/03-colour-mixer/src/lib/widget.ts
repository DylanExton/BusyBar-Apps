// What every interactive primitive in this path looks like from the outside. Provided.

import type { Element } from "./screen";

export interface Widget {
  /**
   * Offers the widget an input event. Returns true if it used the event (and the screen should be
   * redrawn), false if the app should handle it instead.
   */
  handle(event: BusyInputEvent): boolean;
  /** The elements to draw. `focused` is true when this widget is the one getting the input. */
  render(focused: boolean): Element[];
}
