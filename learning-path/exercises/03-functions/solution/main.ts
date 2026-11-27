// Exercise 03 solution: Functions and variables

import type { TextElement } from "@busy-app/busy-lib";
import { device } from "./lib/device";
import manifest from "./appmeta/manifest.json";

const APP = manifest.id;
const SCREEN_WIDTH = 72;

function textAt(id: string, x: number, y: number, text: string, color: string): TextElement {
  return { id, type: "text", x, y, text, font: "small", color };
}

// TODO 1
function badge(name: string, role: string, color: string): TextElement[] {
  // Same colour with opacity 80 (half) instead of the last two characters.
  const faded = color.slice(0, 7) + "80";
  return [
    { ...textAt("name", SCREEN_WIDTH / 2, 0, name, color), align: "top_mid" },
    { ...textAt("role", SCREEN_WIDTH / 2, 8, `${role} @ BUSY`, faded), align: "top_mid" },
  ];
}

function draw(elements: TextElement[]): void {
  device.DisplayDraw({ application_name: APP, elements });
}

function main(): void {
  let shown = 1;

  draw(badge("Dylan", "Developer", "#F08000FF"));

  setTimeout(() => {
    shown = shown + 1;
    // TODO 2
    draw(badge("Ada", "Engineer", "#40A0FFFF"));
    // TODO 3
    console.log(`Now showing badge number ${shown}`);
  }, 5000);

  setTimeout(() => {}, 15000);
}

main();
