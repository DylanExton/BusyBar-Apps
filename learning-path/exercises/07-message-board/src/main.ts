// Exercise 07: Arrays and a message board
// A list of messages you flip through with the encoder. Start toggles automatic cycling.
//   turn        previous / next message (wraps around)
//   tap Start   auto-cycle on/off (every 3 seconds)
//   tap Back    quit

import { clearAll, show } from "./lib/screen";

const CYCLE_MS = 3000;

// An array of strings. Add your own!
const MESSAGES = ["In a meeting", "Back in 5 minutes", "Focus time, no interruptions", "Free to chat", "Out for lunch"];

function main(): void {
  let index = 0; // which message is showing: 0 is the first
  // The timer for auto-cycling, or `undefined` when it isn't running.
  // `number | undefined` means "a number, or nothing".
  let cycleTimer: number | undefined = undefined;

  const draw = () => {
    const auto = cycleTimer !== undefined; // `!==` means "is not equal to"
    show([
      // TODO 1: show the position like "2/5". Messages are numbered from 1 for people, from 0 for the code.
      { id: "pos", type: "text", x: 0, y: 0, text: "?/?", font: "small", color: "#FFFFFF80" },
      { id: "auto", type: "text", x: 72, y: 0, align: "top_right", text: auto ? "AUTO" : "", font: "small", color: "#20FF20FF" },
      // TODO 2: show the current message instead of "...". MESSAGES[index] gets the item at `index`.
      { id: "msg", type: "text", x: 0, y: 8, width: 72, text: "...", font: "small", color: "#F08000FF", scroll_rate: 900 },
    ]);
  };

  // TODO 3: move `index` by `step` (+1 or -1), wrapping around at both ends, then redraw.
  // Going forward from the last message should show the first; going back from the first, the last.
  // Hint: (index + step + MESSAGES.length) % MESSAGES.length. Adding the length first keeps it from going negative.
  const move = (step: number) => {
    draw();
  };

  const toggleAuto = () => {
    if (cycleTimer === undefined) {
      // TODO 4: start cycling: cycleTimer = setInterval(() => move(1), CYCLE_MS);
    } else {
      // TODO 5: stop cycling: clearInterval(cycleTimer), then set cycleTimer back to undefined.
    }
    draw();
  };

  draw();

  let stopped = false;
  const unbind = listen("input", (event) => {
    if (stopped) return; // ignore events that arrive after quitting
    if (event.key === "encoder") move(event.delta);
    else if (event.key === "start" && event.action === "short") toggleAuto();
    else if (event.key === "back" && event.action === "short") {
      // TODO 6: an interval would keep the app open after Back. Stop it here too.
      stopped = true;
      clearAll();
      setTimeout(unbind, 0);
    }
  });
}

main();

// STRETCH
// - Turning the encoder while auto-cycling restarts the 3 seconds, so you get time to read.
//   (Stop the interval and start it again inside move.)
// - Hold OK to jump back to the first message.
