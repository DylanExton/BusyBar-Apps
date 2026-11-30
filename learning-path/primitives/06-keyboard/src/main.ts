// Primitives 06: Keyboard
// Type something with the wheel and buttons. Hold Start when you're done to see it.
//
//   hello wor_
//     s   t   u   v  [w]  x   y   z   a
//
//   turn         pick a character
//   tap OK       type it                     hold OK      type a space
//   tap Start    next set: abc ABC 123 .,!   hold Start   done
//   tap Back     delete the last character (with nothing typed: quit)

import { Keyboard } from "./keyboard";
import { bindInput, isTap } from "./lib/input";
import { clearAll, show, type Element } from "./lib/screen";

function resultScreen(text: string): Element[] {
  return [
    { id: "title", type: "text", x: 0, y: 0, text: "You typed:", font: "small", color: "#FFFFFF80" },
    // Wider than 72 pixels? `width` and `scroll_rate` make it scroll (exercise 02 of the main path).
    { id: "result", type: "text", x: 0, y: 8, width: 72, text: text || "(nothing)", font: "small", color: "#F08000FF", scroll_rate: 900, scroll_start_delay: 1000 },
  ];
}

function main(): void {
  const keyboard = new Keyboard({ placeholder: "type here" });
  let result: string | null = null;
  let blink: ReturnType<typeof setInterval> | undefined;

  const draw = () => show(result === null ? keyboard.render() : resultScreen(result));

  // TODO 7: blink the cursor. Every 500 ms flip keyboard.cursorOn (`!` turns true into false and
  // back) and draw(). Save the interval in `blink`, so it can be cleared.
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
      // TODO 8: the cursor no longer needs to blink: clear the interval. Then show the result.
      result = keyboard.text;
    }
    draw();
  });
}

main();

// STRETCH
// - Show which set you're in ("abc", "ABC"...) at the right of the top row, and keep the text clear of it.
// - Hold Start shows "done?" for a second time before finishing, so a slip doesn't end it.
// - Predictive: after a space, jump the strip to the most common first letter, "t".
