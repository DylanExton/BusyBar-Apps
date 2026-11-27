# 04 · Timers and the app lifecycle

**You'll learn:** `setTimeout`, `setInterval`, stopping timers, and the most important rule of bar apps:
**an app stays open only while it has something pending.**

**The app:** a clock. The top row counts the seconds since it started, the bottom shows the time.
After 60 seconds it cleans up and closes.

```
Up 12s
14:03:27
```

## Concepts

**`setTimeout(fn, ms)`** runs `fn` once, `ms` milliseconds from now.
**`setInterval(fn, ms)`** runs `fn` every `ms` milliseconds, until you stop it with
`clearInterval(id)`. Both return an id, which is how you stop them.

**The lifecycle.** Your code runs top to bottom, then the bar checks: is anything still pending? A
timer, a button listener (exercise 05), or a download (exercise 12)? If not, the app closes. So:

- forget to keep something pending, and the app vanishes immediately;
- forget to stop an interval, and the app never closes (hold Back to force it).

Every app from here on has to think about both.

**Dates.** `new Date()` is "now". `date.getHours()`, `getMinutes()`, `getSeconds()` give numbers.
The bar's clock is set from the internet, in the bar's time zone.

## Tasks

1. TODO 1: count `seconds` up each tick.
2. TODO 2: write `formatTime()` to return `"HH:MM:SS"`, using `twoDigits()`.
3. TODO 3: after 60 seconds, stop the interval and clear the screen.

<details><summary>Hint: formatTime</summary>

```ts
return `${twoDigits(date.getHours())}:${twoDigits(date.getMinutes())}:${twoDigits(date.getSeconds())}`;
```
</details>

<details><summary>Hint: why clear the screen?</summary>

What an app drew stays until it's removed. `DisplayClear` takes our app's elements away, so the
bar's own screen comes back cleanly.
</details>

## Check yourself

`npm run sim`: the count goes up once a second, and at 60 seconds you see
`nothing left running: on the bar, the app would now close`. If the simulator keeps going past 60
seconds, the interval is still running.

Try commenting out the whole TODO 3 block: the simulator never says it would close. That's the bug
you'll be avoiding from now on.

## Stretch

- Show `Up 1m 05s` past a minute. `Math.floor(seconds / 60)` is the minutes, `seconds % 60` the rest
  (`%` is the remainder after dividing).
- Blink the colon: use a space instead of `:` on odd seconds (`seconds % 2 === 1`).

## Solution

[`solution/main.ts`](solution/main.ts). `cp solution/main.ts src/main.ts` to run it (overwrites yours).

**Next:** [05 · Buttons](../05-buttons)
