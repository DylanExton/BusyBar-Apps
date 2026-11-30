// The letter wheel from P04: alphabet(), wrap() and letterWheel(). Provided.

import type { Element } from "./screen";

export function alphabet(first: string, last: string): string {
  let chars = "";
  for (let code = first.charCodeAt(0); code <= last.charCodeAt(0); code++) {
    chars += String.fromCharCode(code);
  }
  return chars;
}

export function wrap(index: number, length: number): number {
  return ((index % length) + length) % length;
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

  const char = chars[wrap(index, chars.length)];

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
