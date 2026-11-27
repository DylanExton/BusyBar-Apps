// Exercise 10: Reaction game (randomness and saving data)
// Tap OK to start. Wait for GO!, then press OK as fast as you can. Your best time is saved,
// so it's still there next time you open the app.
//
//   intro ──OK──▶ waiting (2 to 5 s, random) ──▶ go ──OK──▶ result ──OK──▶ waiting ...
//                    │
//                    └── OK too early ──▶ result ("Too soon!")

import { clearAll, show } from "./lib/screen";

type State = "intro" | "waiting" | "go" | "result";

const RED = "#FF3030FF";
const GREEN = "#20FF20FF";
const WHITE = "#FFFFFFFF";
const DIM = "#FFFFFF80";
const BEST_KEY = "best"; // the name we store the best time under

// TODO 1: return a whole number of milliseconds between min and max.
// Math.random() gives a number from 0 up to (not including) 1. Scale and shift it:
//   min + Math.random() * (max - min), then Math.round() to make it whole.
function randomBetween(min: number, max: number): number {
  return min;
}

// localStorage keeps small pieces of text for this app, even after it closes.
// TODO 2: read the best time. localStorage.getItem(BEST_KEY) gives the saved text, or null if nothing
// is saved yet. Return null in that case, otherwise turn the text into a number with Number(text).
function loadBest(): number | null {
  return null;
}

// TODO 3: save the best time. localStorage only stores text: localStorage.setItem(BEST_KEY, String(ms))
function saveBest(ms: number): void {}

function main(): void {
  let state: State = "intro";
  let best = loadBest();
  let message = ""; //    the result line, e.g. "245 ms"
  let goAt = 0; //        Date.now() when GO! appeared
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
        { id: "top", type: "text", x: 0, y: 0, text: message, font: "small", color: WHITE },
        { id: "bottom", type: "text", x: 0, y: 8, text: bestText, font: "small", color: DIM },
      ]);
    }
  };

  const startRound = () => {
    state = "waiting";
    // After a random wait, switch to GO! and note the time.
    waitTimer = setTimeout(() => {
      waitTimer = undefined;
      state = "go";
      goAt = Date.now();
      draw();
    }, randomBetween(2000, 5000));
  };

  const react = () => {
    if (state === "waiting") {
      // TODO 4: pressed too early. Cancel the pending GO! with clearTimeout(waitTimer),
      // set message to "Too soon!" and state to "result".
    } else if (state === "go") {
      const ms = Date.now() - goAt;
      message = `${ms} ms`;
      // TODO 5: if there's no best yet, or this is faster, make it the new best and save it.
      // Add " NEW BEST!" to the message too.
      state = "result";
    } else {
      startRound();
    }
  };

  draw();

  const unbind = listen("input", (event) => {
    if (stopped) return;
    // In a reaction game, react the moment the button goes down: "press", not "short".
    // ("short" only arrives when you let go, which would add your release time to the score.)
    if (event.key === "ok" && event.action === "press") {
      react();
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

// STRETCH
// - Hold Start to clear the best time: localStorage.removeItem(BEST_KEY).
// - Keep the average of your last 5 results as well.
