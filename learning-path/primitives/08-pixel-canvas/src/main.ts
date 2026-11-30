// Primitives 08: Pixel canvas
// An etch-a-sketch. The wheel moves a cursor across or up and down; with the pen down it leaves a line.
//
//   turn        move the cursor (along the current direction, wrapping at the edges)
//   tap Start   switch direction: across / up and down
//   tap OK      pen up / down (the cursor is white when up, yellow when down)
//   hold OK     clear the canvas
//   tap Back    quit

import { generateXpm2 } from "@busy-app/busy-lib";
import { Canvas, OFF, ON } from "./canvas";
import { bindInput, isHold, isTap } from "./lib/input";
import { clearAll, show } from "./lib/screen";

// Symbol → colour. Every symbol in the grid needs one. Black is "off" on the bar's LEDs.
const PALETTE = {
  [OFF]: "#000000",
  [ON]: "#F08000",
  o: "#FFFFFF", // cursor, pen up
  "@": "#FFFF00", // cursor, pen down
};

function main(): void {
  const canvas = new Canvas();
  let x = 0;
  let y = 8;
  let across = true;
  let penDown = false;

  const draw = () => {
    const grid = canvas.toGrid([{ x, y, symbol: penDown ? "@" : "o" }]);
    // generateXpm2() turns the rows and palette into XPM2, a picture format made of plain text that
    // the bar can draw directly. The simulator prints its rows, so you can see the picture.
    show([{ id: "canvas", type: "xpmbitmap", x: 0, y: 0, data: generateXpm2({ palette: PALETTE, grid }) }]);
  };
  draw();

  const input = bindInput((event) => {
    if (event.key === "encoder") {
      // TODO 4: move the cursor one pixel by event.delta: along x when `across`, otherwise along y.
      // Wrap at the edges, so past the right edge comes the left: ((x + d) % width + width) % width.
      // Then, if the pen is down, switch the new pixel on with canvas.set().
    } else if (isTap(event, "start")) {
      across = !across;
    } else if (isTap(event, "ok")) {
      penDown = !penDown;
      if (penDown) canvas.set(x, y);
    } else if (isHold(event, "ok")) {
      canvas.clear();
    } else if (isTap(event, "back")) {
      clearAll();
      input.quit();
      return;
    }
    draw();
  });
}

main();

// STRETCH
// - A line(x0, y0, x1, y1) method on Canvas (look up Bresenham's line algorithm), and hold Start to
//   draw a straight line from where the pen last went down to the cursor.
// - Save the drawing in localStorage when quitting and load it on start: toGrid().join("") is one
//   string with every pixel.
