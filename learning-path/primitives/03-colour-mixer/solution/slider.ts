// Primitives 03 solution: the slider.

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

export class Slider implements Widget {
  value: number;
  private readonly options: SliderOptions;
  private readonly accel: Accelerator = createAccelerator();

  constructor(options: SliderOptions) {
    this.options = options;
    this.value = options.value ?? 0;
  }

  // TODO 1
  handle(event: BusyInputEvent): boolean {
    if (event.key !== "encoder") return false;
    this.value = clamp(this.value + this.accel(event.delta), 0, this.options.max);
    return true;
  }

  // TODO 2
  render(focused: boolean): Element[] {
    return fillBox({
      ...this.options,
      value: this.value,
      borderColor: focused ? FOCUSED_BORDER : UNFOCUSED_BORDER,
    });
  }
}
