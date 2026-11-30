// Primitives 07 solution: ask() and waitForTap(), plus the confirm() stretch goal.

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
  return new Promise((resolve) => {
    const keyboard = new Keyboard({
      placeholder: options.prompt,
      charsets: options.charsets,
      maxLength: options.maxLength,
      initial: options.initial,
    });
    const draw = () => show(keyboard.render());

    // TODO 1
    const blink = setInterval(() => {
      keyboard.cursorOn = !keyboard.cursorOn;
      draw();
    }, 500);

    // TODO 2
    const pop = input.push((event) => {
      const result = keyboard.handle(event);
      if (result === "done") finish(keyboard.text);
      else if (result === "cancel") finish(null);
      else draw();
    });

    const finish = (answer: string | null) => {
      clearInterval(blink);
      pop();
      resolve(answer); // TODO 3
    };

    draw();
  });
}

// TODO 4
export function waitForTap(input: InputStack): Promise<void> {
  return new Promise((resolve) => {
    const pop = input.push((event) => {
      if (event.key === "encoder" || event.action !== "short") return;
      pop();
      resolve();
    });
  });
}

/** Stretch: a yes/no question. Turn to choose, OK to answer; Back is "no". */
export function confirm(input: InputStack, question: string): Promise<boolean> {
  return new Promise((resolve) => {
    let yes = false;
    const draw = () =>
      show([
        { id: "question", type: "text", x: 0, y: 0, text: question, font: "small", color: "#FFFFFFFF" },
        { id: "no", type: "text", x: 18, y: 8, align: "top_mid", text: "no", font: "small", color: yes ? "#FFFFFF60" : "#F08000FF" },
        { id: "yes", type: "text", x: 54, y: 8, align: "top_mid", text: "yes", font: "small", color: yes ? "#F08000FF" : "#FFFFFF60" },
      ]);
    const pop = input.push((event) => {
      if (event.key === "encoder") {
        yes = !yes;
        draw();
      } else if (event.action === "short" && (event.key === "ok" || event.key === "back")) {
        pop();
        resolve(event.key === "ok" && yes);
      }
    });
    draw();
  });
}
