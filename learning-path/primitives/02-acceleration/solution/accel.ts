// Primitives 02 solution: the accelerator.

/** Clicks less than `under` milliseconds apart move `step` instead of 1. */
export interface Tier {
  under: number;
  step: number;
}

// Fastest first. Tune these on the real bar.
export const DEFAULT_TIERS: Tier[] = [
  { under: 40, step: 10 },
  { under: 80, step: 4 },
  { under: 150, step: 2 },
];

/** Takes one click's delta (+1 or -1) and returns how far to move: +1, -10, ... */
export type Accelerator = (delta: number) => number;

export function createAccelerator(tiers: Tier[] = DEFAULT_TIERS): Accelerator {
  let lastAt = 0;
  let lastDelta = 0;

  return (delta) => {
    const now = Date.now();
    const gap = now - lastAt;

    // TODO 1
    const turnedBack = lastDelta !== 0 && delta !== lastDelta;

    // TODO 2
    lastAt = now;
    lastDelta = delta;

    // TODO 3
    if (turnedBack) return delta;
    for (const tier of tiers) {
      if (gap < tier.under) return delta * tier.step;
    }
    return delta;
  };
}
