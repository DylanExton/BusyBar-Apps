// 06: firmware settings and stored data. Greets the name set in the settings, in the chosen colour,
// and counts launches in localStorage.
// Needs: src/lib/screen.ts, src/lib/input.ts, src/lib/settings.ts, src/lib/storage.ts, src/lib/text.ts
// and examples/06-settings.json copied to src/appmeta/settings.json.

import { bindInput, isTap } from "./lib/input";
import { clearAll, show } from "./lib/screen";
import { getBool, getEnum, getString, loadSettings } from "./lib/settings";
import { readJson, writeJson } from "./lib/storage";
import { ascii, dim, rgba } from "./lib/text";

const SIZES = ["small", "bold"] as const;

function main(): void {
  const launches = readJson<number>("launches", 0) + 1;
  writeJson("launches", launches);

  show([{ id: "line1", type: "text", x: 0, y: 0, text: "Loading...", font: "small", color: "#FFFFFFFF" }]);

  const input = bindInput((event) => {
    if (isTap(event, "back")) {
      void clearAll();
      input.quit();
    }
  });

  void loadSettings().then((values) => {
    // Every getter has a fallback: values is null when settings cannot be read.
    const name = ascii(getString(values, "name", "friend"));
    const color = rgba(getString(values, "color", "#F08000"));
    const size = getEnum(values, "size", SIZES, "small");
    const showCount = getBool(values, "show_count", true);

    const greeting = `Hi ${name}`;
    show([
      { id: "line1", type: "text", x: 0, y: 0, width: 72, text: greeting, font: size, color, scroll_rate: 900 },
      ...(showCount
        ? [{ id: "line2", type: "text" as const, x: 0, y: 8, text: `Launch #${launches}`, font: "small" as const, color: dim(color) }]
        : []),
    ]);
  });
}

main();
