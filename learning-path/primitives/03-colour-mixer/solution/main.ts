// Primitives 03 solution: Colour mixer

import { bindInput, isHold, isTap } from "./lib/input";
import { clearAll, show, type Element } from "./lib/screen";
import { Slider } from "./slider";

const NAMES = ["R", "G", "B"];
const STORAGE_KEY = "colour";

// TODO 3
function toHex(n: number): string {
  const hex = Math.round(n).toString(16);
  return (hex.length === 1 ? `0${hex}` : hex).toUpperCase();
}

function main(): void {
  // Stretch: start from the saved colour, if there is one ("F08000" → 240, 128, 0).
  const saved = localStorage.getItem(STORAGE_KEY);
  const start = saved && /^[0-9A-F]{6}$/.test(saved)
    ? [0, 2, 4].map((i) => parseInt(saved.slice(i, i + 2), 16))
    : [240, 128, 0];

  const bar = { y: 0, width: 7, height: 16, max: 255, direction: "up" as const };
  const sliders = [
    new Slider({ ...bar, id: "r", x: 0, value: start[0], color: "#FF2020FF" }),
    new Slider({ ...bar, id: "g", x: 9, value: start[1], color: "#20FF20FF" }),
    new Slider({ ...bar, id: "b", x: 18, value: start[2], color: "#4060FFFF" }),
  ];
  let focus = 0;

  const color = () => `#${toHex(sliders[0].value)}${toHex(sliders[1].value)}${toHex(sliders[2].value)}`;

  const draw = (led?: string) => {
    const elements: Element[] = [];
    sliders.forEach((slider, i) => elements.push(...slider.render(i === focus)));
    elements.push(
      { id: "swatch", type: "rectangle", x: 27, y: 0, width: 11, height: 16, fill: "solid", fill_colors: [`${color()}FF`], border_color: "#FFFFFF30", border_width: 1 },
      { id: "hex", type: "text", x: 72, y: 0, align: "top_right", text: color(), font: "small", color: "#FFFFFFFF" },
      { id: "channel", type: "text", x: 72, y: 8, align: "top_right", text: `${NAMES[focus]} ${sliders[focus].value}`, font: "small", color: "#FFFFFF80" },
    );
    show(elements, led);
  };
  draw();

  const input = bindInput((event) => {
    if (sliders[focus].handle(event)) {
      draw();
    } else if (isTap(event, "start")) {
      focus = (focus + 1) % sliders.length; // TODO 4
      draw();
    } else if (isTap(event, "ok")) {
      focus = (focus - 1 + sliders.length) % sliders.length; // TODO 5
      draw();
    } else if (isHold(event, "ok")) {
      draw(`${color()}FF`);
    } else if (isHold(event, "start")) {
      localStorage.setItem(STORAGE_KEY, color().slice(1)); // stretch: save without the "#"
      draw(`${color()}FF`);
    } else if (isTap(event, "back")) {
      clearAll();
      input.quit();
    }
  });
}

main();
