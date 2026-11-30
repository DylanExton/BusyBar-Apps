# P02 · Acceleration

**You'll learn:** closures (functions that remember things between calls), measuring time between
events with `Date.now()`, `for ... of` loops, and functions that return functions.

**The app:** a value from 0 to 1000, shown as a number and a fill box from P01. Turn slowly and it
moves 1 per click; spin the wheel and it moves 10.

```
640                                      x10
+----------------------------------------------------------------------+
|█████████████████████████████████████████████                         |
+----------------------------------------------------------------------+
```

| control | does |
| ------- | ---- |
| turn | change the value |
| tap OK | back to 0 |
| tap Start | acceleration on / off, to compare |
| tap Back | quit |

## Concepts

**Your P01 primitive is now in `src/lib/fill-box.ts`.** Every exercise in this path hands you the
finished primitives from the ones before, so the library grows as you go.

**Why accelerate?** At one per click, 0 to 1000 is a thousand clicks. Big steps everywhere lose
precision. Watching how fast the wheel turns gives you both: the gap between clicks tells you
whether someone is nudging or spinning.

**A function that returns a function.** `createAccelerator()` sets up two variables, then returns
a small function that uses them:

```ts
const accel = createAccelerator();
accel(+1); // → 1    (first click: slow)
accel(+1); // → 10   (20 ms later: fast)
```

**A closure** is that returned function together with the variables it uses. `lastAt` and
`lastDelta` aren't global: each `createAccelerator()` call makes a fresh pair, so two sliders on
one screen accelerate independently. P03 relies on that.

**Tiers** are checked fastest first, and the first match wins. That's why `DEFAULT_TIERS` is in
order, and why `for (const tier of tiers)` can `return` as soon as one matches.

**Turning back starts slow.** If someone overshoots and turns back, they want precision. So a
change of direction always steps by 1, however fast it was.

## Tasks

1. TODO 1–3 in `accel.ts`.
2. TODO 4 in `main.ts`: use the accelerator.

<details><summary>Hint: TODO 1</summary>

`lastDelta` is 0 before the first click, which isn't a change of direction:

```ts
const turnedBack = lastDelta !== 0 && delta !== lastDelta;
```
</details>

<details><summary>Hint: TODO 3</summary>

```ts
if (turnedBack) return delta;
for (const tier of tiers) {
  if (gap < tier.under) return delta * tier.step;
}
return delta;
```
</details>

## Check yourself

Holding → in the simulator repeats it quickly, so the value should jump by 10s and show `x10`.
Single taps of → show `x1`. Scripted, three clicks 10 ms apart go 1, 11, 21 (or 1, 10, 20 with the
snap stretch goal):

```sh
npm run sim -- --input '[[200,"encoder",1],[10,"encoder",1],[10,"encoder",1]]'
```

On the real bar, check that slow turns give `x1` and fast spins `x10`. If not, change the `under`
values in `DEFAULT_TIERS`.

## Stretch

- Ease off: when clicks slow down, drop one tier at a time rather than straight back to 1.
- Snap: while accelerating, round the value to the step size (630, 640...) so fast turns land on
  round numbers. The solution does this one.

## Solution

[`solution/`](solution). `cp solution/*.ts src/` to run it (overwrites yours).

**Next:** [P03 · Colour mixer](../03-colour-mixer)
