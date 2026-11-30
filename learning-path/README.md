# BUSY Bar learning path

Fourteen small apps that take you from "what is a variable?" to a complete, polished BUSY Bar app.
Each one adds one or two new ideas, and each comes with a starter to finish, hints, and a solution.

No JavaScript experience needed. You'll write **TypeScript**, which is JavaScript plus labels
for what kind of value things are (`count: number`). Those labels let your editor catch mistakes
before you ever reach the bar.

## Setup (once)

You need [Node.js](https://nodejs.org/) 24 (`node --version` to check). Then:

```sh
cd learning-path
npm install
```

What that does: downloads the tools listed in `package.json` into `node_modules/`:

- `@busy-app/cli` (the `busy-cli` command), which builds apps and installs them on the bar;
- `@busy-app/busy-lib`, the library your app uses to talk to the bar;
- `typescript`, which checks your code.

It's installed once here, and `tools/link-exercises.mjs` (run automatically afterwards) links every
exercise, in `exercises/` and `primitives/`, to that one copy, so you don't need an install for each.

Open the `learning-path` folder in your editor (VS Code or Cursor). The red squiggles and the
pop-ups you get when hovering over code come from TypeScript, and they're the fastest way to learn
what something is.

## The path

| #  | Exercise | You'll learn |
| -- | -------- | ------------ |
| 01 | [Hello Bar](exercises/01-hello-bar) | The build → install → run loop, values, the screen's coordinates |
| 02 | [Drawing text](exercises/02-drawing-text) | Elements, fonts, alignment, colours, scrolling text |
| 03 | [Functions](exercises/03-functions) | Functions, parameters, objects, template strings |
| 04 | [Timers](exercises/04-timers) | `setTimeout`, `setInterval`, and when an app closes |
| 05 | [Buttons](exercises/05-buttons) | Listening for input, `if`, and quitting properly |
| 06 | [Encoder counter](exercises/06-encoder-counter) | The wheel, keeping numbers in range, wrapping around |
| 07 | [Message board](exercises/07-message-board) | Arrays, indexes, starting and stopping intervals |
| 08 | [Shapes](exercises/08-shapes) | Rectangles, progress bars, layout helpers |
| 09 | [Stopwatch](exercises/09-stopwatch) | State machines, measuring time with `Date.now()` |
| 10 | [Reaction game](exercises/10-reaction-game) | Randomness, saving data with `localStorage` |
| 11 | [Settings](exercises/11-settings) | `settings.json`, `async`/`await`, the status LED |
| 12 | [Fetch](exercises/12-fetch) | Getting live data from the internet, handling errors |
| 13 | [Menus](exercises/13-menus) | Lists with `.map()`, nested menus, display brightness |
| 14 | [Pomodoro](exercises/14-pomodoro) | Capstone: everything together in a real app |

Do them in order: each one assumes the ones before it. 01–05 are the foundation; after 05 you can
build simple apps, after 10 most apps, and after 14 you're ready for the [JS app guide](../js-app-guide).

## How each exercise works

```
exercises/05-buttons/
├── README.md          read this first: what you'll learn, tasks, hints
├── package.json       the npm commands for this exercise
├── src/
│   ├── main.ts        ← your work happens here
│   ├── lib/           helpers that are provided (read them, no need to edit)
│   └── appmeta/       manifest.json: the app's id and name (and settings.json in 11)
└── solution/
    └── main.ts        one possible answer
```

1. Read the exercise's `README.md`.
2. Open `src/main.ts`. Comments explain each new idea; `TODO` marks what you write.
3. `npm run typecheck` until it's clean, then `npm run sim` or `npm run bar` to try it.
4. Stuck? Open the hints in the README one at a time. Still stuck? Compare with `solution/main.ts`.
5. Try a stretch goal or two. That's where it sticks.

## The commands

Run these from inside an exercise folder (`cd exercises/01-hello-bar`).

| Command | What it does |
| ------- | ------------ |
| `npm run typecheck` | Runs TypeScript over your code. No output means no problems. Fast, so run it often. |
| `npm run sim` | Builds the app and runs it on your computer against a pretend bar that prints each screen as text. Use the arrow keys, Enter, Space and Backspace as the controls. No bar needed. |
| `npm run bar` | Builds, installs and starts the app on the real bar (over USB). |
| `npm run build` | Only builds: compiles `src/` into one package, `dist/<app id>.tgz`. |
| `npm run app:install` | Uploads `dist/<app id>.tgz` to the bar and installs it. Doesn't build first! |
| `npm run app:run` | Starts the installed app on the bar. |
| `npm run app:stop` | Quits whatever app is running on the bar. |
| `npm run app:uninstall` | Removes this app from the bar. |

`npm run <name>` runs the command written under `"scripts"` in that folder's `package.json`. Open it
to see the real commands: they're all `busy-cli` (or a small script in `tools/`).

**Over Wi-Fi** instead of USB, give the bar's address after `--` (npm passes everything after `--`
on to the command):

```sh
npm run bar -- --addr 192.168.1.50
npm run app:stop -- --addr 192.168.1.50
```

Wi-Fi access has to be turned on in the bar's web UI, under HTTP API → "Over Wi-Fi". If you set a
password there, add `--password <it>`.

### The simulator

`npm run sim` is the quickest way to try things. It prints every change to the screen:

```
[  0.3s] >> tap ok
[  0.3s] screen: last@0,0="ok short"  taps@72,0="1"  help@0,8="Back quits"
```

`last@0,0="ok short"` means the element with id `last`, at x 0, y 0, says "ok short". When your app
quits, it says so and stops. It can't show real pixels, fonts or colours, so always try the finished
version on the bar too. Options are listed at the top of `tools/simulate.mjs`.

## A JavaScript and TypeScript cheat sheet

```ts
const name = "Dylan";           // a value that never changes
let count = 0;                  // a value that can change
count = count + 1;              // or: count += 1

let label: string = "hi";       // ": string" is the type. Usually TypeScript works it out itself.
let timer: number | undefined;  // "|" means "or": a number, or nothing yet

if (count > 3 && name === "Dylan") {   // === is "equals", !== "not equal", && "and", || "or"
  console.log(`count is ${count}`);    // a template string: `...${value}...` uses backticks
} else {
  console.log("not yet");
}

function add(a: number, b: number): number {   // takes two numbers, returns a number
  return a + b;
}
const double = (n: number) => n * 2;           // an arrow function: a shorter way to write one

const colours = ["red", "green"];  // an array (a list). colours[0] is "red", colours.length is 2
const point = { x: 1, y: 2 };      // an object (named values). point.x is 1
```

The [MDN JavaScript guide](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide) is the
best place to look things up. Ignore anything about the DOM, `document` or `window`: that's for web
pages, and the bar doesn't have them.

### What's different on the bar

The bar runs your app in [JerryScript](https://jerryscript.net/), a JavaScript engine made for small
devices. It has standard JavaScript, plus `console.log`, timers (`setTimeout`, `setInterval`),
`fetch`, `localStorage`, and `listen("input", ...)` for the controls. It doesn't have Node's `fs` or
`process`, or a browser's `document`. Memory is small (128 KiB by default), so keep data small.

## Troubleshooting

**`npm run typecheck` shows errors.** Read the first one: it names the file, line and column, e.g.
`src/main.ts(12,5)`. Fix that one first, as the rest are often caused by it.

**`No BUSY Bar at 10.0.4.20`.** The bar isn't connected over USB, or you're on Wi-Fi: add
`-- --addr <the bar's IP>`.

**Install fails with `UND_ERR_RES_CONTENT_LENGTH_MISMATCH`.** It's a quirk in how the bar answers
uploads. `npm run bar` already tries twice. If it keeps happening, upload with curl instead, which
doesn't mind. From the exercise folder (put your app's id in the file name, it's in `src/appmeta/manifest.json`):

```sh
npm run build
curl -i -X POST -H 'Content-Type: application/octet-stream' \
  --data-binary @dist/app.learn.01-hello-bar.tgz http://10.0.4.20/api/apps/stage
# the answer contains "install_key": <number>. Use it here:
curl -i -X POST "http://10.0.4.20/api/apps/install?install_key=<number>"
npm run app:run
```

**`SELF_SIGNED_CERT_IN_CHAIN` or other certificate errors** (on networks that inspect HTTPS
traffic, like some work networks): run `export NODE_OPTIONS=--use-system-ca` first.

**The app shows nothing / closes immediately.** An app closes as soon as it has nothing pending (no
timer, input listener or download). Exercise 04 explains this. Also check that `main()` is called at
the bottom of `main.ts`.

**The app won't quit.** Something is still pending: an interval you didn't clear, or the input
listener. Hold Back to force it closed. `npm run sim` shows what's still running.

## After the path

- Do the second path, [primitives](primitives): eight apps that each build a reusable control, from a
  box you fill with the wheel to a scrolling a–z keyboard and a pixel canvas. It uses this setup.
- Read the [JS app guide](../js-app-guide): the reference for everything here, with reusable helpers.
- Start your own app: `npm create @busy-app/app@latest my-app`. It's set up like these exercises,
  with its own `npm install`.
- See a full app: [tfl-tube-ticker-js](../tfl-tube-ticker-js).
