# 09 · Stopwatch

**You'll learn:** state machines, union types, measuring time with `Date.now()`, and turning
milliseconds into minutes and seconds.

**The app:** a stopwatch with laps.

| state | tap Start | tap OK |
| ----- | --------- | ------ |
| idle | start | |
| running | pause | record a lap |
| paused | resume | reset |

## Concepts

**A state machine.** Instead of a tangle of true/false flags, the app is always in exactly one named
state, and each button does something depending on that state. Draw the table first (like the one
above), then the code mostly writes itself.

**Union types.** `type State = "idle" | "running" | "paused"` means a `State` can only be one of
those three strings. Misspell one and TypeScript complains.

**`Date.now()`** is the current time in milliseconds. To measure: save `startedAt = Date.now()`, and
later `Date.now() - startedAt` is how long it's been. Don't count timer ticks instead: a 100 ms
interval is never exactly 100 ms, and the error adds up.

**Pausing** means remembering what's been counted so far (`elapsedBefore`), then adding the new run on
top when you resume.

**Splitting milliseconds:**

```ts
const minutes = Math.floor(ms / 60000);
const seconds = Math.floor(ms / 1000) % 60;
const tenths = Math.floor(ms / 100) % 10;
```

## Tasks

1. TODO 1: `formatTime()`.
2. TODO 2: `elapsed()`.
3. TODO 3: `pause()`.
4. TODO 4: `reset()`.
5. TODO 5: record a lap.

<details><summary>Hint: elapsed()</summary>

```ts
return state === "running" ? elapsedBefore + (Date.now() - startedAt) : elapsedBefore;
```
</details>

<details><summary>Hint: pause() must save the time before changing state</summary>

`elapsed()` only counts the current run while `state === "running"`. So:

```ts
elapsedBefore = elapsed();
state = "paused";
clearInterval(ticker);
```
</details>

## Check yourself

In the simulator: Space starts it, the time counts in tenths, Space pauses (the time stops), Space
resumes from where it was, not from 0. Enter while running adds a lap; Enter while paused resets.

## Stretch

- Show each lap's own time (since the previous lap) rather than the total.
- Hold Start to reset from any state.

## Solution

[`solution/main.ts`](solution/main.ts). `cp solution/main.ts src/main.ts` to run it (overwrites yours).

**Next:** [10 · Reaction game](../10-reaction-game)
