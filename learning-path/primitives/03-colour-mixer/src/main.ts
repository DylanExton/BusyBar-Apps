// Primitives 03: Colour mixer
// Three sliders for red, green and blue, a swatch of the mixed colour, and its hex code.
// Only one slider gets the encoder at a time: the focused one, with the bright border.
//
//   +-+ +-+ +-+  +---+   #F08000
//   | | | | | |  |███|
//   |█| |█| | |  |███|     R 240
//   +-+ +-+ +-+  +---+
//
//   turn        change the focused slider (fast turns move further)
//   tap Start   focus the next slider
//   tap OK      focus the previous slider
//   hold OK     blink the status LED in the mixed colour
//   tap Back    quit

import { bindInput, isHold, isTap } from "./lib/input";
import { clearAll, show, type Element } from "./lib/screen";
import { Slider } from "./slider";

const NAMES = ["R", "G", "B"];

// TODO 3: a number from 0 to 255 as two hex digits: 240 → "F0", 8 → "08".
// n.toString(16) writes n in base 16 ("f0", "8"). Add a "0" in front when it's only one digit,
// and use .toUpperCase().
function toHex(n: number): string {
  return "00";
}

function main(): void {
  const bar = { y: 0, width: 7, height: 16, max: 255, direction: "up" as const };
  const sliders = [
    new Slider({ ...bar, id: "r", x: 0, value: 240, color: "#FF2020FF" }),
    new Slider({ ...bar, id: "g", x: 9, value: 128, color: "#20FF20FF" }),
    new Slider({ ...bar, id: "b", x: 18, value: 0, color: "#4060FFFF" }),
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
    // The focused widget gets the event first. Only if it doesn't use it does the app look at it.
    if (sliders[focus].handle(event)) {
      draw();
    } else if (isTap(event, "start")) {
      // TODO 4: focus the next slider, back to the first after the last.
      draw();
    } else if (isTap(event, "ok")) {
      // TODO 5: focus the previous slider, going to the last from the first.
      // Careful: (0 - 1) % 3 is -1 in JavaScript, not 2. Add sliders.length before the %.
      draw();
    } else if (isHold(event, "ok")) {
      draw(`${color()}FF`);
    } else if (isTap(event, "back")) {
      clearAll();
      input.quit();
    }
  });
}

main();

// STRETCH
// - A fourth slider for brightness, from 0 to 100, that scales all three channels.
// - Hold Start to save the colour to localStorage, and load it when the app starts.
