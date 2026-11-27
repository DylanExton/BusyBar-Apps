# 05 · Buttons

**You'll learn:** listening for the bar's controls, `if`, comparing values, and quitting properly.

**The app:** shows the last control you used and counts OK taps. Back closes it.

```
ok short          3
Back quits
```

## Concepts

**`listen("input", handler)`** calls `handler(event)` for every button press and encoder turn. While
it's listening, the app stays open. It returns `unbind`, a function that stops listening. Call it
and (if nothing else is pending) the app closes.

**Events** have a `key` and an `action`:

| key | actions |
| --- | ------- |
| `"ok"`, `"start"`, `"back"` | `"press"` (went down), `"short"` (a tap, sent on release), `"long"` (held), `"repeat"` (still held), `"release"` (let go) |
| `"encoder"` | the wheel; `event.delta` is +1 or -1 per click |

A tap gives three events: press, short, release. Usually you react to `"short"`.
Back is special: **holding** Back always force-quits your app (the bar does that, not you).

**`if`** runs code only when a condition is true. `===` means "is equal to", `&&` means "and".

**The screen helper.** From here on, `show(elements)` in `src/lib/screen.ts` replaces
`device.DisplayDraw`. You pass everything that should be on screen; it removes elements you stopped
drawing, and sends only one request at a time, which matters when buttons arrive faster than the bar
can draw. `clearAll()` removes everything. Have a read of it.

**Quitting.** Set `stopped = true`, `clearAll()`, then `setTimeout(unbind, 0)`. The `stopped` flag
makes the handler ignore the release event that follows Back's tap, which would otherwise draw over
the cleared screen. `setTimeout(..., 0)` waits until the handler has finished before unbinding.

## Tasks

1. TODO 1: show the key and action of every event.
2. TODO 2: count OK taps.
3. TODO 3: quit on Back.

<details><summary>Hint: TODO 1</summary>

```ts
last = `${event.key} ${event.action}`;
```
</details>

<details><summary>Hint: Back closes the app but the screen flickers back</summary>

Make sure TODO 3 ends with `return;`, so `draw()` at the bottom doesn't run after `clearAll()`, and
that `stopped = true` comes first.
</details>

## Check yourself

`npm run sim`, then press keys. Enter is a tap on OK, Space on Start, Backspace on Back, the arrow
keys turn the encoder, and shift+O holds OK. After Backspace you should see
`input handler detached` and the simulator stop.

## Stretch

- Watch the events for one tap: press, short, release. When would you want `"press"` instead of `"short"`?
- Hold OK (shift+O in the simulator). Count holds separately from taps.

## Solution

[`solution/main.ts`](solution/main.ts). `cp solution/main.ts src/main.ts` to run it (overwrites yours).

**Next:** [06 · Encoder counter](../06-encoder-counter)
