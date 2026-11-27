// 05: fetching remote data. Live tube line status from TfL; the encoder steps through lines.
// Refreshes every 2 minutes, backing off after failures. Requires the bar to be on Wi-Fi.
// Needs: src/lib/screen.ts, src/lib/input.ts, src/lib/net.ts, src/lib/text.ts

import { bindInput, encoderDelta, isTap } from "./lib/input";
import { Backoff, fetchJson } from "./lib/net";
import { clearAll, show } from "./lib/screen";
import { ascii } from "./lib/text";

const URL = "https://api.tfl.gov.uk/Line/Mode/tube/Status";
const REFRESH_MS = 120_000;
const WHITE = "#FFFFFFFF";
const GOOD = "#20FF20FF";
const BAD = "#FF8000FF";

interface LineStatus {
  name: string;
  lineStatuses: { statusSeverityDescription: string }[];
}

function main(): void {
  let lines: LineStatus[] = [];
  let index = 0;
  let error: string | null = null;
  let stopped = false;
  let refreshTimer: ReturnType<typeof setTimeout> | undefined;
  const backoff = new Backoff();

  const draw = () => {
    if (stopped) return;
    const line = lines[index];
    if (!line) {
      show([{ id: "status", type: "text", x: 0, y: 4, width: 72, text: error ?? "Loading...", font: "small", color: WHITE, scroll_rate: 900 }]);
      return;
    }
    const status = line.lineStatuses[0]?.statusSeverityDescription ?? "Unknown";
    show([
      { id: "line", type: "text", x: 0, y: 0, width: 56, text: ascii(line.name), font: "small", color: WHITE },
      { id: "pos", type: "text", x: 72, y: 0, align: "top_right", text: `${index + 1}/${lines.length}`, font: "small", color: "#FFFFFF80" },
      {
        id: "status",
        type: "text",
        x: 0,
        y: 8,
        width: 72,
        text: ascii(status),
        font: "small",
        color: status === "Good Service" ? GOOD : BAD,
        scroll_rate: 900,
      },
    ]);
  };

  const refresh = async () => {
    let delay = REFRESH_MS;
    try {
      // `keep` prunes the large response down to the three fields used.
      lines = await fetchJson<LineStatus[]>(URL, { keep: ["name", "lineStatuses", "statusSeverityDescription"] });
      index = Math.min(index, Math.max(0, lines.length - 1));
      error = null;
      backoff.reset();
    } catch (err) {
      error = `Error: ${err instanceof Error ? err.message : String(err)}`;
      delay = backoff.fail();
    }
    if (stopped) return;
    draw();
    refreshTimer = setTimeout(() => void refresh(), delay);
  };

  draw();
  void refresh();

  const input = bindInput((event) => {
    const delta = encoderDelta(event);
    if (delta !== 0 && lines.length > 0) {
      index = (index + delta + lines.length) % lines.length;
      draw();
    } else if (isTap(event, "back")) {
      stopped = true;
      clearTimeout(refreshTimer);
      void clearAll();
      input.quit();
    }
  });
}

main();
