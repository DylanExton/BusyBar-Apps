# TfL Tube Ticker

A live London Underground arrivals ticker for the Busy Bar. It polls the TfL Unified API for a chosen line, station and direction, and cycles the upcoming trains across the bar two rows at a time.

```
1. Upminster      due
2. Tower Hill     3 m
```

Each row has three columns: arrival number, destination (scrolls if it is too long), and time to arrival (`due` or `N m`).

## Requirements

- Python 3.10+ (uses `X | Y` type unions and built-in generics)
- `requests`
- `busylib` (Busy Bar client)
- A Busy Bar reachable either by host IP (e.g. USB) or through the Busy Bar Cloud API

## Usage

```bash
python app.py [options]
```

Example: eastbound District line trains from Turnham Green, via a local host:

```bash
python app.py --station "turnham green" --line district --dir eastbound --host 10.0.4.20
```

Example: same, through the Busy Bar Cloud API:

```bash
python app.py --station "turnham green" --line district --dir eastbound --token <BUSYBAR_TOKEN>
```

### Options

| Option | Default | Description |
|---|---|---|
| `--station` | `earls court` | Station name to search for. Quote names containing spaces. |
| `--line` | `district` | TfL line ID (e.g. `district`, `central`, `northern`). |
| `--dir` | `westbound` | One of `northbound`, `eastbound`, `southbound`, `westbound`. |
| `--host` | `10.0.4.20` | Busy Bar host IP. Ignored if `--token` is set. |
| `--token` | none | Busy Bar API token. When set, requests go through the Busy Bar Cloud API instead of the host. |
| `--refresh-interval` | `30` | Seconds between TfL data refreshes. |
| `--scroll-interval` | `5` | Seconds each page is shown before moving to the next. |
| `--hold-first` | off | Keep the nearest arrival fixed on the top row; only the bottom row cycles. |
| `--test` | off | Use built-in sample arrivals instead of live TfL data (see below). |

Stop the app with `Ctrl-C`. It shows "App Exited" for a few seconds, then clears the display.

## How it works

1. **Connect to the bar.** With `--token`, a cloud client is created; otherwise a client for `--host`.
2. **Resolve the station.** `GET /StopPoint/Search` (filtered to tube and the chosen line) returns matches; the first match's NAPTAN ID is used.
3. **Validate the station.** `GET /StopPoint/{naptan}` lists the lines serving the station. If the chosen line isn't one of them, an error is shown on the bar and the app exits with code 1. This call can take a few seconds, which delays startup.
4. **Poll arrivals.** `GET /StopPoint/{naptan}/Arrivals` is fetched every `--refresh-interval` seconds.
5. **Filter and sort.** Arrivals are kept only if `lineId` matches the line and `platformName` contains the direction (case-insensitive), then sorted soonest first.
6. **Build pages.** See below.
7. **Draw.** Pages are drawn in a loop, each held for `--scroll-interval` seconds, until the next refresh.

If a refresh fails with a network or HTTP error, the previous pages keep displaying and a warning is logged.

### Paging

With `n` arrivals the app produces `n - 1` pages of two rows, as a sliding window:

| Mode | Page 1 | Page 2 | Page 3 |
|---|---|---|---|
| Default | 1, 2 | 2, 3 | 3, 4 |
| `--hold-first` | 1, 2 | 1, 3 | 1, 4 |

Special cases: one arrival gives a single page with a blank second row; zero arrivals shows "No trains".

### Destination cleanup

The destination uses `destinationName`, falling back to `towards`, then `Unknown`. The suffixes " Underground Station" and " Station" are stripped, and placeholder values starting with "Check " (TfL uses these on some services) become `Unknown`.

## Display layout

Column positions and widths are constants near the top of `app.py`:

| Constant | Meaning |
|---|---|
| `ROW_Y` | Y position of each row |
| `NUM_X`, `DEST_X`, `TIME_X` | X position of the number, destination and time columns |
| `NUM_WIDTH`, `DEST_WIDTH`, `TIME_WIDTH` | Pixel width of each column |
| `TEXT_COLOR` | Text colour as a hex string |

The destination column scrolls horizontally when the name doesn't fit. The time column is placed at a fixed X so it stays aligned regardless of destination length. Tune these values if your font or display needs different spacing.

## Test mode

`--test` replaces the live arrivals with sample data covering awkward cases: short and long destinations, `due`, and one- and two-digit minutes. Use it to check column alignment and scrolling without waiting for real trains.

Test mode still resolves and validates the station against TfL at startup and still draws to the bar, so it needs network access and a reachable device.

## Logging

Logs go to stdout with timestamps and levels. The default level is `INFO`. Noisy `busylib` display and `httpx2` loggers are held at `WARNING`. To see request URLs, NAPTAN lookups and per-arrival output, set the `tfl-tube-ticker` logger to `DEBUG` in `app.py`.

## Known limitations

- **No TfL API key support.** Requests are unauthenticated and subject to TfL's anonymous rate limits.
- **First search match is used.** `matches[0]` is taken as the station; an ambiguous name may resolve to the wrong one.
- **Direction is a substring match** on `platformName`. Stations or lines whose platform names don't include a compass direction will show no trains.
- **Startup is not resilient.** The station search and validation calls have no retry; a network failure there ends the app. Only the periodic refresh is tolerant of failures.
- **Draw errors are not handled.** A failure talking to the bar during the draw loop will stop the app.
- **No stale-data indicator.** If refreshes keep failing, old times continue to display as if live.
