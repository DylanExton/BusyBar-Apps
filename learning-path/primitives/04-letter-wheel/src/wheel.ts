// A letter wheel: one character in a box, picked from a list by turning the encoder.
// After the last character it goes back to the first, like the wheels of a combination lock.
// This file holds three small primitives. main.ts uses them to build the lock.

import type { Element } from "./lib/screen";

// TODO 1: every character from `first` to `last`, as one string: alphabet("A", "E") → "ABCDE".
// Characters are numbers underneath: "A".charCodeAt(0) is 65, "B" is 66... and
// String.fromCharCode(66) turns 66 back into "B". Loop from one code to the other, adding each one.
export function alphabet(first: string, last: string): string {
  return "";
}

// TODO 2: keep `index` between 0 and length - 1 by wrapping round, in both directions:
//   wrap(26, 26) → 0     wrap(27, 26) → 1     wrap(-1, 26) → 25     wrap(-27, 26) → 25
// `%` alone isn't enough: -1 % 26 is -1. ((index % length) + length) % length works for any index.
export function wrap(index: number, length: number): number {
  return index;
}

export interface WheelOptions {
  /** Prefix for the element ids. */
  id: string;
  x: number;
  y?: number;
  /** The characters the wheel goes through, e.g. alphabet("A", "Z"). */
  chars: string;
  /** Which character is showing. Any number: it's wrapped, so -1 is the last one. */
  index: number;
  focused: boolean;
  color?: string;
}

export const WHEEL_WIDTH = 12;

export function letterWheel(options: WheelOptions): Element[] {
  const { id, x, y = 0, chars, index, focused, color = "#FFFFFFFF" } = options;

  // TODO 3: the character to show: chars[...] at the wrapped index.
  const char = "?";

  return [
    {
      id: `${id}-box`,
      type: "rectangle",
      x,
      y,
      width: WHEEL_WIDTH,
      height: 16,
      border_color: focused ? "#F08000FF" : "#FFFFFF30",
      border_width: 1,
      radius: 2,
    },
    { id: `${id}-char`, type: "text", x: x + WHEEL_WIDTH / 2, y: y + 8, align: "center", text: char, font: "normal", color },
  ];
}
