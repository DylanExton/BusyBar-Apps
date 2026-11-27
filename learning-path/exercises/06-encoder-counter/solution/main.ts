// Exercise 06 solution: The encoder

import { clearAll, show } from "./lib/screen";

const MIN = 0;
const MAX = 99;
const COLORS = ["#F08000FF", "#20FF20FF", "#40A0FFFF"];
const RED = "#FF2020FF";

// TODO 1
function clamp(value: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, value));
}

function main(): void {
  let count = 0;
  let colorIndex = 0;

  const draw = () => {
    // Stretch: red at the maximum. `condition ? a : b` picks a when true, b when false.
    const color = count === MAX ? RED : COLORS[colorIndex];
    show([{ id: "count", type: "text", x: 36, y: 8, align: "center", text: String(count), font: "large", color }]);
  };
  draw();

  let stopped = false;
  const unbind = listen("input", (event) => {
    if (stopped) return; // ignore events that arrive after quitting
    if (event.key === "encoder") {
      count = clamp(count + event.delta, MIN, MAX); // TODO 2
    } else if (event.key === "ok" && event.action === "short") {
      count = 0; // TODO 3
    } else if (event.key === "ok" && event.action === "long") {
      count = clamp(count + 10, MIN, MAX); // TODO 4
    } else if (event.key === "start" && event.action === "short") {
      colorIndex = (colorIndex + 1) % COLORS.length; // TODO 5
    } else if (event.key === "start" && (event.action === "long" || event.action === "repeat")) {
      count = clamp(count - 1, MIN, MAX); // stretch: hold Start to count down
    } else if (event.key === "back" && event.action === "short") {
      stopped = true;
      clearAll();
      setTimeout(unbind, 0);
      return;
    }
    draw();
  });
}

main();
