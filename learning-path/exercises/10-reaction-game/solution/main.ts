// Exercise 10 solution: Reaction game (randomness and saving data)

import { clearAll, show } from "./lib/screen";

type State = "intro" | "waiting" | "go" | "result";

const RED = "#FF3030FF";
const GREEN = "#20FF20FF";
const WHITE = "#FFFFFFFF";
const DIM = "#FFFFFF80";
const BEST_KEY = "best";

// TODO 1
function randomBetween(min: number, max: number): number {
  return Math.round(min + Math.random() * (max - min));
}

// TODO 2
function loadBest(): number | null {
  const text = localStorage.getItem(BEST_KEY);
  if (text === null) return null;
  const value = Number(text);
  // Number("oops") is NaN ("not a number"): treat anything broken as no best yet.
  return Number.isFinite(value) ? value : null;
}

// TODO 3
function saveBest(ms: number): void {
  localStorage.setItem(BEST_KEY, String(ms));
}

function main(): void {
  let state: State = "intro";
  let best = loadBest();
  let message = "";
  let goAt = 0;
  let waitTimer: number | undefined = undefined;
  let stopped = false;

  const draw = () => {
    const bestText = best === null ? "Best: -" : `Best: ${best} ms`;
    if (state === "intro") {
      show([
        { id: "top", type: "text", x: 0, y: 0, text: "Reaction test", font: "small", color: WHITE },
        { id: "bottom", type: "text", x: 0, y: 8, text: "OK to start", font: "small", color: DIM },
      ]);
    } else if (state === "waiting") {
      show([{ id: "top", type: "text", x: 36, y: 8, align: "center", text: "Wait...", font: "bold", color: RED }]);
    } else if (state === "go") {
      show([{ id: "top", type: "text", x: 36, y: 8, align: "center", text: "GO!", font: "bold", color: GREEN }]);
    } else {
      show([
        { id: "top", type: "text", x: 0, y: 0, width: 72, text: message, font: "small", color: WHITE, scroll_rate: 900 },
        { id: "bottom", type: "text", x: 0, y: 8, text: bestText, font: "small", color: DIM },
      ]);
    }
  };

  const startRound = () => {
    state = "waiting";
    waitTimer = setTimeout(() => {
      waitTimer = undefined;
      state = "go";
      goAt = Date.now();
      draw();
    }, randomBetween(2000, 5000));
  };

  const react = () => {
    if (state === "waiting") {
      // TODO 4
      clearTimeout(waitTimer);
      waitTimer = undefined;
      message = "Too soon!";
      state = "result";
    } else if (state === "go") {
      const ms = Date.now() - goAt;
      message = `${ms} ms`;
      // TODO 5. `||` means "or".
      if (best === null || ms < best) {
        best = ms;
        saveBest(ms);
        message = `${message} NEW BEST!`;
      }
      state = "result";
    } else {
      startRound();
    }
  };

  draw();

  const unbind = listen("input", (event) => {
    if (stopped) return;
    if (event.key === "ok" && event.action === "press") {
      react();
      draw();
    } else if (event.key === "start" && event.action === "long") {
      // Stretch: clear the best time.
      localStorage.removeItem(BEST_KEY);
      best = null;
      draw();
    } else if (event.key === "back" && event.action === "short") {
      stopped = true;
      clearTimeout(waitTimer);
      clearAll();
      setTimeout(unbind, 0);
    }
  });
}

main();
