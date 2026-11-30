# P03 · Colour mixer

**You'll learn:** classes that hold their own state, `implements` and interfaces, *focus* (several
widgets on one screen, one of them getting the input), passing events to a widget first, and hex
numbers.

**The app:** red, green and blue sliders, a swatch of the mixed colour and its hex code. The
focused slider has the bright border, and the bottom right says which one it is.

```
+-+ +-+ +-+  +---+   #F08000
| | | | | |  |███|
|█| |█| | |  |███|     R 240
+-+ +-+ +-+  +---+
```

| control | does |
| ------- | ---- |
| turn | change the focused slider (fast turns move further) |
| tap Start | focus the next slider |
| tap OK | focus the previous slider |
| hold OK | blink the status LED in the mixed colour |
| tap Back | quit |

## Concepts

**From function to widget.** `fillBox()` from P01 only draws: you hand it a value. A `Slider` *has*
a value, and changes it when the encoder turns. Something with state and behaviour is a good fit for
a class (you used the provided `Menu` class in exercise 13; now you write one).

**The `Widget` interface** in `src/lib/widget.ts` is the shape every interactive primitive in this
path has:

```ts
interface Widget {
  handle(event: BusyInputEvent): boolean; // "did I use this event?"
  render(focused: boolean): Element[];    // "what do I look like?"
}
```

`class Slider implements Widget` makes TypeScript check that Slider really has both. The app doesn't
need to know what a widget is inside: it only calls `handle()` and `render()`. P06's keyboard has the
same shape.

**Focus** is just an index: `focus = 1` means the second slider gets the encoder. The app draws every
slider, telling each whether it's focused, and passes input only to the focused one.

**Widget first, then the app.** `if (sliders[focus].handle(event)) ... else if (isTap(event, "start"))`
offers each event to the focused widget. A slider only uses the encoder, so it returns `false` for
buttons and the app gets those. This way of dividing up the controls is how every screen with more
than one control works.

**Hex colours.** `#F08000` is three numbers from 0 to 255, each written as two base-16 digits:
`F0` = 15 × 16 + 0 = 240. `(240).toString(16)` gives `"f0"`. Small numbers give one digit (`8` → `"8"`),
so add a `"0"` in front to keep it two characters.

**Wrapping backwards.** In JavaScript `-1 % 3` is `-1`, not `2`. Add the length first:
`(focus - 1 + n) % n`.

## Tasks

1. TODO 1–2 in `slider.ts`: `handle()` and `render()`.
2. TODO 3 in `main.ts`: `toHex()`.
3. TODO 4–5: moving the focus.

<details><summary>Hint: TODO 1</summary>

```ts
if (event.key !== "encoder") return false;
this.value = clamp(this.value + this.accel(event.delta), 0, this.options.max);
return true;
```
</details>

<details><summary>Hint: TODO 3</summary>

```ts
const hex = Math.round(n).toString(16);
return (hex.length === 1 ? `0${hex}` : hex).toUpperCase();
```
</details>

## Check yourself

At the start the simulator shows `hex@72,0="#F08000"` and `channel@72,8="R 240"`, with
`r-fill@1,2=<rect 5x13 filled>`. Space moves to `G 128`, and a left arrow then gives `G 127` and
`#F07F00`. Enter from R goes back round to `B 0`.

The simulator doesn't show colours, so check on the bar that the focused border is the bright one and
the swatch matches the hex code.

## Stretch

- A fourth slider for brightness, from 0 to 100, that scales all three channels.
- Hold Start to save the colour in `localStorage`, and load it when the app starts. The solution
  does this one.

## Solution

[`solution/`](solution). `cp solution/*.ts src/` to run it (overwrites yours).

**Next:** [P04 · Letter wheel](../04-letter-wheel)
