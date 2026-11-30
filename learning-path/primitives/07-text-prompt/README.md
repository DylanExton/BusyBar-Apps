# P07 · Text prompt

**You'll learn:** making your own Promises with `new Promise` and `resolve`, writing an app as a
sequence of `await`s, taking turns with the controls, and the difference between a widget and a
*dialog*.

**The app:** asks your name (and remembers it between runs), then a lucky number on a digits-only
keyboard, then says hi. All of it with one function, `ask()`, that you write on top of P06's keyboard.

```
Your name?_                    →    Lucky number?_        →    Hi Dylan!
  w   x   y   z  [a]  b   c ...       7   8   9  [0]  1 ...       Lucky 7
```

While a question is open the controls are the keyboard's (P06): hold Start to answer, Back with
nothing typed to give up.

## Concepts

**Widget or dialog?** P06's keyboard is a widget: the app has to pass it every event, redraw it, and
check each time whether typing is finished. That's fine on one screen, but an app that asks three
questions would need all of that three times. A *dialog* wraps it up into one question with an answer:

```ts
const name = await ask(input, { prompt: "Your name?" });
```

**`new Promise`.** You've `await`ed promises from `fetch` and settings (main path 11 and 12). Here you
make one. `new Promise((resolve) => { ... })` runs the function straight away, and the promise stays
pending until you call `resolve(value)`. Whoever is `await`ing it continues then, with that value.
`ask()` opens the keyboard and only calls `resolve` from the input handler, when Start is held.

**Taking turns with the controls.** `listen("input", ...)` can only be called once per app. The
provided `InputStack` (`src/lib/input.ts`) is that one listener, and gives each event to whatever was
pushed last. `ask()` pushes its handler when it opens and removes it (`pop()`) when it closes, so
whatever was underneath gets the controls back. Dialogs on phones and computers work the same way.

**An app as a conversation.** With `async`/`await`, `main()` reads top to bottom: ask the name, ask the
number, show the greeting, wait for a tap, quit. Each `await` waits for the controls, but nothing
freezes: the bar keeps running, the cursor keeps blinking, and the app carries on when the answer comes.

**Cleaning up in one place.** `finish()` is the only way out of `ask()`: it stops the blink, gives the
controls back, then resolves. Doing all three every time means a closed prompt never leaves a timer or
a handler behind.

## Tasks

1. TODO 1–3 in `prompt.ts`: the blink, the handler, resolving.
2. TODO 4: `waitForTap()`, the same pattern in five lines.
3. TODO 5 in `main.ts`: the name, saved between runs.
4. TODO 6: the lucky number, asked again until it isn't empty.

<details><summary>Hint: TODO 2</summary>

```ts
const pop = input.push((event) => {
  const result = keyboard.handle(event);
  if (result === "done") finish(keyboard.text);
  else if (result === "cancel") finish(null);
  else draw();
});
```

`finish` is declared a few lines further down. That's fine: the handler only runs later, on a key
press, by which time it exists.
</details>

<details><summary>Hint: TODO 6</summary>

`null` (gave up) and `""` (answered with nothing) are different. Keep asking while it's `""`:

```ts
let lucky: string | null = "";
while (lucky === "") {
  lucky = await ask(input, { prompt: "Lucky number?", charsets: [alphabet("0", "9")], maxLength: 3 });
}
if (lucky === null) { quit(); return; }
```
</details>

## Check yourself

`npm run sim`: type a name and hold Start (shift+S). You should see `localStorage["name"] = ...` and
then `Lucky number?` with digits on the strip. Holding Start with nothing typed asks again. Then:
`top@0,0="Hi ...!"`, and any button quits.

Run it as a returning user with a saved name:

```sh
npm run sim -- --storage '{"name":"Dylan"}'
```

It should say `Welcome back` and skip the name question.

## Stretch

- Hold OK on the greeting to forget the name (`localStorage.removeItem`).
- Offer to change a saved name with `ask()`'s `initial` option, so it can be edited rather than retyped.
- `confirm(input, "Sure?")`: a yes/no dialog that resolves to `true` or `false`. The solution has one
  and uses it for "Change name?".

## Solution

[`solution/`](solution). `cp solution/*.ts src/` to run it (overwrites yours).

**Next:** [P08 · Pixel canvas](../08-pixel-canvas)
