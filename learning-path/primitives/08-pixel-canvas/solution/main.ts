// Primitives 08 solution: Pixel canvas

import { generateXpm2 } from "@busy-app/busy-lib";
import { Canvas, OFF, ON } from "./canvas";
import { bindInput, isHold, isTap } from "./lib/input";
import { clearAll, show } from "./lib/screen";

const PALETTE = {
  [OFF]: "#000000",
  [ON]: "#F08000",
  o: "#FFFFFF",
  "@": "#FFFF00",
};
const STORAGE_KEY = "drawing";

function main(): void {
  const canvas = new Canvas();
  // Stretch: carry on from last time.
  canvas.load(localStorage.getItem(STORAGE_KEY) ?? "");
  let x = 0;
  let y = 8;
  let across = true;
  let penDown = false;
  // Stretch: where the pen last went down, for hold Start's straight line.
  let anchor = { x, y };

  const draw = () => {
    const grid = canvas.toGrid([{ x, y, symbol: penDown ? "@" : "o" }]);
    show([{ id: "canvas", type: "xpmbitmap", x: 0, y: 0, data: generateXpm2({ palette: PALETTE, grid }) }]);
  };
  draw();

  const input = bindInput((event) => {
    if (event.key === "encoder") {
      // TODO 4
      if (across) x = (((x + event.delta) % canvas.width) + canvas.width) % canvas.width;
      else y = (((y + event.delta) % canvas.height) + canvas.height) % canvas.height;
      if (penDown) canvas.set(x, y);
    } else if (isTap(event, "start")) {
      across = !across;
    } else if (isHold(event, "start")) {
      canvas.line(anchor.x, anchor.y, x, y);
      anchor = { x, y };
    } else if (isTap(event, "ok")) {
      penDown = !penDown;
      if (penDown) {
        canvas.set(x, y);
        anchor = { x, y };
      }
    } else if (isHold(event, "ok")) {
      canvas.clear();
    } else if (isTap(event, "back")) {
      localStorage.setItem(STORAGE_KEY, canvas.save());
      clearAll();
      input.quit();
      return;
    }
    draw();
  });
}

main();
