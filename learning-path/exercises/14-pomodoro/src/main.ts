// Exercise 14: Pomodoro focus timer (capstone)
// Everything from the earlier exercises in one app. Read the README for the full spec.
// The drawing, the flash messages and the menu wiring are done; the timer logic is yours.
//
//   tap Start    start / pause / resume          hold Start   restart the current phase
//   tap OK       settings menu (when not running) tap Back     quit
//
// Focus for 25 minutes, break for 5, repeat. Completed focus sessions are counted per day.

import { Menu, type MenuItem } from "./lib/menu";
import { clearAll, show, type Element } from "./lib/screen";
import { readJson, writeJson } from "./lib/storage";

type Phase = "focus" | "break";
type State = "idle" | "running" | "paused";

const FOCUS_OPTIONS = [1, 15, 20, 25, 30, 45, 50]; // 1 minute is handy for testing
const BREAK_OPTIONS = [1, 3, 5, 10, 15];
const PHASE_COLOR: Record<Phase, string> = { focus: "#F08000FF", break: "#20C0FFFF" };
const DIM = "#FFFFFF60";
const FLASH_MS = 2500;

interface Durations {
  focus: number; // minutes
  break: number;
}

interface Tally {
  day: string; // "2026-11-27"
  count: number;
}

function twoDigits(n: number): string {
  return String(n).padStart(2, "0");
}

function today(): string {
  const d = new Date();
  return `${d.getFullYear()}-${twoDigits(d.getMonth() + 1)}-${twoDigits(d.getDate())}`;
}

// TODO 1: milliseconds → "m:ss", e.g. 1500000 → "25:00", 61000 → "1:01".
// Round UP to whole seconds (Math.ceil), so it shows 0:01 until the very end, not 0:00.
function formatRemaining(ms: number): string {
  return "0:00";
}

function main(): void {
  const durations = readJson<Durations>("durations", { focus: 25, break: 5 });
  let tally = readJson<Tally>("tally", { day: today(), count: 0 });
  // TODO 2: a new day starts a new count. If tally.day isn't today(), reset it to { day: today(), count: 0 }.

  let phase = "focus" as Phase; // "as Phase": it can change later, it isn't always "focus"
  let state = "idle" as State;
  let remainingMs = durations.focus * 60000; // time left in this phase, while not running
  let endsAt = 0; //                            Date.now() when the running phase will end
  let ticker: number | undefined = undefined;
  let flashText = "";
  let flashTimer: number | undefined = undefined;
  let stopped = false;

  // How long a phase lasts, in milliseconds.
  const phaseLength = (p: Phase) => (p === "focus" ? durations.focus : durations.break) * 60000;

  // TODO 3: milliseconds left. While running: endsAt - Date.now() (but never below 0, use Math.max).
  // Otherwise: remainingMs. (Same idea as the stopwatch, counting down instead of up.)
  const remaining = (): number => remainingMs;

  // Provided: the timer screen. Phase and count on top; a progress bar and the time left below.
  const timerFrame = (): Element[] => {
    const color = PHASE_COLOR[phase];
    const left = remaining();
    const done = 1 - left / phaseLength(phase);
    const fill = Math.round(44 * Math.min(1, Math.max(0, done)));
    const label = phase === "focus" ? "FOCUS" : "BREAK";
    return [
      { id: "phase", type: "text", x: 0, y: 0, text: state === "paused" ? `${label} II` : label, font: "small", color },
      { id: "count", type: "text", x: 72, y: 0, align: "top_right", text: `#${tally.count}`, font: "small", color: DIM },
      { id: "bar", type: "rectangle", x: 0, y: 10, width: 46, height: 4, border_color: DIM, border_width: 1 },
      {
        id: "fill",
        type: "rectangle",
        x: 1,
        y: 11,
        width: Math.max(1, fill),
        height: 2,
        fill: "solid",
        fill_colors: [fill > 0 ? color : "#00000000"],
        border_width: 0,
      },
      { id: "time", type: "text", x: 72, y: 8, align: "top_right", text: formatRemaining(left), font: "small", color: "#FFFFFFFF" },
    ];
  };

  // Provided: draws the menu, a flash message, or the timer, whichever is current.
  const draw = () => {
    if (stopped) return;
    if (menu.isOpen) show(menu.render());
    else if (flashText) show([{ id: "flash", type: "text", x: 36, y: 8, align: "center", text: flashText, font: "small", color: PHASE_COLOR[phase] }]);
    else show(timerFrame());
  };

  // Provided: shows a message for a few seconds. With `led`, the status LED blinks in that colour.
  const flash = (text: string, led?: string) => {
    flashText = text;
    if (led) show([{ id: "flash", type: "text", x: 36, y: 8, align: "center", text, font: "small", color: led }], led);
    else draw();
    clearTimeout(flashTimer);
    flashTimer = setTimeout(() => {
      flashText = "";
      flashTimer = undefined;
      draw();
    }, FLASH_MS);
  };

  const stopTicker = () => {
    clearInterval(ticker);
    ticker = undefined;
  };

  // TODO 4: start (or resume) the countdown:
  //   state becomes "running", endsAt is now + remainingMs, and a ticker calls tick() every second.
  const start = () => {};

  // TODO 5: pause: save remaining() into remainingMs (before changing state), state "paused", stop the ticker.
  const pause = () => {};

  // TODO 6: go back to the start of phase `p`: stop the ticker, set phase, state "idle",
  // and remainingMs to the full phaseLength(p).
  const resetPhase = (p: Phase) => {};

  // TODO 7: called when the countdown reaches 0.
  //   After focus: add 1 to tally.count, save it with writeJson("tally", tally), switch to the break
  //   with resetPhase("break"), and flash("Break time!", PHASE_COLOR.break).
  //   After a break: switch to focus and flash("Back to focus", PHASE_COLOR.focus).
  // The next phase waits for Start, so you're never surprised by a timer already running.
  const finishPhase = () => {};

  // TODO 8: runs every second while running. If remaining() is 0 or less, finishPhase();
  // otherwise redraw (unless a flash message is showing: `if (!flashText) draw();`).
  function tick(): void {}

  // Provided: the settings menu.
  const menu = new Menu({ color: "#FFFFFFFF", dimColor: DIM, onChange: draw, onClose: draw });

  const topItems = (): MenuItem[] => [
    { label: `Focus: ${durations.focus} min`, select: () => openDuration("focus", FOCUS_OPTIONS) },
    { label: `Break: ${durations.break} min`, select: () => openDuration("break", BREAK_OPTIONS) },
    { label: `Reset today (${tally.count})`, select: resetTally },
  ];

  function openDuration(which: Phase, options: number[]): void {
    const items = options.map((minutes) => ({
      label: `${minutes} min`,
      select: () => {
        durations[which] = minutes;
        writeJson("durations", durations);
        // A new length only matters to a phase that hasn't started yet.
        if (state === "idle" && phase === which) remainingMs = phaseLength(which);
        menu.back();
        menu.replace(topItems());
      },
    }));
    menu.push(items, Math.max(0, options.indexOf(durations[which])));
  }

  function resetTally(): void {
    tally = { day: today(), count: 0 };
    writeJson("tally", tally);
    menu.replace(topItems());
  }

  draw();

  const unbind = listen("input", (event) => {
    if (stopped) return;
    if (menu.handle(event)) return;

    if (event.key === "start" && event.action === "short") {
      // TODO 9: pause when running, otherwise start. Then draw().
    } else if (event.key === "start" && event.action === "long") {
      // TODO 10: restart the current phase (resetPhase(phase)) and flash("Reset").
    } else if (event.key === "ok" && event.action === "short") {
      if (state === "running") flash("Pause first");
      else menu.push(topItems());
    } else if (event.key === "back" && event.action === "short") {
      // TODO 11: quitting must leave nothing running. What else besides the ticker could still be pending?
      stopped = true;
      clearAll();
      setTimeout(unbind, 0);
    }
  });
}

main();
