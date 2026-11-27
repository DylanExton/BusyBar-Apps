# 07 · Arrays and a message board

**You'll learn:** arrays (lists), indexes, `.length`, the `? :` operator, and starting and stopping an
interval on demand.

**The app:** a list of status messages to flip through. Start turns automatic cycling on and off.

```
2/5           AUTO
Back in 5 minutes
```

## Concepts

**Arrays.** `const MESSAGES = ["a", "b", "c"]`. `MESSAGES[0]` is `"a"`: counting starts at **0**.
`MESSAGES.length` is 3, so the last index is `length - 1`. People count from 1, so show `index + 1`.

**Wrapping in both directions.** `(index + step) % length` works going forward, but going back from 0
gives -1, and `-1 % 5` is -1 in JavaScript. Adding the length first fixes it:
`(index + step + length) % length`.

**`condition ? a : b`** is a short if/else that gives a value: `auto ? "AUTO" : ""`.

**A timer you can toggle.** Keep the interval's id in a variable, `undefined` while it isn't running.
Starting: `cycleTimer = setInterval(...)`. Stopping: `clearInterval(cycleTimer); cycleTimer = undefined;`.
Checking: `cycleTimer !== undefined`.

## Tasks

1. TODO 1 and 2: show the position and the message.
2. TODO 3: `move()` with wrap-around.
3. TODO 4 and 5: toggle cycling.
4. TODO 6: stop the interval when quitting.

<details><summary>Hint: TODO 1</summary>

`` text: `${index + 1}/${MESSAGES.length}` ``
</details>

<details><summary>Hint: Back doesn't close the app when AUTO is on</summary>

The interval is still pending. `clearInterval(cycleTimer)` before unbinding.
</details>

## Check yourself

In the simulator: right from 5/5 goes to 1/5, left from 1/5 goes to 5/5. Space starts AUTO and the
message changes every 3 seconds. Backspace with AUTO on still closes the app.

## Stretch

- Restart the 3 seconds whenever you turn the encoder, so you get time to read.
- Hold OK to jump back to the first message.
- Add your own messages to the array.

## Solution

[`solution/main.ts`](solution/main.ts). `cp solution/main.ts src/main.ts` to run it (overwrites yours).

**Next:** [08 · Shapes](../08-shapes)
