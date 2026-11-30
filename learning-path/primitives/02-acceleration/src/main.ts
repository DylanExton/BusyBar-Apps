// Primitives 02: Acceleration
// A value from 0 to 1000, shown as a number and a fill box across the bottom.
// Turn slowly for single steps, quickly to move 10 at a time.
//
//   640                                      x10
//   +----------------------------------------------------------------------+
//   |█████████████████████████████████████████████                         |
//   +----------------------------------------------------------------------+
//
//   turn        change the value
//   tap OK      back to 0
//   tap Start   acceleration on / off, to compare
//   tap Back    quit

import { createAccelerator } from "./accel";
import { clamp, fillBox } from "./lib/fill-box";
import { bindInput, isTap } from "./lib/input";
import { clearAll, show } from "./lib/screen";

const MAX = 1000;

function main(): void {
  let value = 0;
  let accelerate = true;
  let lastStep = 1;
  const accel = createAccelerator();

  const draw = () => {
    show([
      { id: "value", type: "text", x: 0, y: 0, text: String(value), font: "small", color: "#FFFFFFFF" },
      { id: "step", type: "text", x: 72, y: 0, align: "top_right", text: accelerate ? `x${lastStep}` : "off", font: "small", color: "#FFFFFF80" },
      ...fillBox({ id: "bar", x: 0, y: 9, width: 72, height: 7, value, max: MAX }),
    ]);
  };
  draw();

  const input = bindInput((event) => {
    if (event.key === "encoder") {
      // TODO 4: when `accelerate` is on, move by accel(event.delta) instead of event.delta.
      // Save the size of the step in lastStep (without its sign: Math.abs(-10) is 10) so it's shown.
      const step = event.delta;
      value = clamp(value + step, 0, MAX);
    } else if (isTap(event, "ok")) {
      value = 0;
    } else if (isTap(event, "start")) {
      accelerate = !accelerate;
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
// - Ease off instead of snapping: when clicks slow down, drop one tier at a time rather than
//   straight back to 1.
// - Snap: while accelerating, round the value to the step size (630, 640...) so fast turns land on
//   round numbers.
