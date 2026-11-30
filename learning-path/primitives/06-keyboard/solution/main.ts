// Primitives 06 solution: Keyboard

import { Keyboard } from "./keyboard";
import { bindInput, isTap } from "./lib/input";
import { clearAll, show, type Element } from "./lib/screen";

function resultScreen(text: string): Element[] {
  return [
    { id: "title", type: "text", x: 0, y: 0, text: "You typed:", font: "small", color: "#FFFFFF80" },
    { id: "result", type: "text", x: 0, y: 8, width: 72, text: text || "(nothing)", font: "small", color: "#F08000FF", scroll_rate: 900, scroll_start_delay: 1000 },
  ];
}

function main(): void {
  const keyboard = new Keyboard({ placeholder: "type here" });
  let result: string | null = null;
  let blink: ReturnType<typeof setInterval> | undefined;

  const draw = () => show(result === null ? keyboard.render() : resultScreen(result));

  // TODO 7
  blink = setInterval(() => {
    keyboard.cursorOn = !keyboard.cursorOn;
    draw();
  }, 500);
  draw();

  const quit = () => {
    clearInterval(blink);
    clearAll();
    input.quit();
  };

  const input = bindInput((event) => {
    if (result !== null) {
      if (isTap(event, "back")) quit();
      return;
    }
    const outcome = keyboard.handle(event);
    if (outcome === "cancel") {
      quit();
      return;
    }
    if (outcome === "done") {
      clearInterval(blink); // TODO 8
      result = keyboard.text;
    }
    draw();
  });
}

main();
