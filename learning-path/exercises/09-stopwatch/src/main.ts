// Exercise 09: Stopwatch (state machines)
// The app is always in exactly one "state", and buttons do different things in each:
//
//   state      tap Start       tap OK
//   idle       → running       -
//   running    → paused        record a lap
//   paused     → running       → idle (reset)
//
// Timing uses Date.now(): the current time in milliseconds. We note the time when the stopwatch
// starts and subtract. Counting timer ticks instead would drift: timers are never exactly on time.

import { clearAll, show } from "./lib/screen";

// A "type" lists the allowed values. TypeScript will complain about typos like "runing".
type State = "idle" | "running" | "paused";

const ORANGE = "#F08000FF";
const DIM = "#FFFFFF80";

function twoDigits(n: number): string {
  return String(n).padStart(2, "0");
}

// TODO 1: turn milliseconds into "m:ss.t" (minutes, seconds, tenths). For example:
//   0 → "0:00.0"      61234 → "1:01.2"      600000 → "10:00.0"
// Math.floor() rounds down. 1 minute = 60000 ms, 1 second = 1000 ms, a tenth = 100 ms.
function formatTime(ms: number): string {
  return "0:00.0";
}

function main(): void {
  let state: State = "idle";
  let startedAt = 0; //       Date.now() when the current run started
  let elapsedBefore = 0; //   time from earlier runs, before the last pause
  let lap = 0; //             how many laps recorded
  let lapText = ""; //        the last lap, e.g. "Lap 2 0:12.3"
  let ticker: number | undefined = undefined;
  let stopped = false;

  // TODO 2: return the total elapsed milliseconds.
  // While running it's elapsedBefore plus the time since startedAt; otherwise just elapsedBefore.
  const elapsed = (): number => {
    return elapsedBefore;
  };

  const draw = () => {
    const labels: Record<State, string> = { idle: "READY", running: "RUNNING", paused: "PAUSED" };
    show([
      { id: "state", type: "text", x: 0, y: 0, text: labels[state], font: "small", color: DIM },
      { id: "lap", type: "text", x: 72, y: 0, align: "top_right", text: lapText, font: "small", color: DIM },
      { id: "time", type: "text", x: 36, y: 8, align: "top_mid", text: formatTime(elapsed()), font: "small", color: ORANGE },
    ]);
  };

  const startRunning = () => {
    state = "running";
    startedAt = Date.now();
    // Redraw 10 times a second, but only while running: no timer is needed while paused.
    ticker = setInterval(draw, 100);
  };

  const pause = () => {
    // TODO 3: save the time so far into elapsedBefore (before changing state!),
    // set state to "paused", and stop the ticker with clearInterval.
  };

  const reset = () => {
    // TODO 4: back to "idle": elapsedBefore, lap and lapText all back to their starting values.
  };

  draw();

  const unbind = listen("input", (event) => {
    if (stopped) return;

    if (event.key === "start" && event.action === "short") {
      if (state === "running") pause();
      else startRunning();
    } else if (event.key === "ok" && event.action === "short") {
      if (state === "paused") reset();
      // TODO 5: when running, record a lap: add 1 to `lap` and set lapText to e.g. "Lap 2 0:12.3".
    } else if (event.key === "back" && event.action === "short") {
      stopped = true;
      clearInterval(ticker);
      clearAll();
      setTimeout(unbind, 0);
      return;
    }
    draw();
  });
}

main();

// STRETCH
// - Show the lap time as the time since the previous lap, not since the start.
// - Hold Start (action "long") to reset from any state.
