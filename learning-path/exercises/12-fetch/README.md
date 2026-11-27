# 12 · Fetching data from the internet

**You'll learn:** `fetch`, JSON, `try` / `catch`, describing data with interfaces, and two classic
network problems: answers that arrive late, and too many requests.

**The app:** the live status of a London Underground line from TfL. Turn the encoder to pick a line;
it refreshes every 2 minutes. The bar needs Wi-Fi.

```
District         4/11
Good Service
```

## Concepts

**`fetch(url)`** asks a web server for something. It's slow (from milliseconds to seconds), so it's
async: `const response = await fetch(url)`. Then `await response.json()` turns the answer's text into
objects and arrays. See for yourself: open <https://api.tfl.gov.uk/Line/central/Status> in a browser.

**JSON** is text that describes data: `{ "name": "Central", "lineStatuses": [ ... ] }`. It looks just
like JavaScript objects and arrays.

**Interfaces** describe the shape of an object, so TypeScript knows what fields the answer has:

```ts
interface LineStatusResponse {
  name: string;
  lineStatuses: { statusSeverityDescription: string }[];
}
```

TypeScript trusts you here: if the real answer is different, you only find out when it runs. Describe
only the fields you use.

**`try` / `catch`.** Networks fail: no Wi-Fi, a timeout, a server error. Code in `try { }` that throws
an error jumps to `catch (error) { }` instead of crashing the app. Also check `response.ok`: a 404 or
500 isn't an error to fetch, just an answer you didn't want.

**Answers arriving late.** Turn the wheel quickly and you start several requests; they can come back in
any order. Before showing an answer, check it's still for the line you're looking at.

**Debouncing.** Instead of fetching on every click, wait until the wheel has stopped for a moment
(`changeTimer`), then fetch once. Already done for you; read how it works.

**Memory.** The bar has very little. Pick API endpoints with small answers. This one is about 2.5 KB;
TfL's list of every station on a line is 440 KB, far too big.

## Tasks

1. TODO 1: fetch the status and show it, with error handling.
2. TODO 2: ignore answers that are no longer wanted.
3. TODO 3: stop both timers when quitting.

<details><summary>Hint: TODO 1, line by line</summary>

The code is in the comment; uncomment it, then make sure you can say what each line does:

- `` fetch(`https://api.tfl.gov.uk/Line/${lineId}/Status`) `` starts the request.
- `withTimeout(..., 10000)` (in `src/lib/net.ts`) gives up after 10 seconds, so the app never waits forever.
- `await` pauses here until the answer arrives (or the timeout or an error).
- `if (!response.ok) throw ...` turns a 404 or 500 into an error, which jumps to `catch`.
- `const data: LineStatusResponse[] = await response.json()` reads the body as JSON. TfL sends a
  list with one line in it, so the line is `data[0]`.
- `catch (err)` runs if anything above failed, and puts the error on screen.
</details>

<details><summary>Hint: TODO 2</summary>

`lineId` was saved before the `await`. After it:

```ts
if (stopped || lineId !== LINES[index]) return;
```

Without the `stopped` check, an answer arriving after Back would draw again and start a new refresh
timer, and the app would never close.
</details>

## Check yourself

`npm run sim` uses your computer's internet, so it works without the bar. You should see
`Loading...` and then the status; turn right and the next line loads. To test the error path,
disconnect from the internet and try again.

On a work network that inspects HTTPS, run `export NODE_OPTIONS=--use-system-ca` first. That's only
for the simulator; the bar has its own connection.

## Stretch

- When there's a disruption, TfL includes a `reason`. Tap OK to show it scrolling instead of the status.
- Choose the starting line with an `enum` setting, like exercise 11.

## Solution

[`solution/main.ts`](solution/main.ts). `cp solution/main.ts src/main.ts` to run it (overwrites yours).

**Next:** [13 · Menus](../13-menus)
