// Primitives 05 solution: Letter strip

import { bindInput, isTap } from "./lib/input";
import { clearAll, show } from "./lib/screen";
import { alphabet, wrap } from "./lib/wheel";
import { letterStrip } from "./strip";

const LETTERS = alphabet("a", "z");

function main(): void {
  let index = 0;
  let picked = "";
  let wrapAround = true;

  const draw = () => {
    show([
      { id: "picked", type: "text", x: 0, y: 0, text: picked.slice(-8), font: "small", color: "#FFFFFFFF" },
      { id: "count", type: "text", x: 72, y: 0, align: "top_right", text: `${index + 1}/${LETTERS.length}`, font: "small", color: "#FFFFFF80" },
      ...letterStrip({ id: "strip", chars: LETTERS, index, wrapAround }),
    ]);
  };
  draw();

  const input = bindInput((event) => {
    if (event.key === "encoder") {
      index = wrapAround ? wrap(index + event.delta, LETTERS.length) : Math.max(0, Math.min(LETTERS.length - 1, index + event.delta));
    } else if (isTap(event, "ok")) {
      picked += LETTERS[index]; // TODO 4
    } else if (isTap(event, "start")) {
      wrapAround = !wrapAround;
    } else if (isTap(event, "back")) {
      clearAll();
      input.quit();
      return;
    }
    draw();
  });
}

main();
