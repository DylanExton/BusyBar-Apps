// Primitives 01 solution: the fill box, with both stretch goals (radius and segments).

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
  direction?: Direction;
  color?: string;
  borderColor?: string;
  /** Stretch: rounded corners. */
  radius?: number;
  /** Stretch: draw the fill as this many separate cells, like a battery icon. */
  segments?: number;
}

// TODO 1
export function clamp(value: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, value));
}

/** Where a fill of `filled` pixels sits inside the box, for each direction. */
function fillRect(
  direction: Direction,
  inner: { x: number; y: number; width: number; height: number },
  start: number,
  filled: number,
): { x: number; y: number; width: number; height: number } {
  // TODO 4. `start` is how far from the starting edge this piece begins (0 without segments).
  switch (direction) {
    case "right":
      return { x: inner.x + start, y: inner.y, width: filled, height: inner.height };
    case "left":
      return { x: inner.x + inner.width - start - filled, y: inner.y, width: filled, height: inner.height };
    case "up":
      return { x: inner.x, y: inner.y + inner.height - start - filled, width: inner.width, height: filled };
    case "down":
      return { x: inner.x, y: inner.y + start, width: inner.width, height: filled };
  }
}

export function fillBox(options: FillBoxOptions): Element[] {
  const {
    id,
    x,
    y,
    width,
    height,
    value,
    max,
    direction = "right",
    color = "#F08000FF",
    borderColor = "#FFFFFF80",
    radius = 0,
    segments = 1,
  } = options;

  const outline: Element = {
    id: `${id}-outline`,
    type: "rectangle",
    x,
    y,
    width,
    height,
    border_color: borderColor,
    border_width: 1,
    radius,
  };

  const inner = { x: x + 1, y: y + 1, width: width - 2, height: height - 2 };

  // TODO 2
  const horizontal = direction === "right" || direction === "left";
  const length = horizontal ? inner.width : inner.height;

  // TODO 3
  const filled = clamp(Math.round((length * value) / max), 0, length);

  const piece = (suffix: string, start: number, size: number): Element => ({
    id: `${id}-${suffix}`,
    type: "rectangle",
    ...fillRect(direction, inner, start, size),
    fill: "solid",
    fill_colors: [color],
    border_width: 0,
    radius: Math.max(0, radius - 1),
  });

  if (segments <= 1) {
    if (filled === 0) return [outline];
    return [outline, piece("fill", 0, filled)];
  }

  // Stretch: `segments` cells with a 1 pixel gap between them. Each cell is lit once value has
  // reached its share of max. Leftover pixels from the division go to the last cell.
  const gap = 1;
  const cell = Math.floor((length - gap * (segments - 1)) / segments);
  const elements: Element[] = [outline];
  for (let i = 0; i < segments; i++) {
    if (value < (max * (i + 1)) / segments) break;
    const start = i * (cell + gap);
    const size = i === segments - 1 ? length - start : cell;
    elements.push(piece(`seg${i}`, start, size));
  }
  return elements;
}
