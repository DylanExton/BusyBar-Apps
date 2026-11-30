// Primitives 04: Letter wheel
// A combination lock: four letter wheels. Set them to the secret word and press OK.
//
//   +--+ +--+ +--+ +--+
//   |B | |U | |S | |Y |   open
//   +--+ +--+ +--+ +--+
//
//   turn        change the focused wheel (A → Z wraps round, both ways)
//   tap Start   focus the next wheel
//   tap OK      try the code
//   tap Back    quit

import { bindInput, isTap } from "./lib/input";
import { clearAll, show, type Element } from "./lib/screen";
import { alphabet, letterWheel, WHEEL_WIDTH, wrap } from "./wheel";

const LETTERS = alphabet("A", "Z");
const SECRET = "BUSY";
const GAP = 1;

type Status = "locked" | "open" | "wrong";

function main(): void {
  // One index per wheel. They all start at 0, which is "A".
  const indexes = [0, 0, 0, 0];
  let focus = 0;
  let status: Status = "locked";

  const draw = (led?: string) => {
    const elements: Element[] = [];
    indexes.forEach((index, i) => {
      elements.push(...letterWheel({ id: `w${i}`, x: i * (WHEEL_WIDTH + GAP), chars: LETTERS, index, focused: i === focus }));
    });
    const label = status === "open" ? "open" : status === "wrong" ? "no" : "?";
    const color = status === "open" ? "#20FF20FF" : status === "wrong" ? "#FF2020FF" : "#FFFFFF80";
    elements.push({ id: "status", type: "text", x: 62, y: 4, align: "top_mid", text: label, font: "small", color });
    show(elements, led);
  };
  draw();

  const input = bindInput((event) => {
    if (event.key === "encoder") {
      indexes[focus] = wrap(indexes[focus] + event.delta, LETTERS.length);
      status = "locked";
      draw();
    } else if (isTap(event, "start")) {
      focus = wrap(focus + 1, indexes.length);
      draw();
    } else if (isTap(event, "ok")) {
      // TODO 4: turn the indexes into the word on the wheels, e.g. [1, 20, 18, 24] → "BUSY".
      // indexes.map((i) => LETTERS[i]) makes a list of letters; .join("") glues them into a string.
      // Then set status to "open" or "wrong", and blink the LED green or red: draw("#20FF20FF").
      const code = "";
      draw();
    } else if (isTap(event, "back")) {
      clearAll();
      input.quit();
    }
  });
}

main();

// STRETCH
// - Mix wheels: make the last one go through digits with alphabet("0", "9").
// - Three wrong tries locks the wheels for 10 seconds (a setTimeout that resets a counter).
