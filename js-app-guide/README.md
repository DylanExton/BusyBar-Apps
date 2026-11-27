# Building JavaScript apps for the Busy Bar

A practical guide to writing apps that run on the Busy Bar itself, using [busy-tools](https://github.com/busy-app/busy-tools). It collects the steps, the rules the firmware imposes, and the gotchas found while porting [`tfl-tube-ticker`](../tfl-tube-ticker) to [`tfl-tube-ticker-js`](../tfl-tube-ticker-js).

```
js-app-guide/
├── README.md        this guide
├── helpers/         drop-in modules for src/lib/: display queue, input, menu, fetch, settings, storage, text
├── examples/        drop-in src/main.ts files, one topic each
└── tools/
    └── simulate.mjs run a built app in Node against a mock bar
```

Official references: the firmware's [JavaScript Applications](https://github.com/busy-app/busybar-firmware/blob/dev/documentation/JavaScript%20Applications.dox.md) doc and the [HTTP API](https://docs.busy.app/bar/dev/http-api). The bar also serves its API docs at `http://10.0.4.20/docs` over USB.

## 1. What a JS app is

- A folder installed on the bar (`/ext/user_assets/<app-id>/`) with `appmeta/manifest.json` and `scripts/main.js`. It shows up in the bar's **Apps** menu.
- It runs in [JerryScript](https://jerryscript.net/), an embedded JavaScript engine. **Not Node, not a browser**: no `fs`, `process`, `window` or `document`. You get standard ECMAScript plus `console`, timers, `fetch` (with `Request`, `Response`, `Headers`, `URL`), `localStorage` and `listen()` for input.
- It talks to the bar through the same HTTP API as an external script, on `http://localhost`. Only a subset of endpoints is allowed from inside an app: `display/draw`, `display/brightness`, `audio/play`, `audio/volume`, `apps/settings` (read only), `storage` (sandboxed), `busy`, `time`, `wifi/status`, `version`, `status/*` and a few more.
- `fetch` can reach the internet over HTTPS when the bar is on Wi-Fi.
- Installing an app needs **no firmware flashing**: it's uploaded over the HTTP API. The firmware only has to support the manifest's `api_version` (check `http://10.0.4.20/api/version`).

## 2. Create, build, install

Node 24 is required (Node 26 breaks the build).

```sh
npm create @busy-app/app my-app      # asks for author, id, name, description, API version
cd my-app
npm run build                        # → dist/<id>.tgz
npm run app:install                  # upload and install over USB (10.0.4.20)
npm run app:run                      # launch it
npm run app:stop                     # quit it
```

Over Wi-Fi, pass the bar's address (and the password if HTTP API password protection is on):

```sh
npm run app:install -- --addr 192.168.1.50 --password <password>
```

Wi-Fi API access is enabled in the bar's web UI under **Network → HTTP API → Over Wi-Fi**.

Inside an existing repo, scaffold with `-- --no-git`. The generator also writes `.github/workflows/`, which only run from a repo root, so delete them if the app lives in a subfolder.

## 3. Project layout

```
my-app/
├── src/                       the app; the only folder the build scans
│   ├── main.ts                entry point → scripts/main.js
│   ├── lib/                   your modules (copy helpers/ here)
│   └── appmeta/
│       ├── manifest.json      id, name, version, api_version, heap_size_kib
│       ├── settings.json      optional: settings screen
│       ├── icon_front_8x8.png optional: 8×8 colour icon
│       └── icon_back_11x11.png optional: 11×11 greyscale icon
├── shared/device.ts           the BusyBar client (`device`), pointed at localhost
└── types/env.d.ts             types for listen() and input events
```

Manifest essentials:

| Field | Notes |
| --- | --- |
| `id` | lowercase letters, digits, `_ - .`, at most **32 characters**, must match the install folder. `app.<you>.<app>` is the convention |
| `version` | `x.y.z` |
| `api_version` | minimum firmware API. Keep it as low as works; installs fail on older firmware |
| `heap_size_kib` | app memory, 1–512, default 128. Raise if the app dies with out-of-memory |

## 4. The lifecycle rules

These are the rules that trip people up most.

1. **`main.ts` is a script, not a module.** It runs once, top to bottom. Define `function main()` and call it at the end. **No exports** (the build fails if there are any). Imported modules can export normally.
2. **The app stays alive only while something is pending**: an input listener, a timer, or an unsettled `fetch`. When the last one goes, the app exits and the bar takes the screen back. There's no `exit()`.
3. **To quit**: clear every timer, then unbind the listener. **Don't unbind from inside the listener's own callback**: schedule it with `setTimeout(unbind, 0)`. `helpers/input.ts` does this for you.
4. `listen("input", ...)` accepts **one handler**. A second call throws until the first is unbound.
5. **Holding Back force-quits** any app (handled by the firmware); you never receive `back` + `long`.
6. Keep `main()` synchronous. Start async work with `void work().catch(report)`, so no promise is left without a rejection handler.

Minimal app:

```ts
function main(): void {
  const timer = setInterval(() => { /* redraw */ }, 1000);
  const unbind = listen("input", (event) => {
    if (event.key === "back" && event.action === "short") {
      clearInterval(timer);
      setTimeout(unbind, 0);
    }
  });
}

main();
```

## 5. Drawing to the screen

The front screen is **72×16 pixels**. You draw by sending elements to `display/draw`. Each element has an `id`: sending the same id again replaces it, and ids are removed with `display/draw` DELETE (`device.DisplayClear`).

```ts
import { device } from "@shared/device";

await device.DisplayDraw({
  application_name: APP,   // use manifest.id
  priority: 50,            // 1–100; 50 is normal, higher takes the screen from other apps
  elements: [
    { id: "title", type: "text", x: 0, y: 0, text: "Hello", font: "small", color: "#F08000FF" },
    { id: "long", type: "text", x: 0, y: 8, width: 72, text: "Scrolls when wider than width",
      font: "small", color: "#FFFFFFFF", scroll_rate: 900, scroll_start_delay: 1000 },
  ],
});
```

Element types: `text`, `rectangle`, `image` (packaged `.png`), `animation` (`.anim`), `countdown`, `xpmbitmap`.

| Text field | Notes |
| --- | --- |
| `x`, `y`, `align` | `x`/`y` place the `align` anchor (`top_left` default, `center`, `top_right`, …) |
| `font` | `tiny`, `small`, `normal`, `condensed`, `bold`, `large`, `extra_large`, `global`, `superscript`. Two rows of `small` fill the screen (rows at `y` 0 and 8) |
| `color` | `#RRGGBBAA`. Settings colours come as `#RRGGBB`, so append `FF` (`rgba()` in `helpers/text.ts`) |
| `width` + `scroll_rate` | text wider than `width` scrolls; `scroll_rate` is **pixels per minute** (750–1200 reads well) |
| `timeout` | seconds until the element disappears by itself |
| `text` | **printable ASCII only**. Curly quotes from APIs (`Earl’s Court`) must be converted (`ascii()`) |

Use **`helpers/screen.ts`** rather than calling `DisplayDraw` directly. You hand it the full frame each time; it keeps one request in flight, drops superseded frames, and clears elements that disappeared. `led` blinks the status LED.

### Layout helpers

`@busy-app/busy-lib` can position things for you: build a tree with `row`, `column` and `stack`, then `render()` it into elements (see `examples/02-layout.ts`). `list()` draws a scrolling list with a scrollbar (used by `helpers/menu.ts`). `textWidth()` measures text.

These measure text, so they need font glyph maps. **The build bundles maps only for fonts written as string literals (`font: "small"`) somewhere in `src/`.** If a font only appears through a variable, measuring it throws on the device.

## 6. Input

```ts
listen("input", (event) => { ... });
```

| `key` | `action` |
| --- | --- |
| `ok` (encoder button), `start` (big button), `back` | `press`, `release`, `short`, `long`, `repeat` |
| `encoder` | `clockwise` / `counterclockwise`, with `delta` `1` / `-1` per click |

- A tap arrives as `press` → `short` (on release) → `release`. **Handle `short` for taps.** Handling `press` reacts before the gesture is finished, and a hold would trigger both.
- A hold arrives as `press` → `long` → `repeat`… → `release`. Use `long` for "hold to …" and `repeat` for auto-repeat.
- There's no event for holding `back` (force-quit).
- `examples/03-input.ts` shows every event live, which is the quickest way to get a feel for them.

Common control scheme: encoder scrolls or adjusts, OK opens or selects, OK held is a secondary action, Back goes up a level or quits. `helpers/menu.ts` implements this for nested menus (`examples/04-menu.ts`).

## 7. Settings

`src/appmeta/settings.json` defines a settings screen. The firmware draws it on the bar and in the web UI; your app only reads the values.

```json
{
  "format_version": 1,
  "version": 1,
  "fields": {
    "line":  { "type": "enum", "label": "Line", "default": "district",
               "options": [{ "value": "district", "label": "District" }] },
    "speed": { "type": "integer", "label": "Speed", "default": 5, "min": 1, "max": 10 },
    "dark":  { "type": "boolean", "label": "Dark mode", "default": false },
    "name":  { "type": "string", "label": "Name", "default": "", "max_length": 32 },
    "tint":  { "type": "color", "label": "Colour", "default": "#F08000" }
  }
}
```

Types: `boolean`, `integer`, `string`, `enum`, `color`, `time`, `geolocation`, `group` (nests up to 4 levels).

- **On the bar itself, only `boolean`, `integer` and `enum` can be edited.** `string`, `color`, `time` and `geolocation` need the web UI.
- `enum` allows **at most 32 options**. For longer lists (like all stations on a line), use a `string` the app matches, or build an in-app menu.
- Bump `version` to throw away stored values after an incompatible change.
- **Apps cannot write settings.** `GET /api/apps/settings?app_id=<id>` is the only access. To let users change things from inside the app, keep the choices in `localStorage`. `tfl-tube-ticker-js/src/config.ts` shows one way to combine the two: a menu choice wins until the firmware value changes.
- Read with `loadSettings()` from `helpers/settings.ts` and always fall back to defaults (`getInt`, `getEnum`, … do this).

## 8. Storing data

`localStorage` is per app and survives restarts. **Every `setItem` rewrites the whole store to flash**, so keep it small and write only on real changes (not every tick). `helpers/storage.ts` wraps it with JSON and error handling. For files, the `storage` API is sandboxed to the app's own space.

## 9. Fetching remote data

```ts
import { fetchJson, Backoff } from "./lib/net";

const data = await fetchJson<Item[]>("https://api.example.com/items", {
  keep: ["name", "status"],   // drop every other field while parsing
});
```

- **Memory is the real limit.** The heap is 128 KiB by default, shared by your code (the busy-lib client adds roughly 25–30 KB of minified script), the raw response text and the parsed objects. Prefer endpoints that return less (e.g. TfL `/Line/{id}/Arrivals/{stop}` rather than `/StopPoint/{stop}/Arrivals`), prune with `keep`, and keep only what's on screen.
- Data too large to fetch on the bar (like a 440 KB station list) can be fetched at build time instead and bundled as a compact module. See `tfl-tube-ticker-js/tools/generate-stations.mjs`.
- Always time out (`withTimeout`) and back off on failure (`Backoff`). Never retry in a loop.
- Poll on human time scales: every 30 seconds to a few minutes.

## 10. Testing without a bar

`tools/simulate.mjs` runs a built app in Node with a mock bar API. It prints each frame as text and feeds in scripted input. Remote `fetch` calls go to the real internet.

```sh
npx busy-cli build --addr 127.0.0.1:8765 --bundle --no-minify --emit dir --out /tmp/sim
node ../js-app-guide/tools/simulate.mjs /tmp/sim/<app-id>/scripts/main.js \
  --input '[[1000,"encoder",1],[500,"ok","short"],[2000,"back","short"]]' \
  --settings '{"speed": 3}'
```

```
[0.1s] screen: title="Hello"  clock="0s"  ticker="This line is too long..."
[1.0s] >> back short
[1.0s] input unbound: the app exits once nothing else is pending
```

It catches logic bugs: wrong state, leaked timers (the app never exits), elements not cleared. It does **not** emulate the device's memory limit, fonts or rendering. Do a final check on the bar.

On a real bar, `console.log`/`console.error` output should land in the bar's system log (not verified here). Use a stable prefix like `${APP}:` so it's easy to find. A message drawn on screen is the most reliable way to surface an error during first tests.

## 11. Gotchas checklist

- [ ] No exports in `main.ts`; `main()` is called at the end.
- [ ] Back (`short`) clears every timer, clears the screen and unbinds input via `setTimeout`.
- [ ] Taps use `short`, holds use `long`; nothing expects `back` + `long`.
- [ ] All dynamic text passes through `ascii()`; colours are `#RRGGBBAA`.
- [ ] Each font used with `render`/`list`/`textWidth` appears as a literal `font: "..."` somewhere in `src/`.
- [ ] One display request in flight at a time (`helpers/screen.ts`); elements that disappear are cleared.
- [ ] Remote fetches have a timeout, a backoff and pruned responses; the heap fits the largest response.
- [ ] Settings reads fall back to defaults; nothing tries to write settings.
- [ ] `localStorage` writes happen only on real changes.
- [ ] Manifest `id` ≤ 32 chars and lowercase; `api_version` ≤ the bar's firmware API.
- [ ] Node tools behind a TLS-intercepting proxy: `NODE_OPTIONS=--use-system-ca`.

## Using the helpers and examples

1. Scaffold an app (section 2).
2. Copy `helpers/*.ts` into `src/lib/`. They import `@shared/device` and `../appmeta/manifest.json` from the template.
3. Copy an example over `src/main.ts`. Each one lists the helpers it needs at the top. For `06-settings.ts`, also copy `06-settings.json` to `src/appmeta/settings.json`.
4. `npm run build && npm run app:install && npm run app:run`.

| Example | Shows |
| --- | --- |
| `01-draw-text.ts` | raw text elements, alignment, scrolling, a timed update, quitting |
| `02-layout.ts` | `row` / `column` / `stack` / `render`, rectangles, encoder adjusting a value |
| `03-input.ts` | every input event live, encoder counter, LED blink on Start |
| `04-menu.ts` | nested menu with `helpers/menu.ts`, hold actions, choices saved to `localStorage` |
| `05-fetch.ts` | live TfL tube status over HTTPS, pruned JSON, refresh with backoff |
| `06-settings.ts` | reading firmware settings with fallbacks, a launch counter in `localStorage` |

| Helper | Provides |
| --- | --- |
| `screen.ts` | `show(elements, led?)`, `clearAll()`: queued, diffed drawing |
| `input.ts` | `bindInput(handler)` with a safe `quit()`, `isTap`, `isHold`, `encoderDelta` |
| `menu.ts` | `Menu`: nested encoder menu drawn with `list()` |
| `net.ts` | `fetchJson(url, { keep, timeoutMs })`, `withTimeout`, `Backoff` |
| `settings.ts` | `loadSettings()`, `getString` / `getBool` / `getInt` / `getEnum` |
| `storage.ts` | `readJson`, `writeJson` over `localStorage` |
| `text.ts` | `ascii`, `rgba`, `dim`, `fit` (shorten to a pixel width) |
