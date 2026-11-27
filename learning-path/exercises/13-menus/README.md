# 13 · Menus

**You'll learn:** `.map()` to turn one list into another, functions as values (callbacks), nested
menus, saving an object as JSON, and setting the display's brightness.

**The app:** a desk sign with a menu. Tap OK on the sign:

```
Menu
├── Status: Busy        → Busy / Free / In a meeting / Focus time
├── Colour: Auto        → Auto (each status's own) / White / Orange / Blue
└── Brightness: 60%     → 10% … 100%
```

Turn to move, tap OK to choose, tap Back to go up a level. Choices are saved.

## Concepts

**The `Menu` helper** (`src/lib/menu.ts`) does the drawing and the controls. You give it a list of
items, each a label and a function to run when it's chosen:

```ts
menu.push([
  { label: "Free", select: () => { saved.status = 1; menu.close(); } },
  ...
]);
```

- `menu.push(items, selected)` opens a list (on top of the current one, if any)
- `menu.back()` goes up a level, `menu.close()` closes it all
- `menu.replace(items)` swaps the current list, e.g. to refresh its labels
- `menu.handle(event)` uses an input event if the menu is open, and returns whether it did
- `menu.render()` gives the elements to `show()`

**Functions as values.** `select: openStatus` passes the function itself, to be called later.
`select: openStatus()` would call it right now. That difference trips everyone up once.

**`.map()`** makes a new array by transforming each item:

```ts
[10, 20, 30].map((n) => `${n}%`)   // ["10%", "20%", "30%"]
STATUSES.map((status, i) => ({ label: status.label, select: () => choose(i) }))
```

The second argument, `i`, is the item's index. Note the `({ ... })`: brackets around an object
returned by an arrow function, or JavaScript reads the `{` as the start of a code block.

**Saving an object.** `src/lib/storage.ts` has `readJson(key, fallback)` and `writeJson(key, value)`,
which turn the object into JSON text for `localStorage` and back. One key for all the app's choices.

**Brightness.** `device.DisplayBrightnessSet({ value: 60 })` (or `"auto"`) changes the whole display,
not only your app. Over-the-top colours and brightness are a lot on a desk; 40–60% is comfortable.

## Tasks

1. TODO 1 and 3: the Colour and Brightness items in the top menu.
2. TODO 2: `openColour()`.
3. TODO 4: `openBrightness()`.

<details><summary>Hint: openColour()</summary>

Copy `openStatus()` and change what's needed:

```ts
const items = COLOURS.map((colour, i) => ({
  label: colour[0],
  select: () => {
    saved.colour = i;
    save();
    menu.back();
    menu.replace(topItems());
  },
}));
menu.push(items, saved.colour);
```
</details>

<details><summary>Hint: why back() and then replace()?</summary>

`back()` returns to the top menu, but its labels were made when it opened ("Colour: Auto").
`replace(topItems())` rebuilds them with the new choice.
</details>

<details><summary>Hint: highlighting the current brightness</summary>

`BRIGHTNESS.indexOf(saved.brightness)` gives its position in the list.
</details>

## Check yourself

In the simulator: Enter opens the menu, arrows move, Enter chooses, Backspace goes back. Each choice
prints `localStorage["sign"] = {...}`, and brightness prints `brightness set to 40`. Restart with a
saved state:

```sh
npm run sim -- --storage '{"sign":"{\"status\":2,\"colour\":0,\"brightness\":40}"}'
```

## Stretch

- Turn the encoder on the sign (menu closed) to cycle statuses directly.
- Restore the old brightness on quit. Read it first with
  `await device.DisplayBrightnessGet()`, whose `value` is `"auto"` or a number as text.

## Solution

[`solution/main.ts`](solution/main.ts). `cp solution/main.ts src/main.ts` to run it (overwrites yours).

**Next:** [14 · Pomodoro](../14-pomodoro)
