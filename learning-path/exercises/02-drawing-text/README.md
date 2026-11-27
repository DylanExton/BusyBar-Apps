# 02 · Drawing text

**You'll learn:** arrays, drawing several elements at once, alignment, fonts and scrolling text.

**The app:** fills the screen with a title, a version tag and a long scrolling line:

```
BUSY BAR          v1
Learning to draw te…   ← scrolls
```

## Concepts

**Elements.** Everything on screen is an element, an object like
`{ id: "title", type: "text", x: 0, y: 0, text: "BUSY BAR", ... }`. `elements` is an **array** of them:
a list between `[ ]`, separated by commas. Every element needs its own `id`. Drawing again with the
same id updates that element instead of adding another.

**Alignment** says which point of the text sits at (x, y):

```
top_left ─────── top_mid ─────── top_right
   │                                 │
center_left ──── center ──── center_right
   │                                 │
bottom_left ── bottom_mid ── bottom_right
```

With no `align` it's `top_left`. To put text against the right edge, use `x: 72, align: "top_right"`.

**Rows.** The `small` font is 7 pixels tall, so two rows fit: y 0 and y 8.

**Scrolling.** Give a text a `width` and a `scroll_rate` (pixels per minute). If the text is wider than
`width`, it scrolls. 900 is a comfortable reading speed.

## Tasks

1. TODO 1: add `"v1"` at the top right in grey.
2. TODO 2: add the long line on the bottom row, scrolling.

Run `npm run sim` (or `npm run bar`) to check.

<details><summary>Hint: the shape of TODO 1</summary>

Copy the title line and change `id`, `x`, `text`, `color`, and add `align`:

```ts
{ id: "version", type: "text", x: 72, y: 0, align: "top_right", text: "v1", font: "small", color: GREY },
```
</details>

<details><summary>Hint: TypeScript says something about a comma</summary>

Each element in the array ends with `},` and the next starts with `{`. A missing comma between two
`}` `{` is the most common slip.
</details>

<details><summary>Hint: the long line doesn't scroll</summary>

It needs both `width: 72` and `scroll_rate: 900`. Without a width the text is simply cut off.
</details>

## Check yourself

The simulator shows three elements:
`title@0,0="BUSY BAR"  version@72,0="v1"  ticker@0,8="Learning to draw text on a 72x16 screen"`
(your ids may differ).
On the bar, the bottom line scrolls.

## Stretch

- Add `scroll_start_delay: 2000` so the bottom line waits two seconds before scrolling.
- Make the title `"bold"`. Does it still fit next to "v1"?

## Solution

[`solution/main.ts`](solution/main.ts). `cp solution/main.ts src/main.ts` to run it (overwrites yours).

**Next:** [03 · Functions](../03-functions)
