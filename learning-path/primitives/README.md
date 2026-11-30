# Primitives: a second learning path

Eight apps that each build a reusable piece of interface for the BUSY Bar: a box you fill by turning
the wheel, a scrolling a–z strip, a keyboard, a pixel canvas. They're *primitives*: small pieces with
one job that you can drop into any app.

The bar has a 72×16 screen, a wheel and three buttons, and no touchscreen or keys. Most of what an app
needs (picking a number, choosing a colour, typing a name) has to be built from those. This path is
about building those pieces well, and about the ideas behind them: options objects, closures, classes,
focus, windows onto lists, measuring text, dialogs and promises.

## Before you start

Do the [main path](../README.md) first, at least to 13 (menus). This path assumes you know elements,
input events, timers, `localStorage` and `async`/`await`, and have seen a class.

Setup is shared with the main path: if you've run `npm install` in `learning-path/`, you're ready.
Each exercise works the same way too: `README.md` first, `TODO`s in `src/`, then `npm run typecheck`,
`npm run sim` or `npm run bar` from inside the exercise's folder.

## The path

| #   | Exercise | You build | You'll learn |
| --- | -------- | --------- | ------------ |
| P01 | [Fill box](01-fill-box) | a rectangle that fills from any edge as the wheel turns | what makes a primitive, modules, options with defaults, union types, `switch` |
| P02 | [Acceleration](02-acceleration) | turn slowly for 1, spin for 10 | closures, functions that return functions, timing events |
| P03 | [Colour mixer](03-colour-mixer) | a `Slider` widget, three of them on one screen | classes, `implements`, focus, routing input to a widget first |
| P04 | [Letter wheel](04-letter-wheel) | a–z wheels for a combination lock | characters as numbers, wrapping both ways, `.map()` and `.join()` |
| P05 | [Letter strip](05-letter-strip) | the scrolling a–z strip | windows onto a list, positions from slots, element ids, `z_index` |
| P06 | [Keyboard](06-keyboard) | a keyboard: strip, text, cursor, four character sets | combining primitives, `textWidth()`, getters, designing controls |
| P07 | [Text prompt](07-text-prompt) | `await ask("Your name?")` | `new Promise`, dialogs, an input stack, apps as a sequence of `await`s |
| P08 | [Pixel canvas](08-pixel-canvas) | an etch-a-sketch, pixel by pixel (bonus) | `xpmbitmap`, flat 2D arrays, nested loops |

Each primitive is used again later: the fill box becomes P03's slider, the wheel's `wrap()` drives the
strip, the strip is the bottom half of the keyboard, and the keyboard is what `ask()` opens.

## How these exercises differ

```
primitives/06-keyboard/
├── README.md
├── src/
│   ├── keyboard.ts    ← the primitive: most of your work happens here
│   ├── main.ts        a small app that uses it (a TODO or two)
│   ├── lib/           everything provided, including the finished primitives from earlier exercises
│   └── appmeta/
└── solution/
    ├── keyboard.ts    one possible answer
    └── main.ts
```

- **The primitive is in its own file**, and `main.ts` is a small demo app using it. That separation is
  the point: the primitive mustn't know about the app.
- **`src/lib/` grows.** It holds the finished primitives from the exercises before (taken from their
  solutions), so you always build on working code, even if yours went differently.
- **Solutions are two files:** `cp solution/*.ts src/` runs one (overwriting yours).

## What makes a good primitive

Ideas that come up again and again in this path:

- **Options in, elements out.** A drawing primitive takes an options object and returns elements. It
  doesn't draw, listen or remember anything itself, so it works anywhere and any number of times.
- **An `id` prefix.** Every element id starts with the `id` option (`wide-fill`, `tall-fill`), so two
  copies on one screen don't overwrite each other.
- **Widgets keep their own state.** Things that change with input (a slider's value, the keyboard's
  text) live in a class with `handle(event)` and `render()`. The app decides who gets the input.
- **Dialogs wrap a widget into one question.** `await ask(...)` hides the keyboard's event handling
  behind a promise, so using it is one line.
- **Clean up in one place.** A timer or input handler a primitive starts, it stops, on every way out.

## After the path

- Use the keyboard in a real app: a settings screen where the TfL ticker's station is typed rather than
  picked from a list, or a message board you write on the bar itself.
- Collect your primitives into one `lib/` and copy it into new apps (`npm create @busy-app/app@latest`).
- The [JS app guide](../../js-app-guide) covers the device's limits (memory, fonts, which APIs apps can use).
