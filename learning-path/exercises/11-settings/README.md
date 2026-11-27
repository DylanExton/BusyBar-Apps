# 11 · Settings

**You'll learn:** giving your app settings with `settings.json`, `async` / `await`, objects as lookup
tables, and blinking the status LED.

**The app:** a status sign ("Busy", "Free", "In a meeting", "At lunch", or your own text) in a colour you choose.
Both come from the app's settings. Tap OK to reload them after a change; with `blink_led` on, the
LED blinks in the sign's colour.

## Concepts

**`src/appmeta/settings.json`** describes your app's settings. The bar shows them in its settings
screen and in its web UI, and saves what you choose. Open the file and look at it:

| type | what | editable on the bar itself? |
| ---- | ---- | --------------------------- |
| `boolean` | on/off | yes |
| `integer` | a number with min, max, step | yes |
| `enum` | one of a list (up to 32) | yes |
| `string` | text | web UI only |
| `color` | a colour picker, `"#RRGGBB"` | web UI only |

Your app can only **read** settings, with `device.AppsSettingsGet(...)`. `src/lib/settings.ts` wraps
that: `loadSettings()`, then `getString`, `getBool`, `getEnum` with a fallback for when a setting is
missing. If you change `settings.json` in a way that doesn't fit what's saved, raise its `version` so
the bar starts fresh.

**`async` / `await`.** Asking the bar for settings is a request that takes time. An `async` function
can `await` it: it pauses at that line until the answer comes, while the rest of the app keeps working.
An `async` function returns a **Promise**, a value that arrives later, so its caller awaits it too
(or uses `void` to say "run it, I don't need the result").

**Lookup objects.** `Record<Status, string>` is an object with a string for every status:
`STATUS_TEXT["busy"]` is `"Busy"`. Neater than a chain of ifs.

**The LED.** `show(elements, "#FF0000FF")` in our screen helper also blinks the status LED in that colour.

## Tasks

1. TODO 1: read the four settings with fallbacks.
2. TODO 2: work out the text.
3. TODO 3: return the result.

<details><summary>Hint: TODO 1</summary>

```ts
const status = getEnum(values, "status", STATUSES, "busy");
const customText = getString(values, "custom_text", "Back soon");
const color = getString(values, "color", "#F08000");
const blink = getBool(values, "blink_led", true);
```

Hover over `getEnum` to see why it takes the list of allowed values.
</details>

<details><summary>Hint: TODO 2</summary>

```ts
const text = status === "custom" ? customText : STATUS_TEXT[status];
```
</details>

## Check yourself

The simulator pretends the settings are whatever you give it:

```sh
npm run sim -- --settings '{"status":"custom","custom_text":"Coffee break","color":"#00FF88","blink_led":true}'
```

You should see the custom text and `LED blinks #00FF88FF`. With no `--settings`, your fallbacks are used.

On the bar: `npm run bar`, then change the settings (the bar's Apps menu, or its web UI), go back to
the app, and tap OK.

## Stretch

- Add an `integer` setting `brightness` (10–100) and use it as the colour's opacity:
  `Math.round(brightness / 100 * 255).toString(16).padStart(2, "0")` gives two hex digits. Raise the
  `version` in `settings.json`.
- Add a second row showing when the sign was last refreshed.

## Solution

[`solution/main.ts`](solution/main.ts). `cp solution/main.ts src/main.ts` to run it (overwrites yours).

**Next:** [12 · Fetch](../12-fetch)
