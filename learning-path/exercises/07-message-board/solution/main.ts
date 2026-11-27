// Exercise 07 solution: Arrays and a message board

import { clearAll, show } from "./lib/screen";

const CYCLE_MS = 3000;
const MESSAGES = ["In a meeting", "Back in 5 minutes", "Focus time, no interruptions", "Free to chat", "Out for lunch"];

function main(): void {
  let index = 0;
  let cycleTimer: number | undefined = undefined;

  const draw = () => {
    const auto = cycleTimer !== undefined;
    show([
      { id: "pos", type: "text", x: 0, y: 0, text: `${index + 1}/${MESSAGES.length}`, font: "small", color: "#FFFFFF80" }, // TODO 1
      { id: "auto", type: "text", x: 72, y: 0, align: "top_right", text: auto ? "AUTO" : "", font: "small", color: "#20FF20FF" },
      { id: "msg", type: "text", x: 0, y: 8, width: 72, text: MESSAGES[index], font: "small", color: "#F08000FF", scroll_rate: 900 }, // TODO 2
    ]);
  };

  const startCycling = () => {
    cycleTimer = setInterval(() => move(1, false), CYCLE_MS);
  };

  const stopCycling = () => {
    clearInterval(cycleTimer);
    cycleTimer = undefined;
  };

  // TODO 3. `byHand` is false when the interval moves, true when you turn the encoder.
  const move = (step: number, byHand: boolean) => {
    index = (index + step + MESSAGES.length) % MESSAGES.length;
    // Stretch: restart the countdown after a manual move.
    if (byHand && cycleTimer !== undefined) {
      stopCycling();
      startCycling();
    }
    draw();
  };

  const toggleAuto = () => {
    if (cycleTimer === undefined) startCycling(); // TODO 4
    else stopCycling(); // TODO 5
    draw();
  };

  draw();

  let stopped = false;
  const unbind = listen("input", (event) => {
    if (stopped) return; // ignore events that arrive after quitting
    if (event.key === "encoder") move(event.delta, true);
    else if (event.key === "start" && event.action === "short") toggleAuto();
    else if (event.key === "ok" && event.action === "long") move(-index, true); // stretch: back to the first
    else if (event.key === "back" && event.action === "short") {
      stopCycling(); // TODO 6
      stopped = true;
      clearAll();
      setTimeout(unbind, 0);
    }
  });
}

main();
