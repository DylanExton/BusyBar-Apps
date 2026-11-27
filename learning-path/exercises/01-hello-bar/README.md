# 01 · Hello Bar

**You'll learn:** how an app gets from your computer onto the bar, what a value and a function are,
and where things go on the 72 × 16 pixel screen.

**The app:** shows "Hello!" in the middle of the screen for 15 seconds, then closes.

This one already works. Get it running first, then change it.

## Step 1: run it

From this folder (`learning-path/exercises/01-hello-bar`):

```sh
npm run typecheck
```

TypeScript reads `src/main.ts` and checks that everything fits together: that you didn't misspell a
name, pass text where a number goes, and so on. **No output means no problems.** It never changes your
files or talks to the bar, so run it as often as you like.

```sh
npm run sim
```

Builds the app and runs it on your computer, against a pretend bar. You'll see:

```
[  0.1s] screen: greeting@36,8="Hello!"
...
[ 15.1s] nothing left running: on the bar, the app would now close
```

That's the element with id `greeting`, at x 36, y 8, showing "Hello!". Press `q` to stop early.

Then on the real bar, connected over USB:

```sh
npm run bar
```

That's three steps, and each prints what it's doing:

1. **`busy-cli build`** compiles your TypeScript into the JavaScript the bar runs, and packs it with
   `src/appmeta/manifest.json` into one file, `dist/app.learn.01-hello-bar.tgz`. That file *is* your app.
2. **`busy-cli app install`** uploads that file to the bar at 10.0.4.20 (its address over USB) and
   installs it. It now appears in the bar's app list as "L01 Hello Bar".
3. **`busy-cli app run`** starts it.

Over Wi-Fi, add the bar's address: `npm run bar -- --addr 192.168.1.50`. The `--` tells npm "the rest
is for the command, not for npm".

You can also run the steps on their own: `npm run build`, `npm run app:install`, `npm run app:run`.
Note that `app:install` doesn't build, so on its own it installs whatever you built last.

## Step 2: read the code

Open `src/main.ts`. Every line is explained in comments. Things to notice:

- **The screen**: x goes from 0 (left) to 72 (right), y from 0 (top) to 16 (bottom). (36, 8) is the middle.
- **Colours** are `#RRGGBBAA`: red, green, blue and opacity, each from `00` to `FF` in hexadecimal.
- **`device.DisplayDraw(...)`** sends a request to the bar asking it to draw. The app talks to the bar
  over the same HTTP API that `busy-cli` uses, just from the inside.
- **The `setTimeout`** at the end is what keeps the app open: the bar closes an app as soon as it
  has nothing left to do. Exercise 04 is all about this.

`src/appmeta/manifest.json` is the app's ID card: `id` must be unique on the bar, `name` is what the
app list shows.

## Tasks

Do these one at a time, and run `npm run sim` or `npm run bar` after each to see the change.

1. Change the text to greet yourself, e.g. `"Hi Dylan!"`.
2. Make it orange: `"#F08000FF"`.
3. Keep the app open for 30 seconds instead of 15.
4. Try `"tiny"`, `"bold"` or `"large"` as the font. Which still fit?

<details><summary>Hint: where's the 15 seconds?</summary>

`const SHOW_FOR_MS = 15000;` near the top. Times are in milliseconds, so 30 seconds is `30000`.
</details>

<details><summary>Hint: the font name is red-underlined</summary>

Hover over it: TypeScript lists the allowed names. Font names are text, so they need quotes: `font: "bold"`.
</details>

<details><summary>Hint: my text is cut off</summary>

The screen is only 72 pixels wide, about 14 characters in the small font. Shorter text, a smaller
font, or wait for exercise 02 (scrolling).
</details>

## Check yourself

- `npm run typecheck` prints nothing.
- On the bar: your greeting, your colour, for 30 seconds, then the app closes by itself.

## Stretch

- Try putting the text at (0, 0) without `align`. Where does it end up? Then try `align: "bottom_right"`
  at (72, 16).
- Change `name` in `src/appmeta/manifest.json`, rebuild and reinstall. Find it in the bar's app list.

## Solution

[`solution/main.ts`](solution/main.ts). To run it: `cp solution/main.ts src/main.ts` (this overwrites
your version, so copy yours somewhere first if you want to keep it).

**Next:** [02 · Drawing text](../02-drawing-text)
