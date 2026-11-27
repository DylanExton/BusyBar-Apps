// Exercise 05 solution: Buttons

import { clearAll, show } from "./lib/screen";

const WHITE = "#FFFFFFFF";
const GREEN = "#20FF20FF";

function main(): void {
  let last = "Press a button";
  let okTaps = 0;
  let okHolds = 0;
  let stopped = false;

  const draw = () => {
    show([
      { id: "last", type: "text", x: 0, y: 0, width: 56, text: last, font: "small", color: WHITE },
      { id: "taps", type: "text", x: 72, y: 0, align: "top_right", text: String(okTaps), font: "small", color: GREEN },
      { id: "help", type: "text", x: 0, y: 8, text: `Holds: ${okHolds}`, font: "small", color: "#FFFFFF60" },
    ]);
  };
  draw();

  const unbind = listen("input", (event) => {
    if (stopped) return;

    // TODO 1
    last = `${event.key} ${event.action}`;

    // TODO 2: react to "short", which arrives once per tap, after the button is let go.
    // "press" would also fire at the start of a hold, so a hold would count as a tap too.
    if (event.key === "ok" && event.action === "short") {
      okTaps = okTaps + 1;
    }

    // Stretch: a hold is press → long → release.
    if (event.key === "ok" && event.action === "long") {
      okHolds = okHolds + 1;
    }

    // TODO 3
    if (event.key === "back" && event.action === "short") {
      stopped = true;
      clearAll();
      setTimeout(unbind, 0);
      return;
    }

    draw();
  });
}

main();
