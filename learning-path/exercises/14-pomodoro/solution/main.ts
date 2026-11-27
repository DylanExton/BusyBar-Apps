// Exercise 14 solution: Pomodoro focus timer (capstone)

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

function formatRemaining(ms: number): string {
  const totalSeconds = Math.ceil(ms / 1000); // round up: show 0:01 until the very end
  return `${Math.floor(totalSeconds / 60)}:${twoDigits(totalSeconds % 60)}`;
}

function main(): void {
  const durations = readJson<Durations>("durations", { focus: 25, break: 5 });
  let tally = readJson<Tally>("tally", { day: today(), count: 0 });
  if (tally.day !== today()) tally = { day: today(), count: 0 };

  let phase = "focus" as Phase; // "as Phase": it can change later, it isn't always "focus"
  let state = "idle" as State;
  let remainingMs = durations.focus * 60000; // left in this phase when not running
  let endsAt = 0; //                            Date.now() when the running phase ends
  let ticker: number | undefined = undefined;
  let flashText = "";
  let flashTimer: number | undefined = undefined;
  let stopped = false;

  const phaseLength = (p: Phase) => (p === "focus" ? durations.focus : durations.break) * 60000;
  const remaining = () => (state === "running" ? Math.max(0, endsAt - Date.now()) : remainingMs);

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

  const draw = () => {
    if (stopped) return;
    if (menu.isOpen) show(menu.render());
    else if (flashText) show([{ id: "flash", type: "text", x: 36, y: 8, align: "center", text: flashText, font: "small", color: PHASE_COLOR[phase] }]);
    else show(timerFrame());
  };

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

  const start = () => {
    state = "running";
    endsAt = Date.now() + remainingMs;
    ticker = setInterval(tick, 1000);
  };

  const pause = () => {
    remainingMs = remaining();
    state = "paused";
    stopTicker();
  };

  const resetPhase = (p: Phase) => {
    stopTicker();
    phase = p;
    state = "idle";
    remainingMs = phaseLength(p);
  };

  const finishPhase = () => {
    if (phase === "focus") {
      tally.count += 1;
      writeJson("tally", tally);
      resetPhase("break");
      flash("Break time!", PHASE_COLOR.break);
    } else {
      resetPhase("focus");
      flash("Back to focus", PHASE_COLOR.focus);
    }
  };

  function tick(): void {
    if (remaining() <= 0) finishPhase();
    else if (!flashText) draw();
  }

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
      if (state === "running") pause();
      else start();
      draw();
    } else if (event.key === "start" && event.action === "long") {
      resetPhase(phase);
      flash("Reset");
    } else if (event.key === "ok" && event.action === "short") {
      if (state === "running") flash("Pause first");
      else menu.push(topItems());
    } else if (event.key === "back" && event.action === "short") {
      stopped = true;
      stopTicker();
      clearTimeout(flashTimer);
      clearAll();
      setTimeout(unbind, 0);
    }
  });
}

main();
