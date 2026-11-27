# 06 · The encoder

**You'll learn:** the encoder (the wheel), keeping a number in range with `Math.min` and `Math.max`,
wrapping around with `%`, and `if / else if` chains.

**The app:** a big number from 0 to 99.

| control | does |
| ------- | ---- |
| turn | change the number |
| tap OK | reset to 0 |
| hold OK | add 10 |
| tap Start | next colour |
| tap Back | quit |

## Concepts

**The encoder** sends `{ key: "encoder", delta: 1 }` per click clockwise and `delta: -1` anticlockwise.

**Clamping** keeps a value between limits. `Math.min(a, b)` is the smaller, `Math.max(a, b)` the bigger:
`Math.max(min, Math.min(max, value))` can't go below `min` or above `max`.

**Wrapping** uses `%`, the remainder: `0 % 3 = 0`, `1 % 3 = 1`, `2 % 3 = 2`, `3 % 3 = 0`. So
`(i + 1) % list.length` steps through a list and starts again after the last item.

**`if / else if / else`** checks conditions in order and runs only the first that's true.

## Tasks

1. TODO 1: write `clamp()`.
2. TODO 2–4: turn, reset, hold to add 10.
3. TODO 5: cycle the colour.

<details><summary>Hint: clamp</summary>

```ts
return Math.max(min, Math.min(max, value));
```
</details>

<details><summary>Hint: TODO 2</summary>

`count = clamp(count + event.delta, MIN, MAX);`
</details>

## Check yourself

In the simulator: left at 0 stays 0, holding right stops at 99, shift+O adds 10, Space changes colour
(the simulator doesn't show colours, but you'll see a redraw).

## Stretch

- Show the number in red at `MAX`.
- Count down continuously while Start is held: `"repeat"` events keep arriving while a button is held
  (`event.key === "start" && event.action === "repeat"`).

## Solution

[`solution/main.ts`](solution/main.ts). `cp solution/main.ts src/main.ts` to run it (overwrites yours).

**Next:** [07 · Message board](../07-message-board)
