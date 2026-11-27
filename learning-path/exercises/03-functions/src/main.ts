// Exercise 03: Functions and variables
// Writing every element out by hand gets repetitive. Functions let you write the pattern once
// and reuse it with different values. This app shows a name badge, then a second one after 5 seconds.

import type { TextElement } from "@busy-app/busy-lib";
import { device } from "./lib/device";
import manifest from "./appmeta/manifest.json";

const APP = manifest.id;
const SCREEN_WIDTH = 72;

// A function with parameters: values you pass in when you call it.
// `id: string` means the parameter `id` must be text. `: TextElement` is what the function returns.
function textAt(id: string, x: number, y: number, text: string, color: string): TextElement {
  // `return` hands a value back to whoever called the function.
  return { id, type: "text", x, y, text, font: "small", color };
  // (`{ id, x }` is short for `{ id: id, x: x }`.)
}

// TODO 1: finish this function. It should return a list with two elements:
//   - "name" on the top row (y 0), centred: x is half the screen width, with align "top_mid"
//   - "role" on the bottom row (y 8), also centred, in the same colour but half transparent
// Use textAt() for both, then add `align: "top_mid"`. One way:
//   { ...textAt("name", SCREEN_WIDTH / 2, 0, name, color), align: "top_mid" }
// (`...` copies everything from the object returned by textAt, then align is added.)
function badge(name: string, role: string, color: string): TextElement[] {
  return [textAt("name", 0, 0, name, color)];
}

// Sends a list of elements to the bar.
function draw(elements: TextElement[]): void {
  device.DisplayDraw({ application_name: APP, elements });
}

function main(): void {
  // `let` creates a variable: a named value that CAN change later (unlike const).
  let shown = 1;

  draw(badge("Dylan", "Developer", "#F08000FF"));

  setTimeout(() => {
    shown = shown + 1;
    // TODO 2: draw a second badge here with a different name, role and colour.

    // TODO 3: print a message with a template string, which mixes text and values:
    //   console.log(`Now showing badge number ${shown}`);
    // Note the backticks ` ` around it, not quotes.
  }, 5000);

  // Keeps the app open for 15 seconds in total.
  setTimeout(() => {}, 15000);
}

main();

// STRETCH
// - Add a third parameter-driven element to badge(), e.g. an initial in the corner: name[0] gives the first letter.
// - Make the role read `${role} @ BUSY` using a template string.
