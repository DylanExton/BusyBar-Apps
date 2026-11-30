// A canvas: every pixel of the screen, on or off, that you can set one at a time.
// Rectangles and text are shapes the bar draws for you. A canvas is the level below: you decide each
// pixel, then send the whole picture as one image (an XPM bitmap, see main.ts).
//
// This file is the primitive. main.ts turns it into an etch-a-sketch.

/** Something drawn on top of the picture without changing it, like the cursor. */
export interface Mark {
  x: number;
  y: number;
  /** One character: which palette colour to draw it in. */
  symbol: string;
}

export const OFF = ".";
export const ON = "#";

export class Canvas {
  readonly width: number;
  readonly height: number;
  // The picture as one long list: row 0 first, then row 1... A pixel's place in it is
  // y * width + x. One flat list is simpler (and smaller) than a list of rows.
  private readonly pixels: boolean[];

  constructor(width = 72, height = 16) {
    this.width = width;
    this.height = height;
    this.pixels = new Array<boolean>(width * height).fill(false);
  }

  // TODO 1: true when (x, y) is on the canvas: x from 0 to width - 1, y from 0 to height - 1.
  inside(x: number, y: number): boolean {
    return true;
  }

  get(x: number, y: number): boolean {
    return this.inside(x, y) && this.pixels[y * this.width + x];
  }

  // TODO 2: switch the pixel at (x, y) on (or off, with on = false). Do nothing if it isn't inside.
  set(x: number, y: number, on = true): void {}

  clear(): void {
    this.pixels.fill(false);
  }

  // TODO 3: the picture as rows of text, one character per pixel: ON for lit pixels, OFF for the rest.
  //   A 3×2 canvas with only (1, 0) lit → [".#.", "..."]
  // Then draw each mark over it: in row mark.y, replace the character at mark.x with mark.symbol.
  // row.slice(0, x) + symbol + row.slice(x + 1) is the row with one character swapped.
  toGrid(marks: Mark[] = []): string[] {
    // Until this is written: a blank picture, so the app runs. (An empty list makes generateXpm2() throw.)
    return new Array<string>(this.height).fill(OFF.repeat(this.width));
  }
}
