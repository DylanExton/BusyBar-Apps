// Primitives 05: Letter strip
// Pick letters from a scrolling a-z strip. The ones you pick appear on the top row.
//
//   busy                         2/26
//     w   x   y   z  [a]  b   c   d   e
//
//   turn        slide the strip
//   tap OK      pick the letter in the box
//   tap Start   wrap round at the ends on / off (once you've done TODO 3)
//   tap Back    quit

import { bindInput, isTap } from "./lib/input";
import { clearAll, show } from "./lib/screen";
import { alphabet, wrap } from "./lib/wheel";
import { letterStrip } from "./strip";

const LETTERS = alphabet("a", "z");

function main(): void {
  let index = 0;
  let picked = "";
  let wrapAround = true;

  const draw = () => {
    show([
      // Only the last 8 letters picked fit next to the counter. slice(-8) is "the last 8".
      { id: "picked", type: "text", x: 0, y: 0, text: picked.slice(-8), font: "small", color: "#FFFFFFFF" },
      { id: "count", type: "text", x: 72, y: 0, align: "top_right", text: `${index + 1}/${LETTERS.length}`, font: "small", color: "#FFFFFF80" },
      ...letterStrip({ id: "strip", chars: LETTERS, index, wrapAround }),
    ]);
  };
  draw();

  const input = bindInput((event) => {
    if (event.key === "encoder") {
      // With wrapping, z → a. Without it the strip stops at the ends.
      index = wrapAround ? wrap(index + event.delta, LETTERS.length) : Math.max(0, Math.min(LETTERS.length - 1, index + event.delta));
    } else if (isTap(event, "ok")) {
      // TODO 4: add the selected letter to `picked`.
    } else if (isTap(event, "start")) {
      wrapAround = !wrapAround;
    } else if (isTap(event, "back")) {
      clearAll();
      input.quit();
      return;
    }
    draw();
  });
}

main();

// STRETCH
// - Slots that are further from the middle get dimmer: work out the colour from
//   Math.abs(slot - centre) in strip.ts.
// - Use the accelerator from P02 (copy accel.ts into src/lib/) for a strip with 95 characters:
//   every printable character, alphabet(" ", "~").
