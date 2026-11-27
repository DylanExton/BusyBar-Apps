// A nested list menu driven by the encoder, drawn with busy-lib's list(). Copy to src/lib/menu.ts.
//
//   encoder   move the selection (wraps)
//   OK        select            OK held   the item's `hold` action
//   Back      up one level; from the top level the menu closes

import { list } from "@busy-app/busy-lib";
import type { Element } from "./screen";

export interface MenuItem {
  label: string;
  select?: () => void;
  hold?: () => void;
}

interface Level {
  items: MenuItem[];
  index: number;
}

export interface MenuOptions {
  color: string;
  dimColor: string;
  /** Called after Back on the top level. */
  onClose: () => void;
  /** Called whenever the menu needs redrawing. */
  onChange: () => void;
}

export class Menu {
  private levels: Level[] = [];
  private readonly options: MenuOptions;

  constructor(options: MenuOptions) {
    this.options = options;
  }

  setColors(color: string, dimColor: string): void {
    this.options.color = color;
    this.options.dimColor = dimColor;
  }

  get isOpen(): boolean {
    return this.levels.length > 0;
  }

  /** Opens a level on top of the current one. */
  push(items: MenuItem[], index = 0): void {
    this.levels.push({ items, index: Math.max(0, Math.min(index, items.length - 1)) });
    this.options.onChange();
  }

  /** Replaces the current level's items, e.g. after loading them or after a change to their labels. */
  replace(items: MenuItem[]): void {
    const level = this.levels[this.levels.length - 1];
    if (!level) return;
    level.items = items;
    level.index = Math.max(0, Math.min(level.index, items.length - 1));
    this.options.onChange();
  }

  back(): void {
    this.levels.pop();
    if (this.levels.length === 0) this.options.onClose();
    else this.options.onChange();
  }

  close(): void {
    this.levels = [];
    this.options.onClose();
  }

  /** Handles an input event; returns false when the menu is closed and the event is not its. */
  handle(event: BusyInputEvent): boolean {
    const level = this.levels[this.levels.length - 1];
    if (!level) return false;
    if (event.key === "encoder") {
      const n = level.items.length;
      level.index = (level.index + event.delta + n) % n;
      this.options.onChange();
    } else if (event.key === "ok" && event.action === "short") {
      level.items[level.index]?.select?.();
    } else if (event.key === "ok" && event.action === "long") {
      level.items[level.index]?.hold?.();
    } else if (event.key === "back" && event.action === "short") {
      this.back();
    }
    return true;
  }

  /** The elements for the current level: two rows of the small font with a scrollbar. */
  render(): Element[] {
    const level = this.levels[this.levels.length - 1];
    if (!level) return [];
    return list({
      id: "menu",
      items: level.items.map((i) => i.label),
      selected: level.index,
      x: 0,
      y: 0,
      width: 72,
      height: 16,
      font: "small",
      style: { color: this.options.dimColor, activeColor: this.options.color },
      scrollbarStyle: { trackColor: "#FFFFFF20", thumbColor: this.options.color },
    });
  }
}
