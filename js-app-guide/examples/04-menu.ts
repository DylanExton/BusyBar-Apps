// 04: a nested menu. The home screen shows a greeting; OK opens a menu to change its text and colour.
// Choices are remembered in localStorage.
// Needs: src/lib/screen.ts, src/lib/input.ts, src/lib/menu.ts, src/lib/storage.ts, src/lib/text.ts

import { bindInput, isHold, isTap } from "./lib/input";
import { Menu, type MenuItem } from "./lib/menu";
import { clearAll, show } from "./lib/screen";
import { readJson, writeJson } from "./lib/storage";
import { dim } from "./lib/text";

const GREETINGS = ["Hello", "Busy", "Do not disturb", "Back in 5"];
const COLOURS: [string, string][] = [
  ["Orange", "#F08000FF"],
  ["Red", "#FF2020FF"],
  ["Green", "#20FF20FF"],
  ["Blue", "#4080FFFF"],
];

interface State {
  greeting: string;
  colour: string;
}

function main(): void {
  const state = readJson<State>("state", { greeting: GREETINGS[0], colour: COLOURS[0][1] });
  let flashTimer: ReturnType<typeof setTimeout> | undefined;

  const save = () => writeJson("state", state);

  const draw = () => {
    if (menu.isOpen) {
      show(menu.render());
    } else {
      show([
        { id: "greeting", type: "text", x: 36, y: 8, align: "center", text: state.greeting, font: "bold", color: state.colour },
      ]);
    }
  };

  const flash = (text: string) => {
    show([{ id: "flash", type: "text", x: 36, y: 8, align: "center", text, font: "small", color: state.colour }]);
    clearTimeout(flashTimer);
    flashTimer = setTimeout(draw, 1200);
  };

  const menu = new Menu({
    color: state.colour,
    dimColor: dim(state.colour),
    onChange: draw,
    onClose: draw,
  });

  const topItems = (): MenuItem[] => [
    { label: `Text: ${state.greeting}`, select: openGreetings },
    { label: `Colour: ${COLOURS.find((c) => c[1] === state.colour)?.[0] ?? "?"}`, select: openColours },
  ];

  function openGreetings(): void {
    menu.push(
      GREETINGS.map((g) => ({
        label: g,
        select: () => {
          state.greeting = g;
          save();
          menu.close();
        },
        hold: () => flash(`${g.length} chars`),
      })),
      GREETINGS.indexOf(state.greeting),
    );
  }

  function openColours(): void {
    menu.push(
      COLOURS.map(([name, value]) => ({
        label: name,
        select: () => {
          state.colour = value;
          save();
          menu.setColors(value, dim(value));
          menu.back();
          menu.replace(topItems());
        },
      })),
      COLOURS.findIndex((c) => c[1] === state.colour),
    );
  }

  draw();

  const input = bindInput((event) => {
    if (menu.handle(event)) return;
    if (isTap(event, "ok")) menu.push(topItems());
    else if (isHold(event, "ok")) flash("Tap OK for menu");
    else if (isTap(event, "back")) {
      clearTimeout(flashTimer);
      void clearAll();
      input.quit();
    }
  });
}

main();
