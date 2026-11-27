# 10 · Reaction game

**You'll learn:** random numbers, cancelling a pending `setTimeout`, `null`, and saving data that
survives the app closing, with `localStorage`.

**The app:** tap OK, wait for GO!, press OK as fast as you can. Too early and it's "Too soon!". Your
best time is saved.

```
intro ──OK──▶ waiting (2–5 s, random) ──▶ GO! ──OK──▶ result ──OK──▶ waiting …
                  │
                  └── OK too early ──▶ result ("Too soon!")
```

## Concepts

**`Math.random()`** gives a number from 0 up to (not including) 1. To get a range:
`min + Math.random() * (max - min)`, then `Math.round()` for a whole number.

**Cancelling a timeout.** `clearTimeout(id)` stops a `setTimeout` that hasn't fired yet. That's how
"too soon" stops GO! from appearing.

**`null`** means "deliberately nothing". `number | null` is "a number, or nothing yet". Before any
game there's no best time, which is different from a best time of 0.

**`localStorage`** keeps small pieces of text for your app, even after it closes or the bar restarts:

```ts
localStorage.setItem("best", "245");   // save (text only)
localStorage.getItem("best");          // "245", or null if never saved
localStorage.removeItem("best");       // forget
```

Numbers have to be turned into text and back: `String(245)` and `Number("245")`. Each save writes to
the bar's flash storage, so save when something changes, not every second.

**`"press"` instead of `"short"`.** `"short"` only arrives when you *release* the button, which would
add your release time to your score. Here we react to the button going down.

## Tasks

1. TODO 1: `randomBetween()`.
2. TODO 2 and 3: load and save the best time.
3. TODO 4: too soon.
4. TODO 5: new best.

<details><summary>Hint: loadBest()</summary>

```ts
const text = localStorage.getItem(BEST_KEY);
return text === null ? null : Number(text);
```
</details>

<details><summary>Hint: TODO 5</summary>

```ts
if (best === null || ms < best) {
  best = ms;
  saveBest(ms);
  message += " NEW BEST!";
}
```
</details>

## Check yourself

`npm run sim`: you'll see `localStorage["best"] = 312` when a best is saved. To pretend a best is
already saved, start the simulator with one:

```sh
npm run sim -- --storage '{"best":"250"}'
```

On the bar, close the app and open it again: your best is still there.

## Stretch

- Hold Start to clear the best time with `localStorage.removeItem`.
- Show the average of your last 5 results. (An array, `push()` to add, `shift()` to drop the oldest.)

## Solution

[`solution/main.ts`](solution/main.ts). `cp solution/main.ts src/main.ts` to run it (overwrites yours).

**Next:** [11 · Settings](../11-settings)
