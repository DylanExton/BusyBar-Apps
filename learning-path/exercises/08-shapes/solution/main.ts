// Exercise 08 solution: Shapes and layout

import { render, row, stack, type DisplayDrawParams } from "@busy-app/busy-lib";
import { clearAll, show } from "./lib/screen";

type Element = DisplayDrawParams["elements"][number];

const BAR_X = 2;
const BAR_Y = 4;
const BAR_WIDTH = 46;
const BAR_HEIGHT = 8;

// TODO 3
function levelColor(level: number): string {
  if (level > 50) {
    return "#20FF20FF";
  } else if (level > 20) {
    return "#FFD000FF";
  } else {
    return "#FF2020FF";
  }
}

function frame(level: number): Element[] {
  // TODO 2
  const fillWidth = Math.round(((BAR_WIDTH - 2) * level) / 100);

  return [
    // TODO 1 (with the stretch goal's rounded corners)
    {
      id: "outline",
      type: "rectangle",
      x: BAR_X,
      y: BAR_Y,
      width: BAR_WIDTH,
      height: BAR_HEIGHT,
      border_color: "#FFFFFF80",
      border_width: 1,
      radius: 2,
    },
    {
      id: "fill",
      type: "rectangle",
      x: BAR_X + 1,
      y: BAR_Y + 1,
      width: Math.max(1, fillWidth),
      height: BAR_HEIGHT - 2,
      fill: "solid",
      fill_colors: [level > 0 ? levelColor(level) : "#00000000"],
      border_width: 0,
      radius: 1,
    },
    { id: "label", type: "text", x: 72, y: 4, align: "top_right", text: `${level}%`, font: "small", color: "#FFFFFFFF" },
  ];
}

// Stretch: the same screen with busy-lib's layout helpers. Instead of x/y for everything,
// describe the arrangement and let render() work out positions:
//   row     puts children side by side        column  puts children one above the other
//   stack   puts children on top of each other (here: the fill drawn over the outline)
function frameWithLayout(level: number): Element[] {
  const fillWidth = Math.round(((BAR_WIDTH - 2) * level) / 100);
  const tree = row({ width: 72, height: 16, align: "center", justify: "between", padding: { left: BAR_X } }, [
    stack({ width: BAR_WIDTH, height: BAR_HEIGHT }, [
      { id: "outline", type: "rectangle", width: BAR_WIDTH, height: BAR_HEIGHT, border_color: "#FFFFFF80", border_width: 1, radius: 2 },
      {
        id: "fill",
        type: "rectangle",
        dx: 1, //                 dx / dy nudge a child from where the layout put it
        dy: 1,
        width: Math.max(1, fillWidth),
        height: BAR_HEIGHT - 2,
        fill: "solid",
        fill_colors: [level > 0 ? levelColor(level) : "#00000000"],
        border_width: 0,
        radius: 1,
      },
    ]),
    { id: "label", type: "text", text: `${level}%`, font: "small", color: "#FFFFFFFF" },
  ]);
  return render(tree);
}

function main(): void {
  let level = 73;
  let useLayout = false;
  const draw = () => show(useLayout ? frameWithLayout(level) : frame(level));
  draw();

  let stopped = false;
  const unbind = listen("input", (event) => {
    if (stopped) return; // ignore events that arrive after quitting
    if (event.key === "encoder") {
      level = Math.max(0, Math.min(100, level + event.delta * 5));
      draw();
    } else if (event.key === "start" && event.action === "short") {
      // Stretch: tap Start to switch between the two versions. They should look the same.
      useLayout = !useLayout;
      draw();
    } else if (event.key === "back" && event.action === "short") {
      stopped = true;
      clearAll();
      setTimeout(unbind, 0);
    }
  });
}

main();
