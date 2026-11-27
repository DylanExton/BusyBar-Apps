// Exercise 04: Timers and the app lifecycle
// A clock: the top row counts seconds since the app started, the bottom row shows the time.
// After 60 seconds the app tidies up and closes itself.
//
// Key idea: the bar keeps an app open only while it has something pending (a timer, a
// button listener, or a network request). When nothing is left, the app closes.

import type { TextElement } from "@busy-app/busy-lib";
import { device } from "./lib/device";
import manifest from "./appmeta/manifest.json";

const APP = manifest.id;
const RUN_FOR_MS = 60000;

// Turns a number into two digits: 7 → "07". padStart adds "0" in front until the text is 2 long.
function twoDigits(n: number): string {
  return String(n).padStart(2, "0");
}

// TODO 2: return the time as "HH:MM:SS".
// `new Date()` is right now. date.getHours(), date.getMinutes() and date.getSeconds() give numbers.
function formatTime(date: Date): string {
  return "--:--:--";
}

function frame(seconds: number): TextElement[] {
  return [
    { id: "elapsed", type: "text", x: 0, y: 0, text: `Up ${seconds}s`, font: "small", color: "#F08000FF" },
    { id: "clock", type: "text", x: 0, y: 8, text: formatTime(new Date()), font: "small", color: "#FFFFFFFF" },
  ];
}

function main(): void {
  let seconds = 0;
  device.DisplayDraw({ application_name: APP, elements: frame(seconds) });

  // setInterval runs the function again and again, every 1000 ms, until it's cleared.
  // It hands back an id we can use to stop it.
  const ticker = setInterval(() => {
    // TODO 1: add 1 to `seconds`, so the top row counts up.

    device.DisplayDraw({ application_name: APP, elements: frame(seconds) });
  }, 1000);

  // TODO 3: after RUN_FOR_MS, stop the clock and clear the screen, so the app can close:
  //   setTimeout(() => {
  //     clearInterval(ticker);                                // stop the repeating timer
  //     device.DisplayClear({ application_name: APP });       // remove what we drew
  //   }, RUN_FOR_MS);
  // Without this, the interval keeps the app open forever (hold Back to force-quit it).
}

main();

// STRETCH
// - Show "Up 1m 05s" once past a minute. Math.floor(seconds / 60) gives minutes, seconds % 60 the rest.
// - Make the clock's colon blink: use " " instead of ":" on odd seconds (seconds % 2 === 1).
