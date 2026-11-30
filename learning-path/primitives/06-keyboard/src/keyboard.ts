// A keyboard for a bar with one wheel and three buttons: the letter strip (P05) on the bottom row,
// and the text typed so far, with a cursor, on the top row.
//
//   hello wor_
//     s   t   u   v  [w]  x   y   z   a
//
// This file is the primitive. main.ts shows what you typed when you're done.

import { textWidth } from "@busy-app/busy-lib";
import type { Element } from "./lib/screen";
import { letterStrip } from "./lib/strip";
import { alphabet, wrap } from "./lib/wheel";

/** The character sets Start switches between. Only printable ASCII: the bar's fonts have nothing else. */
export const CHARSETS = [alphabet("a", "z"), alphabet("A", "Z"), alphabet("0", "9"), ".,!?'-:;@#&()+=/"];

/** What a key press did: still typing, finished (hold Start), or given up (Back with no text). */
export type KeyResult = "typing" | "done" | "cancel";

export interface KeyboardOptions {
  /** Shown dimmed while nothing has been typed, e.g. "Your name?". */
  placeholder?: string;
  maxLength?: number;
  charsets?: string[];
  /** Text to start with, to edit. */
  initial?: string;
}

const CURSOR_WIDTH = 4;
const TEXT_COLOR = "#FFFFFFFF";

// TODO 1: the end of `text` that fits in `width` pixels of the small font.
// textWidth(text, "small") measures it. While it's too wide, drop the first character: text.slice(1).
//   fitTail("hello world", 30) → "world" (or as much of the end as fits)
export function fitTail(text: string, width: number): string {
  return text;
}

export class Keyboard {
  text: string;
  /** main.ts flips this on a timer to blink the cursor. */
  cursorOn = true;
  private readonly charsets: string[];
  private readonly maxLength: number;
  private readonly placeholder: string;
  /** Which character set, and which character in it, is selected. */
  private set = 0;
  private index = 0;

  constructor(options: KeyboardOptions = {}) {
    this.charsets = options.charsets ?? CHARSETS;
    this.maxLength = options.maxLength ?? 32;
    this.placeholder = options.placeholder ?? "";
    this.text = options.initial ?? "";
  }

  /** A getter: read it like a property (`this.chars`), but it's worked out each time. */
  private get chars(): string {
    return this.charsets[this.set];
  }

  private type(char: string): void {
    if (this.text.length < this.maxLength) this.text += char;
  }

  handle(event: BusyInputEvent): KeyResult {
    if (event.key === "encoder") {
      this.index = wrap(this.index + event.delta, this.chars.length);
    } else if (event.key === "ok" && event.action === "short") {
      // TODO 2: type the selected character: this.chars[this.index].
    } else if (event.key === "ok" && event.action === "long") {
      // TODO 3: type a space. The strip has no room for one, so it's a hold.
    } else if (event.key === "back" && event.action === "short") {
      // TODO 4: delete the last character: this.text.slice(0, -1) is all but the last one.
      // With nothing left to delete, Back gives up instead: return "cancel".
    } else if (event.key === "start" && event.action === "short") {
      // TODO 5: the next character set (after the last, the first: wrap()).
      // The new set can be shorter (10 digits after 26 letters), so keep this.index in range too.
    } else if (event.key === "start" && event.action === "long") {
      return "done";
    }
    // Any key shows the cursor straight away, so it's never hidden just as you type.
    this.cursorOn = true;
    return "typing";
  }

  render(): Element[] {
    const elements: Element[] = [];
    let cursorX = 0;

    if (this.text === "") {
      elements.push({ id: "kb-text", type: "text", x: 0, y: 0, text: this.placeholder, font: "small", color: "#FFFFFF60" });
    } else {
      // TODO 6: long text doesn't fit. Show the end of it, the part you're typing, with fitTail(),
      // leaving room for the cursor: 72 - CURSOR_WIDTH - 1 pixels. The cursor goes right after the
      // visible text, so set cursorX to its width with textWidth(visible, "small").
      const visible = this.text;
      elements.push({ id: "kb-text", type: "text", x: 0, y: 0, text: visible, font: "small", color: TEXT_COLOR });
    }

    // The cursor: a 1 pixel line along the baseline of the top row.
    if (this.cursorOn) {
      elements.push({ id: "kb-cursor", type: "rectangle", x: cursorX, y: 7, width: CURSOR_WIDTH, height: 1, fill: "solid", fill_colors: [TEXT_COLOR], border_width: 0 });
    }

    elements.push(...letterStrip({ id: "kb-strip", chars: this.chars, index: this.index }));
    return elements;
  }
}
