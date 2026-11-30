// Primitives 06 solution: the keyboard, with the "which set am I in" stretch goal.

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

// TODO 1
export function fitTail(text: string, width: number): string {
  let tail = text;
  while (tail.length > 0 && textWidth(tail, "small") > width) tail = tail.slice(1);
  return tail;
}

/** Stretch: a short name for a set, from its first three characters: "abc", "ABC", "012", ".,!". */
function setLabel(chars: string): string {
  return chars.slice(0, 3);
}

export class Keyboard {
  text: string;
  /** Flip this on a timer to blink the cursor. */
  cursorOn = true;
  private readonly charsets: string[];
  private readonly maxLength: number;
  private readonly placeholder: string;
  private set = 0;
  private index = 0;

  constructor(options: KeyboardOptions = {}) {
    this.charsets = options.charsets ?? CHARSETS;
    this.maxLength = options.maxLength ?? 32;
    this.placeholder = options.placeholder ?? "";
    this.text = options.initial ?? "";
  }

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
      this.type(this.chars[this.index]); // TODO 2
    } else if (event.key === "ok" && event.action === "long") {
      this.type(" "); // TODO 3
    } else if (event.key === "back" && event.action === "short") {
      // TODO 4
      if (this.text === "") return "cancel";
      this.text = this.text.slice(0, -1);
    } else if (event.key === "start" && event.action === "short") {
      // TODO 5
      this.set = wrap(this.set + 1, this.charsets.length);
      this.index = Math.min(this.index, this.chars.length - 1);
    } else if (event.key === "start" && event.action === "long") {
      return "done";
    }
    this.cursorOn = true;
    return "typing";
  }

  render(): Element[] {
    const elements: Element[] = [];
    let cursorX = 0;

    // Stretch: the set's name at the right of the top row, when there's more than one set.
    const label = this.charsets.length > 1 ? setLabel(this.chars) : "";
    const labelWidth = label ? textWidth(label, "small") + 2 : 0;
    if (label) {
      elements.push({ id: "kb-set", type: "text", x: 72, y: 0, align: "top_right", text: label, font: "small", color: "#F0800090" });
    }

    if (this.text === "") {
      elements.push({ id: "kb-text", type: "text", x: 0, y: 0, text: this.placeholder, font: "small", color: "#FFFFFF60" });
    } else {
      // TODO 6
      const visible = fitTail(this.text, 72 - labelWidth - CURSOR_WIDTH - 1);
      elements.push({ id: "kb-text", type: "text", x: 0, y: 0, text: visible, font: "small", color: TEXT_COLOR });
      cursorX = textWidth(visible, "small");
    }

    if (this.cursorOn) {
      elements.push({ id: "kb-cursor", type: "rectangle", x: cursorX, y: 7, width: CURSOR_WIDTH, height: 1, fill: "solid", fill_colors: [TEXT_COLOR], border_width: 0 });
    }

    elements.push(...letterStrip({ id: "kb-strip", chars: this.chars, index: this.index }));
    return elements;
  }
}
