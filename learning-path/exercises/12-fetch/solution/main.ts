// Exercise 12 solution: Fetching data from the internet

import { clearAll, show } from "./lib/screen";
import { withTimeout } from "./lib/net";

const LINES = [
  "bakerloo", "central", "circle", "district", "hammersmith-city", "jubilee",
  "metropolitan", "northern", "piccadilly", "victoria", "waterloo-city",
];
const REFRESH_MS = 120000;
const WHITE = "#FFFFFFFF";
const GOOD = "#20FF20FF";
const BAD = "#FF9000FF";

interface LineStatusResponse {
  name: string;
  lineStatuses: { statusSeverityDescription: string; reason?: string }[];
}

function main(): void {
  let index = 3;
  let name = LINES[index];
  let status = "Loading...";
  let reason = ""; //          stretch: disruption details
  let showReason = false;
  let refreshTimer: number | undefined = undefined;
  let changeTimer: number | undefined = undefined;
  let stopped = false;

  const draw = () => {
    const text = showReason && reason ? reason : status;
    show([
      { id: "line", type: "text", x: 0, y: 0, width: 56, text: name, font: "small", color: WHITE },
      { id: "pos", type: "text", x: 72, y: 0, align: "top_right", text: `${index + 1}/${LINES.length}`, font: "small", color: "#FFFFFF60" },
      {
        id: "status",
        type: "text",
        x: 0,
        y: 8,
        width: 72,
        text,
        font: "small",
        color: status === "Good Service" ? GOOD : BAD,
        scroll_rate: 900,
      },
    ]);
  };

  const load = async () => {
    const lineId = LINES[index];
    clearTimeout(refreshTimer);

    // TODO 1
    try {
      const response = await withTimeout(fetch(`https://api.tfl.gov.uk/Line/${lineId}/Status`), 10000);
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      const data: LineStatusResponse[] = await response.json();
      name = data[0].name;
      status = data[0].lineStatuses[0].statusSeverityDescription;
      // The bar's fonts only have plain ASCII characters, so drop anything else from TfL's text.
      reason = (data[0].lineStatuses[0].reason ?? "").replace(/[^\x20-\x7E]/g, "");
    } catch (err) {
      status = `Error: ${err instanceof Error ? err.message : String(err)}`;
      reason = "";
    }

    // TODO 2
    if (stopped || lineId !== LINES[index]) return;

    draw();
    refreshTimer = setTimeout(load, REFRESH_MS);
  };

  const select = (step: number) => {
    index = (index + step + LINES.length) % LINES.length;
    name = LINES[index];
    status = "Loading...";
    reason = "";
    showReason = false;
    draw();
    clearTimeout(changeTimer);
    changeTimer = setTimeout(load, 500);
  };

  draw();
  void load();

  const unbind = listen("input", (event) => {
    if (stopped) return;
    if (event.key === "encoder") select(event.delta);
    else if (event.key === "ok" && event.action === "short") {
      showReason = !showReason; // stretch
      draw();
    } else if (event.key === "back" && event.action === "short") {
      // TODO 3
      clearTimeout(refreshTimer);
      clearTimeout(changeTimer);
      stopped = true;
      clearAll();
      setTimeout(unbind, 0);
    }
  });
}

main();
