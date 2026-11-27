// Exercise 06: The encoder
// A big number you change by turning the encoder (the wheel). It stays between 0 and 99.
//   turn        change the number
//   tap OK      reset to 0
//   hold OK     add 10
//   tap Start   switch colour
//   tap Back    quit

import { clearAll, show } from "./lib/screen";

const MIN = 0;
const MAX = 99;
// A list of colours. COLORS[0] is the first, COLORS[1] the second...
const COLORS = ["#F08000FF", "#20FF20FF", "#40A0FFFF"];

// TODO 1: return `value`, but never below `min` or above `max`.
// Math.max(a, b) gives the bigger number, Math.min(a, b) the smaller. So:
//   clamp(120, 0, 99) → 99     clamp(-3, 0, 99) → 0     clamp(42, 0, 99) → 42
function clamp(value: number, min: number, max: number): number {
  return value;
}

function main(): void {
  let count = 0;
  let colorIndex = 0;

  const draw = () => {
    show([
      { id: "count", type: "text", x: 36, y: 8, align: "center", text: String(count), font: "large", color: COLORS[colorIndex] },
    ]);
  };
  draw();

  let stopped = false;
  const unbind = listen("input", (event) => {
    if (stopped) return; // ignore events that arrive after quitting
    if (event.key === "encoder") {
      // event.delta is +1 for one click clockwise, -1 for anticlockwise.
      // TODO 2: change `count` by event.delta, kept between MIN and MAX with clamp().
    } else if (event.key === "ok" && event.action === "short") {
      // TODO 3: reset count to 0.
    } else if (event.key === "ok" && event.action === "long") {
      // TODO 4: add 10 (still clamped).
    } else if (event.key === "start" && event.action === "short") {
      // TODO 5: move to the next colour. After the last one, go back to the first.
      // The % operator gives the remainder of a division: (2 + 1) % 3 is 0. That wraps around.
      //   colorIndex = (colorIndex + 1) % COLORS.length;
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

// STRETCH
// - Show the number in red when it reaches MAX.
// - Make holding Start count down continuously: "repeat" events keep arriving while a button is held.
