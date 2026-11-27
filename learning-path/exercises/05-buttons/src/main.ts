// Exercise 05: Buttons
// Shows which control you used last and counts OK taps. Back closes the app.
//
// New helper: show() from src/lib/screen.ts. You give it everything that should be on screen;
// it sends one request at a time and removes elements you stopped drawing. From now on we use it
// instead of calling device.DisplayDraw directly: with buttons, updates can arrive quickly.

import { clearAll, show } from "./lib/screen";

const WHITE = "#FFFFFFFF";
const GREEN = "#20FF20FF";

function main(): void {
  let last = "Press a button";
  let okTaps = 0;
  let stopped = false; // becomes true once we're quitting

  // An "arrow function" stored in a constant: call it with draw().
  const draw = () => {
    show([
      { id: "last", type: "text", x: 0, y: 0, width: 56, text: last, font: "small", color: WHITE },
      { id: "taps", type: "text", x: 72, y: 0, align: "top_right", text: String(okTaps), font: "small", color: GREEN },
      { id: "help", type: "text", x: 0, y: 8, text: "Back quits", font: "small", color: "#FFFFFF60" },
    ]);
  };
  draw();

  // listen() calls our function for every button press or encoder turn.
  // It returns another function, `unbind`, that stops listening.
  // Listening also keeps the app open, so no setTimeout is needed this time.
  const unbind = listen("input", (event) => {
    // One tap sends several events (press, short, release). Once we've started quitting,
    // ignore the rest, or they would draw again on the screen we just cleared.
    if (stopped) return;

    // `event.key` is which control: "ok", "start", "back" or "encoder".
    // `event.action` is what happened: "press", "release", "short" (a tap), "long" (a hold)...

    // TODO 1: show what happened, e.g. "ok short". Set `last` to the key and action joined by a space,
    //         using a template string: `${event.key} ${event.action}`

    // TODO 2: count OK taps. `===` checks if two things are equal; `&&` means "and".
    //   if (event.key === "ok" && event.action === "short") {
    //     okTaps = okTaps + 1;
    //   }

    // TODO 3: when Back is tapped, clear the screen and stop listening so the app closes.
    //   if (event.key === "back" && event.action === "short") {
    //     stopped = true;
    //     clearAll();
    //     setTimeout(unbind, 0);
    //     return;   // leave the function now: don't redraw after clearing
    //   }
    // Why setTimeout(unbind, 0) and not unbind()? Unbinding is the last thing keeping the app open,
    // and the bar would close it while this function is still running. setTimeout(..., 0) means
    // "right after this function finishes".

    draw();
  });
}

main();

// STRETCH
// - Notice one tap gives three events: press, short, release. Which would you react to, and why?
// - Hold OK: what sequence of events do you get? Count holds separately.
