// Primitives 01 solution: Fill box

import { clamp, fillBox, type Direction } from "./fill-box";
import { bindInput, isHold, isTap } from "./lib/input";
import { clearAll, show } from "./lib/screen";

const MAX = 40;

function main(): void {
  let value = 20;
  let flipped = false;
  let segmented = false;

  const draw = () => {
    const across: Direction = flipped ? "left" : "right";
    const upDown: Direction = flipped ? "down" : "up";
    show([
      ...fillBox({ id: "wide", x: 0, y: 4, width: 42, height: 8, value, max: MAX, direction: across, radius: 2, segments: segmented ? 5 : 1 }),
      { id: "label", type: "text", x: 52, y: 4, align: "top_mid", text: String(value), font: "small", color: "#FFFFFFFF" },
      ...fillBox({ id: "tall", x: 62, y: 0, width: 10, height: 16, value, max: MAX, direction: upDown, color: "#40A0FFFF" }),
    ]);
  };
  draw();

  const input = bindInput((event) => {
    if (event.key === "encoder") {
      value = clamp(value + event.delta, 0, MAX); // TODO 5
    } else if (isTap(event, "ok")) {
      value = value === MAX ? 0 : MAX;
    } else if (isHold(event, "ok")) {
      segmented = !segmented; // stretch: hold OK to switch the wide box to 5 segments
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
