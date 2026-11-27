// Exercise 13: Menus
// A desk sign with a menu. The home screen shows your status in its colour. Tap OK for the menu:
//
//   Menu
//   ├── Status: Busy        → pick from a list
//   ├── Colour: Auto        → Auto (each status has its own) or a fixed colour
//   └── Brightness: 60%     → changes the whole screen's brightness
//
// In the menu: turn to move, tap OK to choose, tap Back to go up a level.
// Choices are saved, so the sign looks the same next time.
//
// New helper: Menu from src/lib/menu.ts. You give it lists of items ({ label, select }) and it
// handles drawing and the controls. Read its comments for the details.

import { device } from "./lib/device";
import { Menu, type MenuItem } from "./lib/menu";
import { clearAll, show } from "./lib/screen";
import { readJson, writeJson } from "./lib/storage";

interface Status {
  label: string;
  color: string;
}

const STATUSES: Status[] = [
  { label: "Busy", color: "#FF3030FF" },
  { label: "Free", color: "#20FF20FF" },
  { label: "In a meeting", color: "#F08000FF" },
  { label: "Focus time", color: "#B060FFFF" },
];

// [label, colour] pairs. "auto" means: use the status's own colour.
const COLOURS: [string, string][] = [
  ["Auto", "auto"],
  ["White", "#FFFFFFFF"],
  ["Orange", "#F08000FF"],
  ["Blue", "#40A0FFFF"],
];

const BRIGHTNESS = [10, 20, 40, 60, 80, 100];

// Everything we save. One object, stored under one key.
interface Saved {
  status: number; //     index into STATUSES
  colour: number; //     index into COLOURS
  brightness: number; // percent
}

function main(): void {
  const saved = readJson<Saved>("sign", { status: 0, colour: 0, brightness: 60 });
  let stopped = false;

  const save = () => writeJson("sign", saved);

  // The colour to draw in: the chosen one, or the status's own when "Auto".
  const signColor = (): string => {
    const chosen = COLOURS[saved.colour][1];
    return chosen === "auto" ? STATUSES[saved.status].color : chosen;
  };

  const draw = () => {
    if (menu.isOpen) {
      show(menu.render());
    } else {
      const text = STATUSES[saved.status].label;
      show([{ id: "sign", type: "text", x: 36, y: 8, align: "center", width: 72, text, font: "bold", color: signColor(), scroll_rate: 900 }]);
    }
  };

  const menu = new Menu({ color: "#FFFFFFFF", dimColor: "#FFFFFF60", onChange: draw, onClose: draw });

  // The top-level items. A function, so the labels show the current choices each time.
  const topItems = (): MenuItem[] => [
    { label: `Status: ${STATUSES[saved.status].label}`, select: openStatus },
    // TODO 1: add the colour item: label `Colour: ${...}` (COLOURS[saved.colour][0] is the name), select: openColour
    // TODO 3: add the brightness item: label `Brightness: ${saved.brightness}%`, select: openBrightness
  ];

  function openStatus(): void {
    // One menu item per status. .map() turns each item of a list into something else:
    // here each Status becomes a MenuItem. `i` is its position in the list.
    const items = STATUSES.map((status, i) => ({
      label: status.label,
      select: () => {
        saved.status = i;
        save();
        menu.close(); // back to the sign
      },
    }));
    menu.push(items, saved.status); // the second argument highlights the current choice
  }

  // TODO 2: like openStatus, but for COLOURS. Each item's label is the name (colour[0]).
  // When chosen: set saved.colour, save, then go back to the top menu with fresh labels:
  //   menu.back();
  //   menu.replace(topItems());
  function openColour(): void {}

  // TODO 4: like openColour, but for BRIGHTNESS. Labels like "60%". When chosen, also tell the bar:
  //   void device.DisplayBrightnessSet({ value: percent });
  function openBrightness(): void {}

  draw();
  void device.DisplayBrightnessSet({ value: saved.brightness });

  const unbind = listen("input", (event) => {
    if (stopped) return;
    // While the menu is open, it takes the input. menu.handle() says whether it used the event.
    if (menu.handle(event)) return;

    if (event.key === "ok" && event.action === "short") {
      menu.push(topItems());
    } else if (event.key === "back" && event.action === "short") {
      stopped = true;
      clearAll();
      setTimeout(unbind, 0);
    }
  });
}

main();

// STRETCH
// - Turning the encoder on the home screen cycles through statuses directly (save it too!).
// - Hold OK on a status in the menu to make it the "default" that Start jumps to.
// - The brightness stays changed after the app closes. Put it back on quit: read it first with
//   `const before = await device.DisplayBrightnessGet()` (before.value is "auto" or a number as text),
//   and set it again before unbinding.
