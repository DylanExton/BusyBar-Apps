// Primitives 04 solution: Letter wheel

import { bindInput, isTap } from "./lib/input";
import { clearAll, show, type Element } from "./lib/screen";
import { alphabet, letterWheel, WHEEL_WIDTH, wrap } from "./wheel";

const LETTERS = alphabet("A", "Z");
const DIGITS = alphabet("0", "9");
const SECRET = "BUS7";
const GAP = 1;
const MAX_TRIES = 3;
const LOCKOUT_MS = 10000;

type Status = "locked" | "open" | "wrong" | "lockout";

function main(): void {
  // Stretch: the last wheel goes through digits.
  const wheels = [LETTERS, LETTERS, LETTERS, DIGITS];
  const indexes = [0, 0, 0, 0];
  let focus = 0;
  let status: Status = "locked";
  let wrongTries = 0;
  let lockout: ReturnType<typeof setTimeout> | undefined;

  const draw = (led?: string) => {
    const elements: Element[] = [];
    indexes.forEach((index, i) => {
      elements.push(...letterWheel({ id: `w${i}`, x: i * (WHEEL_WIDTH + GAP), chars: wheels[i], index, focused: i === focus }));
    });
    const label = { locked: "?", open: "open", wrong: "no", lockout: "wait" }[status];
    const color = { locked: "#FFFFFF80", open: "#20FF20FF", wrong: "#FF2020FF", lockout: "#FF2020FF" }[status];
    elements.push({ id: "status", type: "text", x: 62, y: 4, align: "top_mid", text: label, font: "small", color });
    show(elements, led);
  };
  draw();

  const input = bindInput((event) => {
    if (status === "lockout" && !isTap(event, "back")) return;
    if (event.key === "encoder") {
      indexes[focus] = wrap(indexes[focus] + event.delta, wheels[focus].length);
      status = "locked";
      draw();
    } else if (isTap(event, "start")) {
      focus = wrap(focus + 1, indexes.length);
      draw();
    } else if (isTap(event, "ok")) {
      // TODO 4
      const code = indexes.map((index, i) => wheels[i][index]).join("");
      if (code === SECRET) {
        status = "open";
        wrongTries = 0;
        draw("#20FF20FF");
        return;
      }
      wrongTries++;
      // Stretch: three wrong tries locks the wheels for a while.
      if (wrongTries >= MAX_TRIES) {
        status = "lockout";
        lockout = setTimeout(() => {
          lockout = undefined;
          wrongTries = 0;
          status = "locked";
          draw();
        }, LOCKOUT_MS);
      } else {
        status = "wrong";
      }
      draw("#FF2020FF");
    } else if (isTap(event, "back")) {
      clearTimeout(lockout);
      clearAll();
      input.quit();
    }
  });
}

main();
