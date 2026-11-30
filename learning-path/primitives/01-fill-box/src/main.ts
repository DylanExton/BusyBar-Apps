// Primitives 01: Fill box
// Two boxes drawn by the same fillBox() function, both filled by turning the encoder.
//
//   +----------------------------------------+         +--------+
//   |████████████████████                    |   20    |        |
//   +----------------------------------------+         |████████|
//                                                      +--------+
//   turn        fill or empty, one pixel per click
//   tap OK      empty / full
//   tap Start   flip the directions (right <-> left, up <-> down)
//   tap Back    quit

import { clamp, fillBox, type Direction } from "./fill-box";
import { bindInput, isTap } from "./lib/input";
import { clearAll, show } from "./lib/screen";

// The wide box's inside is 40 pixels, so with MAX = 40 one click is one pixel.
// The tall box's inside is only 14 pixels: watch how it rounds.
const MAX = 40;

function main(): void {
  let value = 20;
  let flipped = false;

  const draw = () => {
    const across: Direction = flipped ? "left" : "right";
    const upDown: Direction = flipped ? "down" : "up";
    show([
      ...fillBox({ id: "wide", x: 0, y: 4, width: 42, height: 8, value, max: MAX, direction: across }),
      { id: "label", type: "text", x: 52, y: 4, align: "top_mid", text: String(value), font: "small", color: "#FFFFFFFF" },
      ...fillBox({ id: "tall", x: 62, y: 0, width: 10, height: 16, value, max: MAX, direction: upDown, color: "#40A0FFFF" }),
    ]);
  };
  draw();

  const input = bindInput((event) => {
    if (event.key === "encoder") {
      // TODO 5: change `value` by event.delta, kept between 0 and MAX with clamp().
    } else if (isTap(event, "ok")) {
      value = value === MAX ? 0 : MAX;
    } else if (isTap(event, "start")) {
      flipped = !flipped;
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
// - Add a `radius` option and pass it to both rectangles.
// - Add a `segments` option: draw the fill as that many separate cells with a 1 pixel gap, like a
//   battery icon. A segment is lit when value has reached its share of max.
