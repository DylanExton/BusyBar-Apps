# P04 · Letter wheel

**You'll learn:** characters as numbers (`charCodeAt`, `String.fromCharCode`), indexing into strings,
wrapping an index in both directions, and `.map()` with `.join()`.

**The app:** a combination lock. Four letter wheels; set them to the secret word (`BUSY`) and press OK.
The status LED blinks green if it's right, red if not.

```
+--+ +--+ +--+ +--+
|B | |U | |S | |Y |   open
+--+ +--+ +--+ +--+
```

| control | does |
| ------- | ---- |
| turn | change the focused wheel (A → Z wraps round, both ways) |
| tap Start | focus the next wheel |
| tap OK | try the code |
| tap Back | quit |

## Concepts

**Characters are numbers.** Every character has a code: `"A".charCodeAt(0)` is 65, `"B"` is 66, up
to `"Z"` at 90. `String.fromCharCode(66)` goes the other way and gives `"B"`. So "every letter from A
to Z" is a loop from 65 to 90. The same `alphabet()` gives digits (`alphabet("0", "9")`) or lowercase.

**Strings are like arrays of characters.** `"ABC"[1]` is `"B"` and `"ABC".length` is 3. A wheel is
just a string and an index into it.

**Wrapping both ways.** Turning past Z should give A, and turning back from A should give Z. `%` (the
remainder) handles going forwards: `26 % 26` is 0. But in JavaScript `-1 % 26` is `-1`, so going
backwards needs one more step:

```ts
((index % length) + length) % length
// -1 → ((-1 % 26) + 26) % 26 → (−1 + 26) % 26 → 25, which is "Z"
```

`wrap()` is the most reused function in the rest of this path. The scrolling strip in P05 calls it for
every letter it draws.

**From indexes to a word.** The app keeps one number per wheel: `[1, 20, 18, 24]`. `.map()` turns each
into its letter (`["B", "U", "S", "Y"]`) and `.join("")` glues them together (`"BUSY"`).

## Tasks

1. TODO 1–3 in `wheel.ts`: `alphabet()`, `wrap()`, and the letter in `letterWheel()`.
2. TODO 4 in `main.ts`: check the code.

<details><summary>Hint: TODO 1</summary>

```ts
let chars = "";
for (let code = first.charCodeAt(0); code <= last.charCodeAt(0); code++) {
  chars += String.fromCharCode(code);
}
return chars;
```
</details>

<details><summary>Hint: TODO 4</summary>

```ts
const code = indexes.map((i) => LETTERS[i]).join("");
if (code === SECRET) {
  status = "open";
  draw("#20FF20FF");
  return;
}
status = "wrong";
draw("#FF2020FF");
```

(`return` stops here, so the `draw()` after it doesn't run as well.)
</details>

## Check yourself

At the start all four wheels show `A`. One left arrow gives `Z`, not an error. To open the lock:
→ once (B), Space, ← 6 times (U), Space, ← 8 times (S), Space, ← twice (Y), Enter. You should see
`status@62,4="open"` and `LED blinks #20FF20FF`.

## Stretch

- Mix wheels: make the last one go through digits with `alphabet("0", "9")`. The solution does this,
  so its secret is `BUS7`.
- Three wrong tries locks the wheels for 10 seconds. Remember to clear that timer if the app quits
  during the wait (exercise 04 of the main path).

## Solution

[`solution/`](solution). `cp solution/*.ts src/` to run it (overwrites yours).

**Next:** [P05 · Letter strip](../05-letter-strip)
