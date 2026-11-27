// Exercise 09 solution: Stopwatch (state machines)

import { clearAll, show } from "./lib/screen";

type State = "idle" | "running" | "paused";

const ORANGE = "#F08000FF";
const DIM = "#FFFFFF80";

function twoDigits(n: number): string {
  return String(n).padStart(2, "0");
}

// TODO 1
function formatTime(ms: number): string {
  const minutes = Math.floor(ms / 60000);
  const seconds = Math.floor((ms % 60000) / 1000);
  const tenths = Math.floor((ms % 1000) / 100);
  return `${minutes}:${twoDigits(seconds)}.${tenths}`;
}

function main(): void {
  let state: State = "idle";
  let startedAt = 0;
  let elapsedBefore = 0;
  let lap = 0;
  let lapText = "";
  let lastLapAt = 0; // stretch: elapsed time at the previous lap
  let ticker: number | undefined = undefined;
  let stopped = false;

  // TODO 2
  const elapsed = (): number => {
    if (state === "running") return elapsedBefore + (Date.now() - startedAt);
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
    ticker = setInterval(draw, 100);
  };

  // TODO 3
  const pause = () => {
    elapsedBefore = elapsed(); // must happen while state is still "running"
    state = "paused";
    clearInterval(ticker);
    ticker = undefined;
  };

  // TODO 4 (also stops the ticker, so it can be used from any state)
  const reset = () => {
    clearInterval(ticker);
    ticker = undefined;
    state = "idle";
    elapsedBefore = 0;
    lap = 0;
    lapText = "";
    lastLapAt = 0;
  };

  draw();

  const unbind = listen("input", (event) => {
    if (stopped) return;

    if (event.key === "start" && event.action === "short") {
      if (state === "running") pause();
      else startRunning();
    } else if (event.key === "start" && event.action === "long") {
      reset(); // stretch
    } else if (event.key === "ok" && event.action === "short") {
      if (state === "paused") reset();
      else if (state === "running") {
        // TODO 5, with the stretch goal: time since the previous lap.
        const now = elapsed();
        lap = lap + 1;
        lapText = `Lap ${lap} ${formatTime(now - lastLapAt)}`;
        lastLapAt = now;
      }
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
