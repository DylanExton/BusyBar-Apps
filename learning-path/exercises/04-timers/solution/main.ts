// Exercise 04 solution: Timers and the app lifecycle

import type { TextElement } from "@busy-app/busy-lib";
import { device } from "./lib/device";
import manifest from "./appmeta/manifest.json";

const APP = manifest.id;
const RUN_FOR_MS = 60000;

function twoDigits(n: number): string {
  return String(n).padStart(2, "0");
}

// TODO 2
function formatTime(date: Date): string {
  return `${twoDigits(date.getHours())}:${twoDigits(date.getMinutes())}:${twoDigits(date.getSeconds())}`;
}

// Stretch: "Up 1m 05s" past a minute.
function formatElapsed(seconds: number): string {
  if (seconds < 60) return `Up ${seconds}s`;
  return `Up ${Math.floor(seconds / 60)}m ${twoDigits(seconds % 60)}s`;
}

function frame(seconds: number): TextElement[] {
  return [
    { id: "elapsed", type: "text", x: 0, y: 0, text: formatElapsed(seconds), font: "small", color: "#F08000FF" },
    { id: "clock", type: "text", x: 0, y: 8, text: formatTime(new Date()), font: "small", color: "#FFFFFFFF" },
  ];
}

function main(): void {
  let seconds = 0;
  device.DisplayDraw({ application_name: APP, elements: frame(seconds) });

  const ticker = setInterval(() => {
    seconds = seconds + 1; // TODO 1 (also written seconds += 1 or seconds++)
    device.DisplayDraw({ application_name: APP, elements: frame(seconds) });
  }, 1000);

  // TODO 3
  setTimeout(() => {
    clearInterval(ticker);
    device.DisplayClear({ application_name: APP });
  }, RUN_FOR_MS);
}

main();
