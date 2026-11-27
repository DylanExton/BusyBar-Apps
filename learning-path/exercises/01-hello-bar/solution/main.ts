// Exercise 01 solution: Hello Bar

import { device } from "./lib/device";
import manifest from "./appmeta/manifest.json";

const APP = manifest.id;
const SHOW_FOR_MS = 30000; // task 3: 30 seconds

function main(): void {
  device.DisplayDraw({
    application_name: APP,
    elements: [
      {
        id: "greeting",
        type: "text",
        x: 36,
        y: 8,
        align: "center",
        text: "Hi Dylan!", // task 1
        font: "bold", //       task 4: "bold" fits; "large" is too tall for long text
        color: "#F08000FF", // task 2: orange
      },
    ],
  });

  setTimeout(() => {
    console.log("Time is up, closing the app");
  }, SHOW_FOR_MS);
}

main();
