// Exercise 02 solution: Drawing text

import { device } from "./lib/device";
import manifest from "./appmeta/manifest.json";

const APP = manifest.id;
const SHOW_FOR_MS = 30000;

const ORANGE = "#F08000FF";
const WHITE = "#FFFFFFFF";
const GREY = "#FFFFFF80";

function main(): void {
  device.DisplayDraw({
    application_name: APP,
    elements: [
      { id: "title", type: "text", x: 0, y: 0, text: "BUSY BAR", font: "small", color: ORANGE },
      // TODO 1
      { id: "version", type: "text", x: 72, y: 0, align: "top_right", text: "v1", font: "small", color: GREY },
      // TODO 2 (and the stretch goal's start delay)
      {
        id: "ticker",
        type: "text",
        x: 0,
        y: 8,
        width: 72,
        text: "Learning to draw text on a 72x16 screen",
        font: "small",
        color: WHITE,
        scroll_rate: 900,
        scroll_start_delay: 2000,
      },
    ],
  });

  setTimeout(() => {}, SHOW_FOR_MS);
}

main();
