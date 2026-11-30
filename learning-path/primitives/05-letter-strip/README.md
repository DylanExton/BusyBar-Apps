# P05 · Letter strip

**You'll learn:** drawing a *window* onto a longer list, working out positions from slot numbers,
choosing element ids so updates don't need clearing, `z_index`, and `continue`.

**The app:** a scrolling a–z strip along the bottom row with the selected letter in a lit box in the
middle. Turn to slide the letters through the box; OK picks one and adds it to the top row.

```
busy                         2/26
  w   x   y   z  [a]  b   c   d   e
```

| control | does |
| ------- | ---- |
| turn | slide the strip |
| tap OK | pick the letter in the box |
| tap Start | wrapping round at the ends on / off (once you've done TODO 3) |
| tap Back | quit |

## Concepts

**A window onto a list.** 26 letters don't fit across 72 pixels, but 9 do (8 pixels each). So the
strip draws the selected letter and four on each side. The screen has 9 *slots*, numbered 0 to 8,
and the middle one (4) always holds the selected letter:

```
slot:     0   1   2   3   4   5   6   7   8
letter: i-4 i-3 i-2 i-1   i i+1 i+2 i+3 i+4      (i = the selected index)
```

So slot `s` shows `chars[index + (s - 4)]`, wrapped with `wrap()` from P04 so the slots left of `a`
show `w x y z`.

**Positions from slot numbers.** Slot `s` starts at `s * SLOT` pixels. With `align: "top_mid"`, x is
the *middle* of the text, so `s * SLOT + SLOT / 2` centres each letter in its slot, whatever its
width.

**Ids by slot, not by letter.** The 9 text elements are `strip-0` to `strip-8`. Turning gives the same
ids new text, so the bar updates them in place. If the ids were the letters (`strip-a`), every turn would
remove one element and add another, and the display queue would have to clear the old one first.

**`z_index`** sets what's drawn on top: the lit box is `0` and the letters `1`, so the selected letter
appears over its box. It's black, which on the bar means unlit: a letter-shaped hole in the box.

**`continue`** skips the rest of the loop body for this slot and goes on to the next one. TODO 3 uses
it to leave empty slots at the ends when wrapping is off.

## Tasks

1. TODO 1 in `strip.ts`: which character goes in each slot.
2. TODO 2: the lit box.
3. TODO 3 (stretch, but needed for Start to do anything): empty ends when `wrapAround` is false.
4. TODO 4 in `main.ts`: pick a letter.

<details><summary>Hint: TODO 1</summary>

```ts
const charIndex = wrap(index + (slot - centre), chars.length);
```
</details>

<details><summary>Hint: TODO 3</summary>

Work out the index before wrapping, and check it:

```ts
const unwrapped = index + (slot - centre);
if (!wrapAround && (unwrapped < 0 || unwrapped >= chars.length)) continue;
const charIndex = wrap(unwrapped, chars.length);
```
</details>

## Check yourself

At the start the simulator shows `strip-0@4,8="w"` through `strip-3@28,8="z"`, then
`strip-box@32,8=<rect 8x8 filled>` and `strip-4@36,8="a"`. One → moves everything along by one letter
(`strip-4@36,8="b"`), and Enter adds `b` to `picked`. With wrapping off (after TODO 3), at `a` the
slots 0 to 3 disappear.

## Stretch

- Letters further from the middle get dimmer: pick the colour's opacity from
  `Math.abs(slot - centre)`. The solution does this one.
- A strip of every printable character, `alphabet(" ", "~")`: 95 of them. Copy `accel.ts` from P02
  into `src/lib/` so a fast turn gets across it quickly.

## Solution

[`solution/`](solution). `cp solution/*.ts src/` to run it (overwrites yours).

**Next:** [P06 · Keyboard](../06-keyboard)
