// ask(): open the keyboard, wait for the answer, close it again.
//
//   const name = await ask(input, { prompt: "Your name?" });
//
// The keyboard from P06 is a widget: something the app has to feed with events and redraw. ask()
// wraps it into a single question with an answer. That's the most reusable kind of primitive: an app
// can ask for text in one line, without knowing how the keyboard works.

import { Keyboard } from "./lib/keyboard";
import type { InputStack } from "./lib/input";
import { show } from "./lib/screen";

export interface AskOptions {
  /** Shown dimmed until something is typed. */
  prompt: string;
  charsets?: string[];
  maxLength?: number;
  /** Text to start with, to edit. */
  initial?: string;
}

/**
 * Shows a keyboard and resolves with the text typed (hold Start), or null if the user gave up (Back
 * with nothing typed). Takes over the controls while it's open.
 */
export function ask(input: InputStack, options: AskOptions): Promise<string | null> {
  // `new Promise(...)` makes a promise you finish yourself, by calling `resolve(value)`. Whoever is
  // `await`ing it then continues with that value. Until then, they wait.
  return new Promise((resolve) => {
    const keyboard = new Keyboard({
      placeholder: options.prompt,
      charsets: options.charsets,
      maxLength: options.maxLength,
      initial: options.initial,
    });
    const draw = () => show(keyboard.render());

    // TODO 1: blink the cursor, like P06: every 500 ms flip keyboard.cursorOn and draw().
    const blink: ReturnType<typeof setInterval> | undefined = undefined;

    // TODO 2: push a handler onto `input` and keep the function push() returns: calling it removes the
    // handler again. The handler passes the event to keyboard.handle(event), and then:
    //   "done"    → finish(keyboard.text)
    //   "cancel"  → finish(null)
    //   "typing"  → draw()
    const pop = () => {};

    // Called once, when the prompt closes: stop blinking, give the controls back, then answer.
    const finish = (answer: string | null) => {
      clearInterval(blink);
      pop();
      // TODO 3: resolve the promise with `answer`.
    };

    draw();
  });
}

/** Resolves on the next tap of any button. Useful for "press a key to continue" screens. */
export function waitForTap(input: InputStack): Promise<void> {
  // TODO 4: the same pattern, smaller: push a handler that, on a "short" event of any button
  // (event.key !== "encoder" && event.action === "short"), pops itself and resolves.
  return Promise.resolve();
}
