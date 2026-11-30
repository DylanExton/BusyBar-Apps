// Primitives 02 solution: Acceleration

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
      // TODO 4
      const step = accelerate ? accel(event.delta) : event.delta;
      lastStep = Math.abs(step);
      // Stretch: snap to the step size while accelerating, so fast turns land on round numbers.
      const next = clamp(value + step, 0, MAX);
      value = lastStep > 1 ? Math.round(next / lastStep) * lastStep : next;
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
