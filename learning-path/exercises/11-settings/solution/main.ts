// Exercise 11 solution: Settings

import { clearAll, show } from "./lib/screen";
import { getBool, getEnum, getString, loadSettings } from "./lib/settings";

const STATUSES = ["busy", "free", "meeting", "lunch", "custom"] as const;
type Status = (typeof STATUSES)[number];

const STATUS_TEXT: Record<Status, string> = {
  busy: "Busy",
  free: "Free",
  meeting: "In a meeting",
  lunch: "At lunch",
  custom: "",
};

function withAlpha(color: string): string {
  return color.length === 7 ? `${color}FF` : color;
}

function twoDigits(n: number): string {
  return String(n).padStart(2, "0");
}

interface Sign {
  text: string;
  color: string;
  blink: boolean;
}

async function readSign(): Promise<Sign> {
  const values = await loadSettings();

  // TODO 1
  const status = getEnum(values, "status", STATUSES, "busy");
  const customText = getString(values, "custom_text", "Back soon");
  const color = getString(values, "color", "#F08000");
  const blink = getBool(values, "blink_led", true);

  // TODO 2
  const text = status === "custom" ? customText : STATUS_TEXT[status];

  // TODO 3
  return { text, color: withAlpha(color), blink };
}

function main(): void {
  let stopped = false;

  const refresh = async () => {
    const sign = await readSign();
    if (stopped) return;
    const now = new Date();
    show(
      [
        { id: "sign", type: "text", x: 36, y: 0, align: "top_mid", width: 72, text: sign.text, font: "small", color: sign.color, scroll_rate: 900 },
        // Stretch: when it was last refreshed.
        {
          id: "updated",
          type: "text",
          x: 36,
          y: 8,
          align: "top_mid",
          text: `at ${twoDigits(now.getHours())}:${twoDigits(now.getMinutes())}`,
          font: "small",
          color: "#FFFFFF60",
        },
      ],
      sign.blink ? sign.color : undefined,
    );
  };

  show([{ id: "sign", type: "text", x: 36, y: 8, align: "center", text: "Loading...", font: "small", color: "#FFFFFF80" }]);
  void refresh();

  const unbind = listen("input", (event) => {
    if (stopped) return;
    if (event.key === "ok" && event.action === "short") {
      void refresh();
    } else if (event.key === "back" && event.action === "short") {
      stopped = true;
      clearAll();
      setTimeout(unbind, 0);
    }
  });
}

main();
