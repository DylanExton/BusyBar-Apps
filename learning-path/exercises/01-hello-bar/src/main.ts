// Exercise 01: Hello Bar
// This app already works. Build it, put it on the bar, then make the changes listed under TASKS.
//
// Lines starting with // are comments: notes for humans that the computer ignores.

// `import` pulls in code from other files.
// `device` is our connection to the bar's HTTP API (see src/lib/device.ts).
import { device } from "./lib/device";
// The manifest is the app's ID card. We use its id to label everything we draw.
import manifest from "./appmeta/manifest.json";

// `const` creates a named value that never changes.
const APP = manifest.id;

// How long the app stays open, in milliseconds (1000 ms = 1 second).
const SHOW_FOR_MS = 15000;

// A `function` is a named, reusable block of code. This one runs the app.
// `: void` means "this function doesn't hand back a value".
function main(): void {
  // Ask the bar to draw something. Everything inside { } is the request.
  device.DisplayDraw({
    application_name: APP,
    elements: [
      {
        id: "greeting", //           a name for this element, so we can change or remove it later
        type: "text", //             what kind of element: text
        x: 36, //                    across: 0 is the left edge, 72 is the right edge
        y: 8, //                     down: 0 is the top, 16 is the bottom
        align: "center", //          (x, y) is the centre of the text
        text: "Hello!", //           TASK 1
        font: "small",
        color: "#FFFFFFFF", //       TASK 2: #RRGGBBAA, red/green/blue/opacity in hex (00 to FF)
      },
    ],
  });

  // The bar closes an app as soon as it has nothing left to do, and our drawing goes with it.
  // A timer is "something to do", so this keeps the app open until it fires.
  setTimeout(() => {
    // `() => { ... }` is a small function without a name, run later by setTimeout.
    console.log("Time is up, closing the app");
  }, SHOW_FOR_MS);
}

// Nothing happens until something calls main(). This line starts the app.
main();

// TASKS
// 1. Change the text to greet yourself, e.g. "Hi Dylan!". Rebuild and reinstall to see it.
// 2. Change the colour to orange: "#F08000FF". Try others: "#FF0000FF" is red, "#00FF0080" is half-transparent green.
// 3. Keep the app open for 30 seconds instead of 15.
// 4. Try "tiny", "bold" or "large" as the font. Which ones still fit?
