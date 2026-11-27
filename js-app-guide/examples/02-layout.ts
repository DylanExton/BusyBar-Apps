// 02: layout helpers and rectangles. A labelled progress bar the encoder adjusts.
// row / column / stack build a tree; render() turns it into positioned elements.
// Needs: src/lib/screen.ts, src/lib/input.ts

import { column, render, row, stack, type Node } from "@busy-app/busy-lib";
import { bindInput, encoderDelta, isTap } from "./lib/input";
import { clearAll, show } from "./lib/screen";

const ORANGE = "#F08000FF";
const GREY = "#FFFFFF40";
const BAR_WIDTH = 50;

function frame(percent: number): Node {
  const filled = Math.round((BAR_WIDTH - 2) * (percent / 100));
  return column({ justify: "center", align: "center", gap: 2, width: 72, height: 16 }, [
    row({ gap: 4, align: "center" }, [
      { type: "text", id: "label", text: "Volume", font: "small", color: "#FFFFFFFF" },
      { type: "text", id: "value", text: `${percent}%`, font: "small", color: ORANGE },
    ]),
    // stack draws its children on top of each other: the outline, then the fill.
    stack({ width: BAR_WIDTH, height: 5 }, [
      { type: "rectangle", id: "bar_outline", width: BAR_WIDTH, height: 5, border_color: GREY, border_width: 1 },
      {
        type: "rectangle",
        id: "bar_fill",
        dx: 1,
        dy: 1,
        width: Math.max(1, filled),
        height: 3,
        fill: "solid",
        fill_colors: [percent > 0 ? ORANGE : "#00000000"],
        border_width: 0,
      },
    ]),
  ]);
}

function main(): void {
  let percent = 50;
  const draw = () => show(render(frame(percent)));
  draw();

  const input = bindInput((event) => {
    const delta = encoderDelta(event);
    if (delta !== 0) {
      percent = Math.max(0, Math.min(100, percent + delta * 5));
      draw();
    } else if (isTap(event, "back")) {
      void clearAll();
      input.quit();
    }
  });
}

main();
