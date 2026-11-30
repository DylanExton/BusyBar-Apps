// Primitives 05 solution: the letter strip, with the "dimmer further out" stretch goal.

import type { Element } from "./lib/screen";
import { wrap } from "./lib/wheel";

/** Pixels per letter. The widest small-font letters (m, w) are 6 pixels, so 8 leaves a gap. */
export const SLOT = 8;
/** Letters on screen: 9 × 8 = 72, the full width. An odd number, so there's a middle. */
export const VISIBLE = 9;

/** Opacity by distance from the middle: next to it, then two, three and four slots away. */
const FADE = ["", "C0", "A0", "70", "50"];

export interface StripOptions {
  /** Prefix for the element ids. */
  id: string;
  /** Top of the strip. It's one row of the small font: 8 pixels. */
  y?: number;
  chars: string;
  /** The selected character. */
  index: number;
  /** True: after the last character comes the first again. False: the ends are empty. */
  wrapAround?: boolean;
  /** #RRGGBB: the fade adds the opacity. */
  color?: string;
  highlight?: string;
}

export function letterStrip(options: StripOptions): Element[] {
  const { id, y = 8, chars, index, wrapAround = true, color = "#FFFFFF", highlight = "#F08000FF" } = options;
  const centre = Math.floor(VISIBLE / 2);

  const elements: Element[] = [
    // TODO 2
    { id: `${id}-box`, type: "rectangle", x: centre * SLOT, y, width: SLOT, height: 8, fill: "solid", fill_colors: [highlight], border_width: 0, radius: 1, z_index: 0 },
  ];

  for (let slot = 0; slot < VISIBLE; slot++) {
    // TODO 1 and 3
    const unwrapped = index + (slot - centre);
    if (!wrapAround && (unwrapped < 0 || unwrapped >= chars.length)) continue;
    const charIndex = wrap(unwrapped, chars.length);

    const distance = Math.abs(slot - centre);
    elements.push({
      id: `${id}-${slot}`,
      type: "text",
      x: slot * SLOT + SLOT / 2,
      y,
      align: "top_mid",
      text: chars[charIndex],
      font: "small",
      color: distance === 0 ? "#000000FF" : `${color}${FADE[distance]}`,
      z_index: 1,
    });
  }
  return elements;
}
