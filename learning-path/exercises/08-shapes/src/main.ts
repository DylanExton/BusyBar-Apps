// Exercise 08: Shapes and layout
// A battery-style gauge: a rectangle outline with a filled bar inside, and the level as text.
// Turn the encoder to change the level. The fill changes colour: green, then yellow, then red.
//
//   +----------------------------+
//   |███████████████             |  73%
//   +----------------------------+

import type { DisplayDrawParams } from "@busy-app/busy-lib";
import { clearAll, show } from "./lib/screen";

// Any kind of element: text, rectangle, image...
type Element = DisplayDrawParams["elements"][number];

const BAR_X = 2;
const BAR_Y = 4;
const BAR_WIDTH = 46;
const BAR_HEIGHT = 8;

// TODO 3: pick the fill colour from the level:
//   above 50 → green "#20FF20FF",  above 20 → yellow "#FFD000FF",  otherwise → red "#FF2020FF"
// Use if / else if / else, with `return` in each branch.
function levelColor(level: number): string {
  return "#20FF20FF";
}

function frame(level: number): Element[] {
  // TODO 2: the inside of the bar is BAR_WIDTH - 2 pixels wide (1 pixel of border each side).
  // Work out how much of it to fill: level percent of that width, rounded to a whole pixel with Math.round().
  const fillWidth = 10;

  return [
    // TODO 1: an outline rectangle at (BAR_X, BAR_Y), BAR_WIDTH by BAR_HEIGHT,
    //   with border_color "#FFFFFF80" and border_width 1. Rectangles look like:
    //   { id: "outline", type: "rectangle", x: ..., y: ..., width: ..., height: ..., border_color: ..., border_width: 1 },

    // The fill: 1 pixel inside the outline, solid colour, no border.
    {
      id: "fill",
      type: "rectangle",
      x: BAR_X + 1,
      y: BAR_Y + 1,
      width: Math.max(1, fillWidth), // a 0-wide rectangle isn't allowed; 1 pixel is close enough
      height: BAR_HEIGHT - 2,
      fill: "solid",
      fill_colors: [level > 0 ? levelColor(level) : "#00000000"],
      border_width: 0,
    },
    { id: "label", type: "text", x: 72, y: 4, align: "top_right", text: `${level}%`, font: "small", color: "#FFFFFFFF" },
  ];
}

function main(): void {
  let level = 73;
  show(frame(level));

  let stopped = false;
  const unbind = listen("input", (event) => {
    if (stopped) return; // ignore events that arrive after quitting
    if (event.key === "encoder") {
      level = Math.max(0, Math.min(100, level + event.delta * 5));
      show(frame(level));
    } else if (event.key === "back" && event.action === "short") {
      stopped = true;
      clearAll();
      setTimeout(unbind, 0);
    }
  });
}

main();

// STRETCH
// - Rounded corners: add radius: 2 to both rectangles.
// - Try a gradient: fill: "gradient_h" with fill_colors: ["#FF2020FF", "#20FF20FF"].
// - Rebuild the same screen with busy-lib's layout helpers instead of exact x/y: see the README.
