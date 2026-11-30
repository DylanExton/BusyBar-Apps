# P01 · Fill box

**You'll learn:** what makes a piece of code a *primitive*, your own modules with `export` and
`import`, options objects with defaults, union types, `switch`, and the pixel maths behind filling a
shape from any edge.

**The app:** two boxes drawn by the same function, filled by turning the encoder. One click is one
pixel in the wide box. The tall box only has 14 pixels inside, so it rounds.

```
+----------------------------------------+         +--------+
|████████████████████                    |   20    |        |
+----------------------------------------+         |████████|
                                                   +--------+
```

| control | does |
| ------- | ---- |
| turn | fill or empty |
| tap OK | empty / full |
| tap Start | flip the directions (right ↔ left, up ↔ down) |
| tap Back | quit |

## Concepts

**A primitive** is a function that turns options into elements, and does nothing else:

```ts
fillBox({ id: "wide", x: 0, y: 4, width: 42, height: 8, value: 20, max: 40 })
// → [ { id: "wide-outline", type: "rectangle", ... }, { id: "wide-fill", type: "rectangle", ... } ]
```

It doesn't draw, listen for input or remember the value. The app does that and calls `fillBox()`
with the current value each time it redraws. That's what lets one function draw two different boxes
on the same screen, and later be reused in other apps. The `id` option is a prefix, so the two boxes'
elements (`wide-fill`, `tall-fill`) don't overwrite each other.

**Modules.** `fill-box.ts` is its own file. `export` makes something usable from other files, and
`main.ts` brings it in with `import { fillBox } from "./fill-box"`. Every later exercise gets your
finished primitives in `src/lib/` and builds on them.

**Options with defaults.** `direction?: Direction` in the interface means "optional". In the function,
`const { direction = "right" } = options` uses `"right"` when it's left out.

**Union types.** `type Direction = "right" | "left" | "up" | "down"` allows exactly those four strings.
Write `direction: "upward"` anywhere and TypeScript underlines it.

**`switch`** picks a branch by value: `case "left":` runs when `direction === "left"`, until `break`.

**Filling from an edge.** The inside of the box is 1 pixel in from the border. For `filled` pixels:

| direction | fill starts at | size |
| --------- | -------------- | ---- |
| right | `innerX` | `filled` wide |
| left | `innerX + innerWidth - filled` | `filled` wide |
| down | `innerY` | `filled` tall |
| up | `innerY + innerHeight - filled` | `filled` tall |

## Tasks

1. TODO 1 in `fill-box.ts`: `clamp()`.
2. TODO 2: `length` depends on the direction.
3. TODO 3: how many pixels are filled.
4. TODO 4: the other three directions.
5. TODO 5 in `main.ts`: the encoder.

<details><summary>Hint: TODO 2</summary>

`condition ? a : b` picks `a` when the condition is true:

```ts
const length = horizontal ? innerWidth : innerHeight;
```
</details>

<details><summary>Hint: TODO 3</summary>

```ts
const filled = clamp(Math.round((length * value) / max), 0, length);
```
</details>

<details><summary>Hint: TODO 4, "up"</summary>

```ts
case "up":
  fillY = innerY + innerHeight - filled;
  fillHeight = filled;
  break;
```
</details>

## Check yourself

In the simulator, at the start (value 20 of 40):

```
wide-fill@1,5=<rect 20x6 filled>  tall-fill@63,8=<rect 8x7 filled>
```

After tapping Start (Space): `wide-fill@21,5=<rect 20x6 filled>` and `tall-fill@63,1=<rect 8x7 filled>`.
Turn down to 0 and the fill elements disappear, leaving only the outlines.

## Stretch

- A `radius` option, passed to both rectangles.
- A `segments` option: draw the fill as that many cells with a 1 pixel gap, like a battery icon.
  A cell is lit once `value` reaches its share of `max`. The solution switches the wide box to 5
  segments when you hold OK.

## Solution

[`solution/`](solution). `cp solution/*.ts src/` to run it (overwrites yours).

**Next:** [P02 · Acceleration](../02-acceleration)
