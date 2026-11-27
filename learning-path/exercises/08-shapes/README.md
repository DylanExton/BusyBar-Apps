# 08 · Shapes and layout

**You'll learn:** rectangle elements, working out sizes with arithmetic, choosing values with
`if / else if`, and busy-lib's layout helpers.

**The app:** a battery-style gauge. Turn the encoder to change the level in steps of 5; the bar
turns yellow, then red, as it drops.

```
+----------------------------+
|███████████████             |  73%
+----------------------------+
```

## Concepts

**Rectangles:**

```ts
{ id: "box", type: "rectangle", x: 0, y: 0, width: 20, height: 8,
  border_color: "#FFFFFFFF", border_width: 1,          // an outline
  fill: "solid", fill_colors: ["#F08000FF"],            // and/or a fill
  radius: 2 }                                           // rounded corners
```

`fill` can also be `"gradient_h"` or `"gradient_v"` with two `fill_colors`.

**A progress bar** is two rectangles: an outline, and a fill 1 pixel inside it whose width is a
share of the inside: `Math.round(insideWidth * level / 100)`.

**Elements of any kind.** `type Element = DisplayDrawParams["elements"][number]` reads as "whatever can
go in the elements list": text, rectangles, images. It lets one array mix them.

**Layout helpers (stretch).** Exact x/y works, but busy-lib can place things for you, like a flexbox:
`row(props, children)` puts children side by side, `column` stacks them vertically, `stack` layers them
on top of each other, and `render(tree)` turns the result into ordinary elements with x and y filled
in. Import them with `import { row, stack, render } from "@busy-app/busy-lib";`. The solution has a
`frameWithLayout()` that draws the same gauge this way; Start switches between the two.

## Tasks

1. TODO 1: the outline rectangle.
2. TODO 2: the fill width from the level.
3. TODO 3: `levelColor()`.

<details><summary>Hint: TODO 2</summary>

```ts
const fillWidth = Math.round(((BAR_WIDTH - 2) * level) / 100);
```
</details>

<details><summary>Hint: TODO 3</summary>

```ts
if (level > 50) {
  return "#20FF20FF";
} else if (level > 20) {
  return "#FFD000FF";
} else {
  return "#FF2020FF";
}
```
</details>

## Check yourself

In the simulator: `outline@2,4=<rect 46x8>` and `fill@3,5=<rect 32x6 filled>` at 73%. Turning left
shrinks the fill to `<rect 1x6 filled>` at 0%. On the bar, check the colours change at 50 and 20.

## Stretch

- `radius: 2` on both rectangles.
- A gradient fill: `fill: "gradient_h"`, `fill_colors: ["#FF2020FF", "#20FF20FF"]`.
- Rebuild the screen with `row`, `stack` and `render`, then compare with the solution.

## Solution

[`solution/main.ts`](solution/main.ts). `cp solution/main.ts src/main.ts` to run it (overwrites yours).

**Next:** [09 · Stopwatch](../09-stopwatch)
