// An accelerator: turns encoder clicks into bigger steps when you turn fast.
// This file is the primitive. main.ts uses it to move a value from 0 to 1000.
//
// Turning slowly moves 1 per click, for precision. Spinning the wheel moves 10 per click, so big
// ranges don't take hundreds of clicks. Phones and car stereos do the same with their dials.

/** Clicks less than `under` milliseconds apart move `step` instead of 1. */
export interface Tier {
  under: number;
  step: number;
}

// Fastest first. These are a starting point: tune them on the real bar, where clicks arrive at a
// different rate from the simulator's key repeat.
export const DEFAULT_TIERS: Tier[] = [
  { under: 40, step: 10 },
  { under: 80, step: 4 },
  { under: 150, step: 2 },
];

/** Takes one click's delta (+1 or -1) and returns how far to move: +1, -10, ... */
export type Accelerator = (delta: number) => number;

export function createAccelerator(tiers: Tier[] = DEFAULT_TIERS): Accelerator {
  // A closure: these two variables belong to this createAccelerator() call, and the function
  // returned below keeps using them between clicks. Each accelerator gets its own pair, so two
  // sliders accelerate independently.
  let lastAt = 0;
  let lastDelta = 0;

  return (delta) => {
    const now = Date.now();
    const gap = now - lastAt; // milliseconds since the previous click

    // TODO 1: was the previous click in the other direction? Then `turnedBack` is true.
    const turnedBack = false;

    // TODO 2: remember this click for next time: set lastAt and lastDelta.

    // TODO 3: turning back always starts slow, so return `delta` as it is.
    // Otherwise, find the first tier where gap < tier.under and return delta * tier.step.
    // If no tier matches, the click was slow: return `delta`.
    // A `for (const tier of tiers) { ... }` loop goes through the list in order.
    return delta;
  };
}
