import { errorMessage, report } from "./app";
import {
  DEFAULTS,
  MAX_FAVOURITES,
  loadConfig,
  loadFavourites,
  saveFavourites,
  saveMenuSettings,
  type Config,
  type Favourite,
  type MenuSettings,
} from "./config";
import { LINES, findStation, lineName, naptanOf, stationsOf, type Station } from "./lines";
import { buildPages, type Page } from "./pages";
import { clearAll, show, type Frame } from "./screen";
import { TEST_ARRIVALS, getArrivals, getDirections, type Arrival } from "./tfl";
import { menuFrame, messageFrame, tickerFrame } from "./views";

const FLASH_MS = 1500;
const RETRY_BASE_MS = 5000;
const PAGE_TIME_OPTIONS = [2, 3, 4, 5, 6, 8, 10, 15, 20, 30];
const COMPASS_DIRECTIONS = ["northbound", "southbound", "eastbound", "westbound"];

interface MenuItem {
  label: string;
  select?: () => void;
  long?: () => void;
}

interface MenuScreen {
  title: string;
  items: MenuItem[];
  index: number;
  /** Rebuilds the items when the screen is shown again, so labels reflect the current settings. */
  rebuild?: () => MenuItem[];
}

type Timer = ReturnType<typeof setTimeout> | undefined;

let config: Config = DEFAULTS;
let ready = false;
let stopped = false;
let station: Station | null = null;

let arrivals: Arrival[] | null = null;
let pages: Page[] = [[]];
let pageIndex = 0;
let lastError: string | null = null;
let failures = 0;
/** Bumped when the line, station or direction changes, so responses for the old one are discarded. */
let generation = 0;
let inFlight = false;

/** Open menu screens, innermost last; empty while the ticker is showing. */
let menu: MenuScreen[] = [];

let pageTimer: Timer;
let refreshTimer: Timer;
let flashTimer: Timer;
let unbind: (() => void) | undefined;

const titleCase = (s: string) => s.replace(/\b[a-z]/g, (c) => c.toUpperCase());
const directionLabel = (d: string) => (d === "all" ? "All" : titleCase(d));
const directionShort = (d: string) => (d.endsWith("bound") ? d[0].toUpperCase() : directionLabel(d));
const favouriteLabel = (f: Favourite) => `${lineName(f.line)} ${f.station} ${directionShort(f.direction)}`;
const topScreen = () => menu[menu.length - 1];

// ---- Drawing ----

function tickerView(): Frame {
  if (!station && !config.testMode) {
    return messageFrame(
      `${config.station} is not on the ${lineName(config.line)} line. Press OK to choose a station.`,
      config.color,
    );
  }
  if (!arrivals) return messageFrame(lastError ? `TfL error: ${lastError}` : "Loading...", config.color);
  return tickerFrame(pages[pageIndex] ?? [], config.color);
}

function redraw(): void {
  if (stopped || !ready) return;
  clearTimeout(flashTimer);
  flashTimer = undefined;
  const screen = topScreen();
  if (screen) {
    const item = screen.items[screen.index];
    show(menuFrame(screen.title, item?.label ?? "", screen.index, screen.items.length, config.color));
  } else {
    show(tickerView());
  }
}

/** Shows a short message, then returns to whatever is current. */
function flash(text: string): void {
  show(messageFrame(text, config.color));
  clearTimeout(flashTimer);
  flashTimer = setTimeout(() => {
    flashTimer = undefined;
    redraw();
  }, FLASH_MS);
}

// ---- Ticker ----

function rebuildPages(): void {
  pages = buildPages(arrivals ?? [], config.holdFirst);
  pageIndex = Math.min(pageIndex, pages.length - 1);
}

function startTicker(): void {
  redraw();
  restartPageTimer();
  void refreshNow();
}

function stopTicker(): void {
  clearTimeout(pageTimer);
  clearTimeout(refreshTimer);
  pageTimer = undefined;
  refreshTimer = undefined;
}

/** (Re)starts the page countdown, so a manual step holds the page for one full interval. */
function restartPageTimer(): void {
  clearTimeout(pageTimer);
  pageTimer = undefined;
  if (stopped || menu.length > 0 || pages.length < 2) return;
  pageTimer = setTimeout(() => {
    pageTimer = undefined;
    pageIndex = (pageIndex + 1) % pages.length;
    if (!flashTimer) redraw();
    restartPageTimer();
  }, config.scrollInterval * 1000);
}

function stepPage(delta: number): void {
  if (pages.length < 2) return;
  pageIndex = (pageIndex + delta + pages.length) % pages.length;
  redraw();
  restartPageTimer();
}

async function refreshNow(): Promise<void> {
  clearTimeout(refreshTimer);
  refreshTimer = undefined;
  if (stopped || menu.length > 0 || inFlight) return;
  if (!station && !config.testMode) return;

  const gen = generation;
  inFlight = true;
  try {
    const result = config.testMode
      ? TEST_ARRIVALS
      : await getArrivals(config.line, naptanOf(station as Station), config.direction);
    if (gen === generation) {
      arrivals = result;
      failures = 0;
      lastError = null;
      rebuildPages();
    }
  } catch (err) {
    if (gen === generation) {
      failures += 1;
      lastError = errorMessage(err);
      report(err);
    }
  } finally {
    inFlight = false;
  }

  if (stopped || menu.length > 0) return;
  if (gen !== generation) {
    void refreshNow();
    return;
  }
  const interval = config.refreshInterval * 1000;
  const delay = failures > 0 ? Math.min(interval, RETRY_BASE_MS * 2 ** (failures - 1)) : interval;
  refreshTimer = setTimeout(() => void refreshNow(), delay);
  if (!flashTimer) redraw();
  if (!pageTimer) restartPageTimer();
}

function saveFavourite(): void {
  if (!station) {
    flash("Choose a station first");
    return;
  }
  const fav: Favourite = { line: config.line, station: station.name, direction: config.direction };
  const favs = loadFavourites();
  if (favs.some((f) => f.line === fav.line && f.station === fav.station && f.direction === fav.direction)) {
    flash("Already saved");
    return;
  }
  let message = "Saved";
  if (favs.length >= MAX_FAVOURITES) {
    favs.shift();
    message = "Saved, replaced oldest";
  }
  favs.push(fav);
  saveFavourites(favs);
  flash(message);
}

// ---- Settings ----

function applySettings(changes: Partial<MenuSettings>): void {
  saveMenuSettings(changes);
  const locationChanged =
    (changes.line !== undefined && changes.line !== config.line) ||
    (changes.station !== undefined && changes.station !== config.station) ||
    (changes.direction !== undefined && changes.direction !== config.direction);
  config = { ...config, ...changes };
  if (locationChanged) {
    generation += 1;
    station = findStation(config.line, config.station);
    arrivals = null;
    lastError = null;
    failures = 0;
    pages = [[]];
    pageIndex = 0;
  } else if (changes.holdFirst !== undefined) {
    rebuildPages();
  }
}

// ---- Menu ----

function openMenu(): void {
  stopTicker();
  const screen: MenuScreen = { title: "Menu", items: [], index: 0, rebuild: topItems };
  screen.items = topItems();
  menu = [screen];
  redraw();
}

function closeMenu(): void {
  menu = [];
  startTicker();
}

function push(screen: MenuScreen): void {
  menu.push(screen);
  redraw();
}

/** Rebuilds the innermost screen, dropping it when nothing is left in it. */
function refreshTop(): void {
  const screen = topScreen();
  if (!screen?.rebuild) return;
  screen.items = screen.rebuild();
  if (screen.items.length === 0) {
    menu.pop();
    refreshTop();
    return;
  }
  screen.index = Math.min(screen.index, screen.items.length - 1);
}

function back(): void {
  menu.pop();
  if (menu.length === 0) {
    closeMenu();
    return;
  }
  refreshTop();
  redraw();
}

function topItems(): MenuItem[] {
  const items: MenuItem[] = [];
  const favs = loadFavourites();
  if (favs.length > 0) items.push({ label: `Favourites (${favs.length})`, select: openFavourites });
  items.push(
    { label: `Line: ${lineName(config.line)}`, select: openLines },
    { label: `Station: ${station?.name ?? config.station}`, select: () => openStations(config.line) },
    {
      label: `Direction: ${directionLabel(config.direction)}`,
      select: () => (station ? openDirections(config.line, station) : openStations(config.line)),
    },
    { label: `Hold first: ${config.holdFirst ? "On" : "Off"}`, select: openHoldFirst },
    { label: `Page time: ${config.scrollInterval} s`, select: openPageTime },
  );
  return items;
}

function favouriteItems(): MenuItem[] {
  return loadFavourites().map((f, i) => ({
    label: favouriteLabel(f),
    select: () => {
      applySettings({ line: f.line, station: f.station, direction: f.direction });
      closeMenu();
    },
    long: () => deleteFavourite(i),
  }));
}

function openFavourites(): void {
  push({ title: "Favourites", items: favouriteItems(), index: 0, rebuild: favouriteItems });
}

function deleteFavourite(index: number): void {
  const favs = loadFavourites();
  favs.splice(index, 1);
  saveFavourites(favs);
  refreshTop();
  flash("Deleted");
}

function openLines(): void {
  push({
    title: "Line",
    items: LINES.map((l) => ({ label: l.name, select: () => openStations(l.id) })),
    index: Math.max(0, LINES.findIndex((l) => l.id === config.line)),
  });
}

function openStations(lineId: string): void {
  const stations = stationsOf(lineId);
  const current = lineId === config.line && station ? station.code : null;
  push({
    title: lineName(lineId),
    items: stations.map((s) => ({ label: s.name, select: () => openDirections(lineId, s) })),
    index: Math.max(0, stations.findIndex((s) => s.code === current)),
  });
}

function openDirections(lineId: string, target: Station): void {
  const screen: MenuScreen = { title: "Direction", items: [{ label: "Loading..." }], index: 0 };
  push(screen);

  const finish = (found: string[]) => {
    if (stopped || topScreen() !== screen) return;
    const options = ["all", ...(found.length > 0 ? found : COMPASS_DIRECTIONS)];
    const sameStation = lineId === config.line && target.code === station?.code;
    if (sameStation && !options.includes(config.direction)) options.push(config.direction);
    screen.items = options.map((d) => ({
      label: directionLabel(d),
      select: () => {
        applySettings({ line: lineId, station: target.name, direction: d });
        closeMenu();
      },
    }));
    screen.index = sameStation ? Math.max(0, options.indexOf(config.direction)) : 0;
    redraw();
  };

  if (config.testMode) {
    finish([]);
    return;
  }
  getDirections(lineId, naptanOf(target)).then(finish, (err) => {
    report(err);
    finish([]);
  });
}

function openHoldFirst(): void {
  push({
    title: "Hold first",
    items: ["Off", "On"].map((label, i) => ({
      label,
      select: () => {
        applySettings({ holdFirst: i === 1 });
        back();
      },
    })),
    index: config.holdFirst ? 1 : 0,
  });
}

function openPageTime(): void {
  const options = PAGE_TIME_OPTIONS.includes(config.scrollInterval)
    ? PAGE_TIME_OPTIONS
    : [...PAGE_TIME_OPTIONS, config.scrollInterval].sort((a, b) => a - b);
  push({
    title: "Page time",
    items: options.map((s) => ({
      label: `${s} s`,
      select: () => {
        applySettings({ scrollInterval: s });
        back();
      },
    })),
    index: options.indexOf(config.scrollInterval),
  });
}

// ---- Input and lifecycle ----

function quit(): void {
  stopped = true;
  stopTicker();
  clearTimeout(flashTimer);
  void clearAll();
  // Not detached from inside the handler itself: with nothing else left the unbind stops the app while the handler is still running.
  setTimeout(() => unbind?.(), 0);
}

function onInput(event: BusyInputEvent): void {
  if (stopped) return;
  if (!ready) {
    if (event.key === "back" && event.action === "short") quit();
    return;
  }

  const screen = topScreen();
  if (!screen) {
    if (event.key === "encoder") stepPage(event.delta);
    else if (event.key === "ok" && event.action === "short") openMenu();
    else if (event.key === "ok" && event.action === "long") saveFavourite();
    else if (event.key === "back" && event.action === "short") quit();
    return;
  }

  if (event.key === "encoder") {
    const count = screen.items.length;
    screen.index = (screen.index + event.delta + count) % count;
    redraw();
  } else if (event.key === "ok" && event.action === "short") {
    screen.items[screen.index]?.select?.();
  } else if (event.key === "ok" && event.action === "long") {
    screen.items[screen.index]?.long?.();
  } else if (event.key === "back" && event.action === "short") {
    back();
  }
}

function start(loaded: Config): void {
  if (stopped) return;
  config = loaded;
  station = findStation(config.line, config.station);
  ready = true;
  startTicker();
}

/**
 * Entry point, called at the end of the file: the device runs this script from top to bottom and starts nothing by itself.
 */
function main(): void {
  unbind = listen("input", onInput);
  show(messageFrame("Loading...", DEFAULTS.color));
  loadConfig().then(start, (err) => {
    report(err);
    start(DEFAULTS);
  });
}

main();
