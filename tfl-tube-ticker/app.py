import sys
import time
from dataclasses import dataclass
import argparse
import requests
from busylib import BusyBar, types
import logging

### ---- LOGGING CONFIGURATION ---- ###
# Suppress the BusyBar Client Display & httpx2 Logger to WARNING
logging.getLogger("busylib.client.display").setLevel(logging.WARNING)
logging.getLogger("httpx2").setLevel(logging.WARNING)

output_handler = logging.StreamHandler(stream=sys.stdout)
log_formatter = logging.Formatter("%(asctime)s - %(levelname)s -  %(name)s - %(message)s")
output_handler.setFormatter(log_formatter)
logger = logging.getLogger("tfl-tube-ticker")
logger.addHandler(output_handler)
logger.setLevel(logging.DEBUG)

### ---- BUSYBAR VARIABLES ---- ###
ROW_Y = [0, 8]  # The heights for each row to be drawn
NUM_X = 2  # Row number column
DEST_X = 9  # Destination column (tune to your font)
TIME_X = 55  # Minutes column (tune so "due" and "12 m" both fit)
NUM_WIDTH = 5
DEST_WIDTH = 42
TIME_WIDTH = 15
APP_NAME = "tube-ticker"
TEXT_COLOR = "#F08000"

### ---- TFL SETTINGS ---- ###
TFL_API_BASE_URL = "https://api.tfl.gov.uk"
REQUEST_TIMEOUT = 10

### ---- DATACLASSES ---- ###
@dataclass
class Arrival:
    destination: str
    lineId: str
    minutes_to_arrival: int

### ---- TEST DATA ---- ###
TEST_ARRIVALS = [
    Arrival(destination="Upminster", lineId="district", minutes_to_arrival=0),  # short, due
    Arrival(destination="Edgware Road (Circle Line)", lineId="district", minutes_to_arrival=0),  # long, due
    Arrival(destination="Tower Hill", lineId="district", minutes_to_arrival=3),  # 10 chars
    Arrival(destination="Ealing Broadway", lineId="district", minutes_to_arrival=7),  # 15 chars
    Arrival(destination="Richmond", lineId="district", minutes_to_arrival=12),  # short, two digits
    Arrival(destination="Kensington (Olympia)", lineId="district", minutes_to_arrival=18),  # long, two digits
    Arrival(destination="Heathrow Terminal 5", lineId="district", minutes_to_arrival=24),  # long, two digits
]

Page = list[tuple[int, Arrival] | None]


def main():
    # Get all the args and populate the various variables with their values to be used as config for the app
    args = parse_arguments()
    host = args.host
    token = args.token
    line = args.line
    station = args.station
    direction = args.dir
    refresh_interval = args.refresh_interval
    scroll_interval = args.scroll_interval
    hold_first = args.hold_first
    test = args.test

    logger.info("Starting TFL Ticker app")
    # If a token is present then use the BusyBar Cloud API to make requests to the BusyBar
    if token is not None:
        bb = BusyBar(token=token)
        logger.debug("Created BusyBar instance with a token. Requests will be made via the BusyBar Cloud API")
    else:
        bb = BusyBar(host)
        logger.debug("Created BusyBar a host IP. Requests will be made via the API at the IP address")

    pages: list[Page] = [[]]
    # Get the NAPTAN of the station via the API call to StopPoint/Search?query=station
    naptan = get_naptan_for_station_name(station, line)
    if not is_station_on_line(naptan, line):
        logger.error(f"Station {station} is not on the {line} line... exiting")
        draw_error_message(bb, f"{station} is not on the {line} line, please choose a valid station/line")
        exit(1)
    logger.info(f"Getting arrivals for the {line} line at {station} station ({naptan})")
    try:
        while True:
            # Re-fetch arrivals every refresh interval; keep the old pages if the request fails
            try:
                logger.info("Refreshing arrivals data")
                arrivals = (
                    TEST_ARRIVALS
                    if test
                    else get_station_arrivals(naptan, line, direction)
                )
                logger.debug(f"Found {len(arrivals)} arrivals for {line}")
                for i, a in enumerate(arrivals, start=1):
                    logger.debug(f"{i}. {a.destination} - {a.minutes_to_arrival} min")
                pages = build_pages(arrivals, hold_first)
            except requests.RequestException as e:
                logger.warning(f"Failed to refresh arrivals, keeping previous data: {e}")

            # Draw cycle, changing pages every SCROLL seconds until the next refresh
            deadline = time.monotonic() + refresh_interval
            bb.display_clear()
            while time.monotonic() < deadline:
                for page in pages:
                    draw_to_bar(bb, page)
                    time.sleep(scroll_interval)
    except KeyboardInterrupt:
        logger.debug(f"Clearing Busy Bar Display")
    finally:
        draw_error_message(bb, "App Exited")
        time.sleep(5)
        bb.display_clear()
        logger.info("TFL Ticker has been terminated...")



def parse_arguments():
    parser = argparse.ArgumentParser(
        description="London Underground BusyBar arrival ticker"
    )
    parser.add_argument(
        "--test",
        action="store_true",
        help="Use test data instead of fetching from API"
    )

    parser.add_argument(
        "--hold-first",
        action="store_true",
        help="Hold the first arrival at the top of the bar"
    )

    parser.add_argument(
        "--host",
        type=str,
        default="10.0.4.20",
        help="BusyBar Host (unused if --token is set)"
    )

    parser.add_argument(
        "--token",
        type=str,
        default=None,
        help="BusyBar API token to use with the cloud API endpoint"
    )

    parser.add_argument(
        "--line",
        type=str,
        default="district",
        help="TFL Tube line to display on the BusyBar"
    )

    parser.add_argument(
        "--station",
        type=str,
        default="earls court",
        help="TFL Tube station to display arrivals for on the BusyBar"
    )

    parser.add_argument(
        "--dir",
        type=str,
        choices=["northbound", "eastbound", "southbound", "westbound"],
        default="westbound",
        help="TFL Tube direction to display on the BusyBar"
    )

    parser.add_argument(
        "--refresh-interval",
        type=int,
        default=30,
        help="API Data Refresh interval in seconds"
    )

    parser.add_argument(
        "--scroll-interval",
        type=int,
        default=5,
        help="Page Scroll interval in seconds"
    )

    return parser.parse_args()

def get_naptan_for_station_name(station_name: str, line: str) -> str:
    # https://api.tfl.gov.uk/StopPoint/Search?query={query}[&modes][&faresOnly][&maxResults][&lines][&includeHubs][&tflOperatedNationalRailStationsOnly]
    url = TFL_API_BASE_URL + "/StopPoint/Search"
    params = {"query": station_name, "modes": "tube", "lines": line}
    resp = requests.get(url, params=params, timeout=REQUEST_TIMEOUT)
    logger.debug("Sent the following request: " + resp.url)
    resp.raise_for_status()
    matches = resp.json().get("matches", [])
    if not matches:
        raise SystemExit(f"No station matching '{station_name}' found on the {line} line")
    naptan = matches[0]["id"]
    logger.debug("NAPTAN Retrieved: " + naptan)
    return naptan


def get_station_arrivals(naptan: str, line: str, direction: str) -> list[Arrival]:
    logger.debug("Retrieving station arrivals for " + naptan + " for line " + line + " - " + direction)
    url = TFL_API_BASE_URL + "/StopPoint/" + naptan + "/Arrivals"
    resp = requests.get(url, timeout=REQUEST_TIMEOUT)
    logger.debug("Sent the following request: " + resp.url)
    resp.raise_for_status()
    arrivals = resp.json()
    filtered = [
        Arrival(
            lineId=a.get("lineId", "?"),
            destination=format_destination(
                a.get("destinationName") or a.get("towards") or "Unknown"
            ),
            minutes_to_arrival=calculate_time_to_station(a.get("timeToStation", 0)),
        )
        for a in arrivals
        if direction.lower() in (a.get("platformName") or "").lower()
        and (a.get("lineId") or "").lower() == line.lower()
    ]
    filtered.sort(key=lambda a: a.minutes_to_arrival)
    return filtered


def calculate_time_to_station(seconds_to_arrival: int) -> int:
    return max(0, round(seconds_to_arrival / 60))


def format_destination(station_name: str) -> str:
    for suffix in (" Underground Station", " Station"):
        if station_name.endswith(suffix):
            return station_name[: -len(suffix)]
        if station_name.startswith("Check "):
            return "Unknown"
    return station_name


def draw_to_bar(bb: BusyBar, page: Page | None) -> None:
    elements = []

    if not page or not any(page):
        elements.append(
            types.TextElement(
                id="status",
                type="text",
                x=2,
                y=ROW_Y[0],
                text="No trains",
                font="small",
                color=TEXT_COLOR,
                display=types.DisplayName.FRONT,
            )
        )
    else:
        for row, entry in enumerate(page[: len(ROW_Y)]):
            if entry is None:
                continue
            number, arrival = entry
            label = "due" if arrival.minutes_to_arrival == 0 else f"{arrival.minutes_to_arrival} m"
            columns = [
                (f"row{row}_num", NUM_X, NUM_WIDTH, f"{number}.", False),
                (f"row{row}_dest", DEST_X, DEST_WIDTH, arrival.destination, True),
                (f"row{row}_time", TIME_X, TIME_WIDTH, label, False),
            ]
            for el_id, x, width, text, scrolls in columns:
                el = types.TextElement(
                        id=el_id,
                        type="text",
                        x=x,
                        y=ROW_Y[row],
                        text=text,
                        font="small",
                        color=TEXT_COLOR,
                        width=width,
                        display=types.DisplayName.FRONT,
                    )
                if scrolls:
                    el.scroll_rate =  750
                    el.scroll_start_delay = 100
                elements.append(el)

    bb.display_draw(
        types.DisplayElements(application_name=APP_NAME, elements=elements),
        clear_before_draw=False,
    )

def draw_error_message(bb: BusyBar, message: str) -> None:
    elements = [types.TextElement(
        id="error_msg",
        type="text",
        x=2,
        y=1,
        text=message,
        font="extra_large",
        color=TEXT_COLOR,
        width=70,
        display=types.DisplayName.FRONT,
        scroll_rate=1200,
        scroll_start_delay=500,
    )]

    bb.display_draw(
        types.DisplayElements(application_name=APP_NAME, elements=elements, led_notification_color=TEXT_COLOR),
        clear_before_draw=True,
    )

def build_pages(departures: list[Arrival], hold_first: bool) -> list[Page]:
    n = min(len(departures),9)
    if n == 0:
        return [[]]
    if n == 1:
        return [[(1, departures[0]), None]]
    if hold_first:
        return [
        [(1, departures[0]), (i + 2, departures[i + 1])]
        for i in range(n - 1)
        ]
    else:
        return [
            [(i + 1, departures[i]), (i + 2, departures[i + 1])]
            for i in range(n - 1)
    ]

def is_station_on_line(naptan:str, line:str) -> bool:
    # https://api.tfl.gov.uk/StopPoint/{naptan}?includeCrowdingData=false
    # Note: this call can take up to a few seconds to return and therefore can block the startup for this time.
    # there is no other way to make this faster without caching the results or something like that
    url = TFL_API_BASE_URL + f"/StopPoint/{naptan}?includeCrowdingData=false"
    resp = requests.get(url, timeout=REQUEST_TIMEOUT)
    logger.debug("Sent the following request: " + resp.url)
    resp.raise_for_status()
    station_data = resp.json()
    lines_at_station = [
        line["name"] for line in station_data["lines"]
    ]

    for l in lines_at_station:
        logger.debug(f"Found station: {l.lower()} comparing to {line.lower()}")
        if l.lower() == line.lower():
            return True

    return False

if __name__ == "__main__":
    main()