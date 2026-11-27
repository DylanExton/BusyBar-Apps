// 01: drawing raw text elements. Static text, alignment, scrolling, a once-a-second update.
// Needs: src/lib/screen.ts, src/lib/input.ts

import { bindInput, isTap } from "./lib/input";
import { clearAll, show, type Element } from "./lib/screen";

const ORANGE = "#F08000FF";
const WHITE = "#FFFFFFFF";

function frame(seconds: number): Element[] {
  return [
    // x/y position the `align` anchor; the default anchor is the top-left corner.
    { id: "title", type: "text", x: 0, y: 0, text: "Hello", font: "small", color: ORANGE },
    // Anchored top-right: the text grows leftwards from the screen edge.
    { id: "clock", type: "text", x: 72, y: 0, align: "top_right", text: `${seconds}s`, font: "small", color: WHITE },
    // Text wider than `width` scrolls. scroll_rate is pixels per minute; delays are milliseconds.
    {
      id: "ticker",
      type: "text",
      x: 0,
      y: 8,
      width: 72,
      text: "This line is too long for the 72 pixel screen, so it scrolls",
      font: "small",
      color: WHITE,
      scroll_rate: 900,
      scroll_start_delay: 1000,
      scroll_repeat_delay: 1000,
    },
  ];
}

function main(): void {
  let seconds = 0;
  show(frame(seconds));

  // Re-sending an element with the same id replaces it. Here only "clock" changes,
  // but the whole frame is sent: show() works out what to clear.
  const timer = setInterval(() => {
    seconds += 1;
    show(frame(seconds));
  }, 1000);

  const input = bindInput((event) => {
    if (isTap(event, "back")) {
      clearInterval(timer);
      void clearAll();
      input.quit();
    }
  });
}

main();
