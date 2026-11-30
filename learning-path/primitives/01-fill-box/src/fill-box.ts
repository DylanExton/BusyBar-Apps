// A fill box: a rectangle outline that fills up as a value grows.
// This file is the primitive. main.ts is a small app that uses it.
//
// A primitive is a function that takes everything it needs as options and returns elements.
// It doesn't draw, listen for input or remember anything itself, so the same function can draw
// any number of boxes, anywhere, in any app.

import type { Element } from "./lib/screen";

/** Which way the fill grows: "right" starts at the left edge and grows towards the right. */
export type Direction = "right" | "left" | "up" | "down";

export interface FillBoxOptions {
  /** Prefix for the element ids, so several boxes can share a screen. */
  id: string;
  x: number;
  y: number;
  width: number;
  height: number;
  /** How full: 0 is empty, `max` is full. */
  value: number;
  max: number;
  /** The "?" makes these optional: leave them out and the defaults below are used. */
  direction?: Direction;
  color?: string;
  borderColor?: string;
}

// TODO 1: return `value`, but never below `min` or above `max` (you wrote this in exercise 06).
export function clamp(value: number, min: number, max: number): number {
  return value;
}

export function fillBox(options: FillBoxOptions): Element[] {
  // Destructuring: pull the options out into variables. `= "right"` is used when the option is missing.
  const { id, x, y, width, height, value, max, direction = "right", color = "#F08000FF", borderColor = "#FFFFFF80" } = options;

  const outline: Element = {
    id: `${id}-outline`,
    type: "rectangle",
    x,
    y,
    width,
    height,
    border_color: borderColor,
    border_width: 1,
  };

  // The inside of the box: 1 pixel in from each side, inside the border.
  const innerX = x + 1;
  const innerY = y + 1;
  const innerWidth = width - 2;
  const innerHeight = height - 2;

  // TODO 2: how many pixels can the fill grow to? Left/right fills grow across the width,
  // up/down fills grow across the height.
  const horizontal = direction === "right" || direction === "left";
  const length = innerWidth;

  // TODO 3: how many of those pixels are filled: `value` out of `max`, as a share of `length`,
  // rounded with Math.round() and clamped between 0 and `length` (so a value above max can't overflow).
  const filled = 0;

  // A rectangle can't be 0 pixels wide, so an empty box is just the outline. The display queue
  // clears the old "-fill" element because it's missing from the new frame.
  if (filled === 0) return [outline];

  // TODO 4: where the fill starts and how big it is, for each direction. "right" is done.
  //   "left"  is pinned to the right edge: it starts `filled` pixels before innerX + innerWidth
  //   "up"    is pinned to the bottom edge, and is `filled` pixels tall
  //   "down"  starts at the top, and is `filled` pixels tall
  let fillX = innerX;
  let fillY = innerY;
  let fillWidth = innerWidth;
  let fillHeight = innerHeight;
  switch (direction) {
    case "right":
      fillWidth = filled;
      break;
    case "left":
      break;
    case "up":
      break;
    case "down":
      break;
  }

  return [
    outline,
    {
      id: `${id}-fill`,
      type: "rectangle",
      x: fillX,
      y: fillY,
      width: fillWidth,
      height: fillHeight,
      fill: "solid",
      fill_colors: [color],
      border_width: 0,
    },
  ];
}
