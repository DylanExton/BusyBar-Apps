// Exercise 13 solution: Menus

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

const COLOURS: [string, string][] = [
  ["Auto", "auto"],
  ["White", "#FFFFFFFF"],
  ["Orange", "#F08000FF"],
  ["Blue", "#40A0FFFF"],
];

const BRIGHTNESS = [10, 20, 40, 60, 80, 100];

interface Saved {
  status: number;
  colour: number;
  brightness: number;
}

function main(): void {
  const saved = readJson<Saved>("sign", { status: 0, colour: 0, brightness: 60 });
  let stopped = false;

  const save = () => writeJson("sign", saved);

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

  const topItems = (): MenuItem[] => [
    { label: `Status: ${STATUSES[saved.status].label}`, select: openStatus },
    { label: `Colour: ${COLOURS[saved.colour][0]}`, select: openColour }, // TODO 1
    { label: `Brightness: ${saved.brightness}%`, select: openBrightness }, // TODO 3
  ];

  function openStatus(): void {
    const items = STATUSES.map((status, i) => ({
      label: status.label,
      select: () => {
        saved.status = i;
        save();
        menu.close();
      },
    }));
    menu.push(items, saved.status);
  }

  // TODO 2
  function openColour(): void {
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
  }

  // TODO 4
  function openBrightness(): void {
    const items = BRIGHTNESS.map((percent) => ({
      label: `${percent}%`,
      select: () => {
        saved.brightness = percent;
        save();
        void device.DisplayBrightnessSet({ value: percent });
        menu.back();
        menu.replace(topItems());
      },
    }));
    menu.push(items, BRIGHTNESS.indexOf(saved.brightness));
  }

  draw();
  void device.DisplayBrightnessSet({ value: saved.brightness });

  const unbind = listen("input", (event) => {
    if (stopped) return;
    if (menu.handle(event)) return;

    if (event.key === "ok" && event.action === "short") {
      menu.push(topItems());
    } else if (event.key === "encoder") {
      // Stretch: cycle statuses from the home screen.
      saved.status = (saved.status + event.delta + STATUSES.length) % STATUSES.length;
      save();
      draw();
    } else if (event.key === "back" && event.action === "short") {
      stopped = true;
      clearAll();
      setTimeout(unbind, 0);
    }
  });
}

main();
