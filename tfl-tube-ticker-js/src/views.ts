import { ascii } from "./app";
import type { Page } from "./pages";
import type { Frame } from "./screen";

// The screen is 72×16: two rows of the small font.
const ROW_Y = [0, 8];
const NUM_X = 2;
const DEST_X = 9;
const TIME_X = 55;
const NUM_WIDTH = 5;
const DEST_WIDTH = 42;
const TIME_WIDTH = 15;

/** Pixels per minute. */
const ROW_SCROLL_RATE = 750;
const MESSAGE_SCROLL_RATE = 1200;

export function dim(color: string): string {
  return `${color.slice(0, 7)}80`;
}

export function tickerFrame(page: Page, color: string): Frame {
  if (!page.some(Boolean)) {
    return [{ id: "status", type: "text", x: 2, y: ROW_Y[0], text: "No trains", font: "small", color }];
  }
  const frame: Frame = [];
  page.slice(0, ROW_Y.length).forEach((entry, row) => {
    if (!entry) return;
    const [number, arrival] = entry;
    const y = ROW_Y[row];
    const label = arrival.minutes === 0 ? "due" : `${arrival.minutes} m`;
    frame.push(
      { id: `row${row}_num`, type: "text", x: NUM_X, y, width: NUM_WIDTH, text: `${number}.`, font: "small", color },
      {
        id: `row${row}_dest`,
        type: "text",
        x: DEST_X,
        y,
        width: DEST_WIDTH,
        text: arrival.destination,
        font: "small",
        color,
        scroll_rate: ROW_SCROLL_RATE,
        scroll_start_delay: 100,
      },
      { id: `row${row}_time`, type: "text", x: TIME_X, y, width: TIME_WIDTH, text: label, font: "small", color },
    );
  });
  return frame;
}

/** A single large line that scrolls when it does not fit, as the Python app's error message. */
export function messageFrame(text: string, color: string): Frame {
  return [
    {
      id: "msg",
      type: "text",
      x: 2,
      y: 1,
      width: 70,
      text: ascii(text),
      font: "extra_large",
      color,
      scroll_rate: MESSAGE_SCROLL_RATE,
      scroll_start_delay: 500,
    },
  ];
}

/** Menu: title and position on the top row, the selected entry below it. */
export function menuFrame(title: string, label: string, index: number, count: number, color: string): Frame {
  return [
    { id: "menu_title", type: "text", x: 0, y: ROW_Y[0], width: 48, text: ascii(title), font: "small", color: dim(color) },
    {
      id: "menu_pos",
      type: "text",
      x: 72,
      y: ROW_Y[0],
      align: "top_right",
      text: count > 1 ? `${index + 1}/${count}` : "",
      font: "small",
      color: dim(color),
    },
    {
      id: "menu_item",
      type: "text",
      x: 0,
      y: ROW_Y[1],
      width: 72,
      text: ascii(label),
      font: "small",
      color,
      scroll_rate: ROW_SCROLL_RATE,
      scroll_start_delay: 500,
    },
  ];
}
