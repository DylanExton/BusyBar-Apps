# P06 · Keyboard

**You'll learn:** combining primitives into a bigger one, measuring text with `textWidth()`, showing
the end of text that's too long, getters, a blinking cursor, and designing controls when you only have
a wheel and three buttons.

**The app:** a keyboard. The letter strip from P05 is on the bottom row; what you've typed, with a
blinking cursor, is on the top row. Hold Start when you're done and it shows what you typed.

```
hello wor_
  s   t   u   v  [w]  x   y   z   a
```

| control | does |
| ------- | ---- |
| turn | pick a character |
| tap OK | type it |
| hold OK | type a space |
| tap Start | next set: `abc`, `ABC`, `123`, `.,!` |
| hold Start | done |
| tap Back | delete the last character (with nothing typed: quit) |

## Concepts

**Designing the controls.** The bar has a wheel and three buttons, and holding Back is taken by the
firmware (it force-quits the app). That leaves six actions: turn, tap and hold OK, tap and hold Start,
tap Back. The common ones get taps (type, switch set, delete) and the rarer ones holds (space, done).
Back doing two jobs (delete, or quit when there's nothing to delete) is the same as on a phone.

**One primitive built from others.** `Keyboard` holds the state (text, set, index) and handles the
keys, but draws with `letterStrip()` from P05 and moves with `wrap()` from P04. It looks almost like
P03's `Widget`, except `handle()` returns what happened (`"typing"`, `"done"` or `"cancel"`) instead of
`true` or `false`, because the app needs to know when typing is finished.

**`textWidth(text, "small")`** gives the width of text in pixels, as the bar will draw it. Two uses here:

- **Where the cursor goes:** straight after the text, at `x = textWidth(visible, "small")`.
- **Long text:** about 14 characters fit on a row. Past that, show the *end*, the part being typed,
  by dropping characters from the front until it fits. That's `fitTail()`.

`textWidth()` needs the font's measurements bundled into the app. The build only bundles fonts written
out as `font: "small"` somewhere in `src/` (see the JS app guide), which this exercise does.

**Getters.** `private get chars()` is read like a property (`this.chars`) but worked out each time,
so it always matches the current set.

**The blink** is an interval that flips `cursorOn` every 500 ms and redraws. Like every interval, it
keeps the app running until it's cleared, so clear it on quit and when typing is done.

## Tasks

1. TODO 1 in `keyboard.ts`: `fitTail()`.
2. TODO 2–5: typing, space, delete, switching set.
3. TODO 6: show the end of long text, and place the cursor.
4. TODO 7–8 in `main.ts`: the blink, and stopping it.

<details><summary>Hint: TODO 1</summary>

```ts
let tail = text;
while (tail.length > 0 && textWidth(tail, "small") > width) tail = tail.slice(1);
return tail;
```
</details>

<details><summary>Hint: TODO 5</summary>

```ts
this.set = wrap(this.set + 1, this.charsets.length);
this.index = Math.min(this.index, this.chars.length - 1);
```
</details>

## Check yourself

In the simulator: Enter types `a` and the cursor moves to `kb-cursor@4,7`. Space switches to capitals
(the strip shows `W X Y Z [A] B C D E`). Type about 15 characters and the start of `kb-text` should drop off as
the end comes in. Backspace with nothing typed quits.

The blink redraws every half second, so the simulator prints a lot of screens. Holding the arrow keys
is a quick way to see the strip move.

## Stretch

- Show which set you're in (`abc`, `ABC`...) at the right of the top row, and keep the text clear of
  it. The solution does this one, and P07 uses it.
- Hold Start shows `done?` first, and a second hold finishes, so a slip doesn't end it.
- After a space, jump the strip to `t`, the most common first letter in English.

## Solution

[`solution/`](solution). `cp solution/*.ts src/` to run it (overwrites yours).

**Next:** [P07 · Text prompt](../07-text-prompt)
