# 03 · Functions and variables

**You'll learn:** writing functions with parameters and return values, `let` versus `const`, the
spread operator `...`, and template strings.

**The app:** a name badge (name on top, role below, centred), then a different badge after 5 seconds.

## Concepts

**A function** is a recipe with blanks to fill in. You define it once:

```ts
function greet(name: string): string {
  return `Hello ${name}`;
}
```

and use it as often as you like: `greet("Dylan")`, `greet("Sam")`. `name: string` is a **parameter**
(a blank that must be text); `: string` after the brackets is what it **returns** (hands back).

**`const` and `let`.** `const` names a value for good. `let` makes a variable you can change later
(`shown = shown + 1`). Use `const` unless you need to change it.

**Template strings** use backticks and `${...}` to put values in text:
`` `Badge ${shown} of 2` ``. Ordinary quotes don't do this.

**Spread** `...` copies all the fields of an object into a new one, so you can add or override some:

```ts
const base = { x: 0, y: 0 };
const moved = { ...base, y: 8 };   // { x: 0, y: 8 }
```

**Types from the library.** `TextElement` comes from busy-lib and describes what a text element may
contain. Because `textAt` says it returns a `TextElement`, TypeScript will complain if you forget a field.

## Tasks

1. TODO 1: finish `badge()` so it returns two centred elements: name and role.
2. TODO 2: draw a second badge after 5 seconds.
3. TODO 3: `console.log` a message with a template string.

<details><summary>Hint: half transparent</summary>

Change the last two characters (the opacity) of the colour. `"#F08000FF"` becomes `"#F0800080"`.
Strings have `.slice()`: `color.slice(0, 7) + "80"` keeps `#RRGGBB` and adds `80`.
</details>

<details><summary>Hint: the whole of badge()</summary>

```ts
return [
  { ...textAt("name", SCREEN_WIDTH / 2, 0, name, color), align: "top_mid" },
  { ...textAt("role", SCREEN_WIDTH / 2, 8, role, color.slice(0, 7) + "80"), align: "top_mid" },
];
```
</details>

<details><summary>Hint: where does console.log go?</summary>

In `npm run sim` it prints in your terminal. On the bar it goes to the bar's log, so you won't see it
on screen. That's why apps show errors on the display.
</details>

## Check yourself

In the simulator: the first badge, then at 5 seconds the second one, and your log message.
Both rows centred (`name@36,0`, `role@36,8`).

## Stretch

- Add a third element to `badge()`: the first letter of the name in a corner. `name[0]` is the first character.
- Make the role read `` `${role} @ BUSY` ``.

## Solution

[`solution/main.ts`](solution/main.ts). `cp solution/main.ts src/main.ts` to run it (overwrites yours).

**Next:** [04 · Timers](../04-timers)
