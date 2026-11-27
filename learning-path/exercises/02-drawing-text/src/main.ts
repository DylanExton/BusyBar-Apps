// Exercise 02: Drawing text
// The screen is 72 pixels wide and 16 tall. Two rows of the "small" font fit: one at y 0, one at y 8.
// This starter draws one line. Complete the TODOs to fill the screen.

import { device } from "./lib/device";
import manifest from "./appmeta/manifest.json";

const APP = manifest.id;
const SHOW_FOR_MS = 30000;

const ORANGE = "#F08000FF";
const WHITE = "#FFFFFFFF";
const GREY = "#FFFFFF80"; // white at half opacity

function main(): void {
  device.DisplayDraw({
    application_name: APP,
    // `elements` is a list (an "array"): items between [ ], separated by commas.
    elements: [
      // Top row, left. With no `align`, (x, y) is the text's top-left corner.
      { id: "title", type: "text", x: 0, y: 0, text: "BUSY BAR", font: "small", color: ORANGE },

      // TODO 1: add a second element at the top right that says "v1" in GREY.
      //         Use x: 72 and align: "top_right", so the text ends at the right edge.
      //         Remember: every element needs its own id.

      // TODO 2: add a third element on the bottom row (y: 8) that says
      //         "Learning to draw text on a 72x16 screen" in WHITE.
      //         It's too long to fit, so give it width: 72 and scroll_rate: 900
      //         (pixels per minute) and it will scroll across.
    ],
  });

  setTimeout(() => {}, SHOW_FOR_MS);
}

main();

// STRETCH
// - Add scroll_start_delay: 2000 (milliseconds) so the bottom line waits before scrolling.
// - Make the title "bold". Does it still fit next to "v1"?
