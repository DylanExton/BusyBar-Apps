// Exercise 12: Fetching data from the internet
// Live status of a tube line from TfL. Turn the encoder to pick a line; its status loads and
// refreshes every 2 minutes. The bar needs Wi-Fi for this one.
//
// fetch(url) asks a web server for data. It's async: `await` it. The answer is JSON (text that
// describes objects and arrays), which response.json() turns into real objects.
// Things go wrong on networks, so we wrap it in try / catch: if anything inside `try` fails,
// the code jumps to `catch` instead of crashing.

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

// The shape of the bits of TfL's answer we use. The real answer has many more fields.
// Try it in a browser: https://api.tfl.gov.uk/Line/central/Status
interface LineStatusResponse {
  name: string;
  lineStatuses: { statusSeverityDescription: string; reason?: string }[];
}

function main(): void {
  let index = 3; // start on the District line
  let name = LINES[index];
  let status = "Loading...";
  let refreshTimer: number | undefined = undefined;
  let changeTimer: number | undefined = undefined;
  let stopped = false;

  const draw = () => {
    show([
      { id: "line", type: "text", x: 0, y: 0, width: 56, text: name, font: "small", color: WHITE },
      { id: "pos", type: "text", x: 72, y: 0, align: "top_right", text: `${index + 1}/${LINES.length}`, font: "small", color: "#FFFFFF60" },
      {
        id: "status",
        type: "text",
        x: 0,
        y: 8,
        width: 72,
        text: status,
        font: "small",
        color: status === "Good Service" ? GOOD : BAD,
        scroll_rate: 900,
      },
    ]);
  };

  const load = async () => {
    const lineId = LINES[index];
    clearTimeout(refreshTimer);

    // TODO 1: fetch the status and show it.
    //   try {
    //     const response = await withTimeout(fetch(`https://api.tfl.gov.uk/Line/${lineId}/Status`), 10000);
    //     if (!response.ok) throw new Error(`HTTP ${response.status}`);   // e.g. 404 or 500
    //     const data: LineStatusResponse[] = await response.json();          // TfL sends a list with one line
    //     name = data[0].name;
    //     status = data[0].lineStatuses[0].statusSeverityDescription;
    //   } catch (err) {
    //     status = `Error: ${err}`;
    //   }

    // TODO 2: the user may have turned to another line, or quit, while we waited.
    // If stopped is true, or lineId isn't LINES[index] any more, return without drawing.

    draw();
    refreshTimer = setTimeout(load, REFRESH_MS); // load again later
  };

  // Turning the encoder fast would start a request for every line you pass. Instead, wait until
  // the wheel has been still for half a second, then load. (This trick is called "debouncing".)
  const select = (step: number) => {
    index = (index + step + LINES.length) % LINES.length;
    name = LINES[index];
    status = "Loading...";
    draw();
    clearTimeout(changeTimer);
    changeTimer = setTimeout(load, 500);
  };

  draw();
  void load();

  const unbind = listen("input", (event) => {
    if (stopped) return;
    if (event.key === "encoder") select(event.delta);
    else if (event.key === "back" && event.action === "short") {
      // TODO 3: stop both timers (refreshTimer and changeTimer) so the app can close.
      stopped = true;
      clearAll();
      setTimeout(unbind, 0);
    }
  });
}

main();

// STRETCH
// - When there's a disruption, TfL includes a `reason`. Tap OK to show it scrolling instead of the status.
// - Pick the starting line from a settings.json enum (like exercise 11).
