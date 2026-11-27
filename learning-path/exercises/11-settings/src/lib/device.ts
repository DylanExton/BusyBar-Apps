// The connection to the Busy Bar's HTTP API. On the bar, __BUSY_ADDR__ is "localhost":
// the app talks to the bar it is running on. You don't need to edit this file.

import { BusyBar } from "@busy-app/busy-lib";

export const device = new BusyBar({ addr: __BUSY_ADDR__ });
