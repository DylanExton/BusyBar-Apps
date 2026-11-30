// A letter strip: the alphabet in a row across the screen, with the selected letter in a highlighted
// box in the middle. Turning the encoder slides the letters through the box.
//
//     w   x   y   z  [a]  b   c   d   e
//
// Only 9 letters fit, so the strip draws a *window* onto the alphabet: the selected letter and the
// four on each side. This file is the primitive. main.ts uses it to pick letters.

import type { Element } from "./lib/screen";
import { wrap } from "./lib/wheel";

/** Pixels per letter. The widest small-font letters (m, w) are 6 pixels, so 8 leaves a gap. */
export const SLOT = 8;
/** Letters on screen: 9 × 8 = 72, the full width. An odd number, so there's a middle. */
export const VISIBLE = 9;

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
  color?: string;
  highlight?: string;
}

export function letterStrip(options: StripOptions): Element[] {
  const { id, y = 8, chars, index, wrapAround = true, color = "#FFFFFF80", highlight = "#F08000FF" } = options;

  // The middle slot: slots are numbered 0 to 8, so it's 4.
  const centre = Math.floor(VISIBLE / 2);

  const elements: Element[] = [
    // TODO 2: the highlight box behind the middle slot: a rectangle at x = centre * SLOT, the strip's y,
    //   SLOT wide and 8 tall, fill "solid" with fill_colors [highlight], border_width 0 and radius 1.
    //   Give it id `${id}-box` and z_index 0, so the letters (z_index 1) are drawn on top.
  ];

  for (let slot = 0; slot < VISIBLE; slot++) {
    // TODO 1: which character goes in this slot? The middle slot shows chars[index], the slot to its
    // left index - 1, the one to its right index + 1... In general: index + (slot - centre).
    // That can be below 0 or past the end, so wrap() it.
    const charIndex = index;

    // TODO 3 (stretch): when wrapAround is false, leave out slots whose charIndex is before the start
    // or past the end: work out the index without wrap(), and `continue` (skip to the next slot)
    // when it's out of range.

    const selected = slot === centre;
    elements.push({
      // The id is the slot number, not the letter. Turning reuses the same 9 elements with new text,
      // so nothing has to be cleared.
      id: `${id}-${slot}`,
      type: "text",
      x: slot * SLOT + SLOT / 2,
      y,
      align: "top_mid",
      text: chars[charIndex],
      font: "small",
      // The selected letter is black: an unlit hole in the lit box, which reads well on the LEDs.
      color: selected ? "#000000FF" : color,
      z_index: 1,
    });
  }
  return elements;
}
