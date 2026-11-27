// 03: input events. Shows every event as it arrives, keeps an encoder counter, Start blinks the LED.
// Useful for seeing which actions each control produces.
// Needs: src/lib/screen.ts, src/lib/input.ts

import { bindInput, encoderDelta, isTap } from "./lib/input";
import { clearAll, show } from "./lib/screen";

const WHITE = "#FFFFFFFF";
const DIM = "#FFFFFF80";
const GREEN = "#00FF00FF";

function main(): void {
  let count = 0;
  let last = "Turn or press";

  const draw = (led?: string) =>
    show(
      [
        { id: "last", type: "text", x: 0, y: 0, width: 50, text: last, font: "small", color: WHITE },
        { id: "count", type: "text", x: 72, y: 0, align: "top_right", text: String(count), font: "small", color: GREEN },
        { id: "help", type: "text", x: 0, y: 8, text: "Back quits", font: "small", color: DIM },
      ],
      led,
    );
  draw();

  const input = bindInput((event) => {
    // Buttons: press → short (on release) for a tap; press → long → repeat... → release for a hold.
    // Encoder: clockwise (delta 1) or counterclockwise (delta -1), one event per click.
    last = event.key === "encoder" ? `enc ${event.delta > 0 ? "+1" : "-1"}` : `${event.key} ${event.action}`;
    count += encoderDelta(event);

    if (isTap(event, "back")) {
      void clearAll();
      input.quit();
      return;
    }
    draw(isTap(event, "start") ? GREEN : undefined);
  });
}

main();
