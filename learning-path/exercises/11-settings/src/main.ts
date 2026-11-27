// Exercise 11: Settings
// A status sign whose text and colour come from the app's settings, which you change on the bar
// (Apps → this app → settings) or in the bar's web UI. Tap OK to reload them after a change.
//
// src/appmeta/settings.json describes the settings: open it and look at the fields.
// The app can only READ settings; the bar's settings screen and web UI write them.
//
// New idea: async / await. Asking the bar for the settings takes time. An `async` function can
// `await` a slow operation: it pauses there until the answer arrives, without freezing the app.

import { clearAll, show } from "./lib/screen";
import { getBool, getEnum, getString, loadSettings } from "./lib/settings";

const STATUSES = ["busy", "free", "meeting", "lunch", "custom"] as const;
type Status = (typeof STATUSES)[number]; // "busy" | "free" | ... taken from the list above

// An object: a set of named values. Here each status value maps to the words to show.
// `Record<Status, string>` means "one string for every Status".
const STATUS_TEXT: Record<Status, string> = {
  busy: "Busy",
  free: "Free",
  meeting: "In a meeting",
  lunch: "At lunch",
  custom: "", // replaced by the custom_text setting
};

// Settings colours are "#RRGGBB"; the display wants "#RRGGBBAA". Adding "FF" makes it fully opaque.
function withAlpha(color: string): string {
  return color.length === 7 ? `${color}FF` : color;
}

interface Sign {
  text: string;
  color: string;
  blink: boolean;
}

// `async` functions return a Promise: a value that arrives later.
async function readSign(): Promise<Sign> {
  // `await` waits for the settings. `values` is null if they couldn't be read.
  const values = await loadSettings();

  // TODO 1: read each setting with a fallback (the value to use when it's missing):
  //   const status = getEnum(values, "status", STATUSES, "busy");
  //   const customText = getString(values, "custom_text", "Back soon");
  //   const color = getString(values, "color", "#F08000");
  //   const blink = getBool(values, "blink_led", true);

  // TODO 2: work out the text: STATUS_TEXT[status], or customText when status is "custom".
  // TODO 3: return { text, color: withAlpha(color), blink } instead of this placeholder.
  return { text: "Not set up yet", color: "#FFFFFFFF", blink: false };
}

function main(): void {
  let stopped = false;

  const refresh = async () => {
    const sign = await readSign();
    if (stopped) return; // the user may have quit while we were waiting
    // show()'s second argument blinks the status LED in that colour.
    show(
      [
        { id: "sign", type: "text", x: 36, y: 8, align: "center", width: 72, text: sign.text, font: "bold", color: sign.color, scroll_rate: 900 },
      ],
      sign.blink ? sign.color : undefined,
    );
  };

  show([{ id: "sign", type: "text", x: 36, y: 8, align: "center", text: "Loading...", font: "small", color: "#FFFFFF80" }]);
  // `void` says "start this, I'm not waiting for it". main() itself stays a normal function.
  void refresh();

  const unbind = listen("input", (event) => {
    if (stopped) return;
    if (event.key === "ok" && event.action === "short") {
      void refresh();
    } else if (event.key === "back" && event.action === "short") {
      stopped = true;
      clearAll();
      setTimeout(unbind, 0);
    }
  });
}

main();

// STRETCH
// - Add an integer setting "brightness" (min 10, max 100) to settings.json and use it in the colour's
//   alpha: Math.round(brightness / 100 * 255).toString(16).padStart(2, "0") gives the two hex digits.
//   (After changing settings.json, bump its "version" so old stored values are thrown away.)
// - Add a second row with the time the sign was last refreshed.
