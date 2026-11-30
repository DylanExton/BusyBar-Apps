// A slider: a fill box (P01) that the encoder moves, with acceleration (P02).
// Unlike fillBox(), a Slider remembers its own value. It's an object with state and behaviour,
// so it's written as a class.

import { createAccelerator, type Accelerator } from "./lib/accel";
import { clamp, fillBox, type Direction } from "./lib/fill-box";
import type { Element } from "./lib/screen";
import type { Widget } from "./lib/widget";

const FOCUSED_BORDER = "#FFFFFFFF";
const UNFOCUSED_BORDER = "#FFFFFF30";

export interface SliderOptions {
  id: string;
  x: number;
  y: number;
  width: number;
  height: number;
  max: number;
  value?: number;
  direction?: Direction;
  color?: string;
}

// `implements Widget` promises TypeScript that Slider has handle() and render() exactly as the
// Widget interface describes. Leave one out, or get a type wrong, and it's underlined.
export class Slider implements Widget {
  value: number;
  private readonly options: SliderOptions;
  // Each slider gets its own accelerator, so turning one fast doesn't speed up the next.
  private readonly accel: Accelerator = createAccelerator();

  constructor(options: SliderOptions) {
    this.options = options;
    this.value = options.value ?? 0; // `??` uses 0 when options.value is missing
  }

  handle(event: BusyInputEvent): boolean {
    // TODO 1: for an encoder event, move this.value by this.accel(event.delta), kept between 0 and
    // this.options.max with clamp(), and return true. For anything else, return false.
    return false;
  }

  render(focused: boolean): Element[] {
    // TODO 2: return fillBox() with all of this.options, plus value: this.value, and
    // borderColor FOCUSED_BORDER or UNFOCUSED_BORDER depending on `focused`.
    // `{ ...this.options, value: this.value }` copies every option, then sets value.
    return [];
  }
}
