# P08 · Pixel canvas (bonus)

**You'll learn:** drawing individual pixels, storing a 2D picture in one flat array, nested loops,
building strings row by row, and the `xpmbitmap` element: a picture made of plain text.

**The app:** an etch-a-sketch. The wheel moves a cursor either across or up and down; with the pen down
it leaves an orange trail. Every pixel on the screen is yours.

| control | does |
| ------- | ---- |
| turn | move the cursor (wrapping at the edges) |
| tap Start | switch direction: across / up and down |
| tap OK | pen up / down (the cursor is white when up, yellow when down) |
| hold OK | clear the canvas |
| tap Back | quit |

## Concepts

**Below the shapes.** Text and rectangles are shapes the bar draws for you. When you need something they
can't do (a curve, an icon, a game sprite), you decide every pixel yourself and send the picture as one
`xpmbitmap` element.

**XPM2** is a picture format written as text: a palette that says which character is which colour, then
one row of characters per row of pixels:

```
! XPM2
5 3 2 1          width, height, number of colours, characters per pixel
. c #000000      "." is black (unlit on the bar)
# c #F08000      "#" is orange
..#..
.###.
#####
```

You don't write the header yourself: `generateXpm2({ palette, grid })` from busy-lib does it from the
palette and the rows. The bar allows up to 32 colours and up to the full 72×16 screen. The simulator
prints the rows, so you can see the picture in the terminal.

**A flat array for a 2D picture.** 72 × 16 = 1152 pixels. Instead of 16 lists of 72, `Canvas` keeps one
list of 1152 and finds pixel (x, y) at `y * width + x`: row `y` starts `y * width` places in, and `x` is
how far along it.

**Nested loops** go through every pixel: the outer loop over the rows (`y`), the inner one over the pixels
in each row (`x`), adding one character at a time.

**Marks** are drawn over the picture without changing it. The cursor is a mark, so moving it with the pen
up doesn't leave anything behind.

## Tasks

1. TODO 1–2 in `canvas.ts`: `inside()` and `set()`.
2. TODO 3: `toGrid()`, then the marks over it.
3. TODO 4 in `main.ts`: moving, and drawing with the pen down.

<details><summary>Hint: TODO 3</summary>

```ts
const rows: string[] = [];
for (let y = 0; y < this.height; y++) {
  let row = "";
  for (let x = 0; x < this.width; x++) row += this.get(x, y) ? ON : OFF;
  rows.push(row);
}
for (const mark of marks) {
  const row = rows[mark.y];
  rows[mark.y] = row.slice(0, mark.x) + mark.symbol + row.slice(mark.x + 1);
}
return rows;
```
</details>

<details><summary>Hint: TODO 4</summary>

```ts
if (across) x = (((x + event.delta) % canvas.width) + canvas.width) % canvas.width;
else y = (((y + event.delta) % canvas.height) + canvas.height) % canvas.height;
if (penDown) canvas.set(x, y);
```

That's `wrap()` from P04, written out.
</details>

## Check yourself

In the simulator the canvas prints as 16 rows of dots under `canvas@0,0=<xpmbitmap 72x16>`, with an `o`
on row 8. Enter, then → three times: `###@` (four lit pixels, the last one under the cursor). Space,
then ←: the trail turns upwards. Hold OK (shift+O) clears it.

On the bar, check the colours: a black background, an orange trail and a white or yellow cursor.

## Stretch

- `line(x0, y0, x1, y1)` on `Canvas` with [Bresenham's line algorithm](https://en.wikipedia.org/wiki/Bresenham%27s_line_algorithm),
  and hold Start to draw a straight line from where the pen last went down to the cursor.
- Save the drawing in `localStorage` on quit and load it on start. One character per pixel is 1152
  characters, which is fine.
- A sprite: a small grid like the XPM example above, drawn as marks at any position. Move it with the
  wheel and you have the start of a game.

## Solution

[`solution/`](solution). `cp solution/*.ts src/` to run it (overwrites yours). It does the first two
stretch goals.

That's the end of this path. See the [primitives README](../README.md) for where to go next.
