# 14 · Pomodoro focus timer (capstone)

**You'll use:** everything. A state machine (09), `Date.now()` timing (09), timers you start and stop
(07), shapes (08), saved data (10, 13), menus (13), the LED (11), and tidy quitting (05).

**The app:** a [Pomodoro](https://en.wikipedia.org/wiki/Pomodoro_Technique) timer: focus for 25 minutes,
break for 5, repeat. It counts how many focus sessions you finish each day.

```
FOCUS             #3
[██████░░░░░░]  14:32
```

| control | does |
| ------- | ---- |
| tap Start | start / pause / resume |
| hold Start | restart the current phase |
| tap OK | settings menu (when not running) |
| tap Back | quit (or leave the menu) |

## The spec

- Two **phases**, focus and break, and three **states**: idle (not started), running, paused.
- When a phase ends: the LED blinks in the next phase's colour, a message shows for a few seconds,
  and the next phase is ready but waits for Start.
- Finishing a focus phase adds 1 to today's count, which is saved. A new day starts from 0.
- The menu sets the focus length (1 minute is there for testing) and the break length, both saved, and
  can reset today's count.
- Quitting leaves nothing running.

The drawing, flash messages and menu are provided. You write the timer.

## Tasks

1. TODO 1: `formatRemaining()`: milliseconds to `m:ss`, rounding up.
2. TODO 2: reset the count on a new day.
3. TODO 3: `remaining()`.
4. TODO 4–6: `start()`, `pause()`, `resetPhase()`.
5. TODO 7: `finishPhase()`.
6. TODO 8: `tick()`.
7. TODO 9 and 10: the Start button.
8. TODO 11: quit cleanly.

Work in that order and run `npm run sim` as you go. After TODO 1 the time shows `25:00`; after 3–5
Start makes it count down.

<details><summary>Hint: why round up?</summary>

With 400 ms left, rounding down would show `0:00` while the timer is still running. `Math.ceil(ms / 1000)`
gives whole seconds rounded up.
</details>

<details><summary>Hint: remaining()</summary>

```ts
const remaining = (): number => (state === "running" ? Math.max(0, endsAt - Date.now()) : remainingMs);
```

It's the stopwatch turned around: instead of "when did it start", remember "when will it end".
</details>

<details><summary>Hint: start() and pause()</summary>

```ts
const start = () => {
  state = "running";
  endsAt = Date.now() + remainingMs;
  ticker = setInterval(tick, 1000);
};

const pause = () => {
  remainingMs = remaining();   // while state is still "running"
  state = "paused";
  stopTicker();
};
```
</details>

<details><summary>Hint: TODO 11, what else could be pending?</summary>

The flash message's `flashTimer`. `clearTimeout(flashTimer)` as well as `stopTicker()`.
</details>

## Check yourself

A whole 25-minute focus phase is a long wait. Start the simulator with 1-minute phases and a count
from another day:

```sh
npm run sim -- --storage '{"durations":"{\"focus\":1,\"break\":1}","tally":"{\"day\":\"2020-01-01\",\"count\":7}"}'
```

- The count shows `#0`, not `#7` (a new day).
- Space starts the countdown, Space pauses (`FOCUS II`), Space resumes from the same time.
- At 0:00 you see `localStorage["tally"] = {..."count":1}`, `LED blinks`, and "Break time!", then
  `BREAK` waiting at `1:00`.
- Enter while running says "Pause first"; while paused it opens the menu.
- Backspace quits, and the simulator says nothing is left running.

Then use it on the bar for a real focus session.

## Stretch

- Every fourth break is a long break (15 minutes).
- Dim the display during breaks with `DisplayBrightnessSet`, and put it back afterwards.
- Make the focus length a `settings.json` integer too, so it can be changed from the bar's settings screen.
- Show a small dot per finished session instead of `#3`.

## Solution

[`solution/main.ts`](solution/main.ts). `cp solution/main.ts src/main.ts` to run it (overwrites yours).

## What next?

You've finished the path. Try the [JS app guide](../../../js-app-guide) for reference and reusable helpers,
read [tfl-tube-ticker-js](../../../tfl-tube-ticker-js) for a larger app, then start your own with
`npm create @busy-app/app@latest my-app`.
