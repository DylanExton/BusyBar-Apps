// Primitives 08 solution: the canvas, with line() and saving from the stretch goals.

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
  private readonly pixels: boolean[];

  constructor(width = 72, height = 16) {
    this.width = width;
    this.height = height;
    this.pixels = new Array<boolean>(width * height).fill(false);
  }

  // TODO 1
  inside(x: number, y: number): boolean {
    return x >= 0 && x < this.width && y >= 0 && y < this.height;
  }

  get(x: number, y: number): boolean {
    return this.inside(x, y) && this.pixels[y * this.width + x];
  }

  // TODO 2
  set(x: number, y: number, on = true): void {
    if (this.inside(x, y)) this.pixels[y * this.width + x] = on;
  }

  clear(): void {
    this.pixels.fill(false);
  }

  // TODO 3
  toGrid(marks: Mark[] = []): string[] {
    const rows: string[] = [];
    for (let y = 0; y < this.height; y++) {
      let row = "";
      for (let x = 0; x < this.width; x++) row += this.get(x, y) ? ON : OFF;
      rows.push(row);
    }
    for (const mark of marks) {
      if (!this.inside(mark.x, mark.y)) continue;
      const row = rows[mark.y];
      rows[mark.y] = row.slice(0, mark.x) + mark.symbol + row.slice(mark.x + 1);
    }
    return rows;
  }

  /** Stretch: a straight line, with Bresenham's algorithm: step along, and track how far off the true line you are. */
  line(x0: number, y0: number, x1: number, y1: number): void {
    const dx = Math.abs(x1 - x0);
    const dy = -Math.abs(y1 - y0);
    const sx = x0 < x1 ? 1 : -1;
    const sy = y0 < y1 ? 1 : -1;
    let err = dx + dy;
    let x = x0;
    let y = y0;
    for (;;) {
      this.set(x, y);
      if (x === x1 && y === y1) return;
      const e2 = 2 * err;
      if (e2 >= dy) {
        err += dy;
        x += sx;
      }
      if (e2 <= dx) {
        err += dx;
        y += sy;
      }
    }
  }

  /** Stretch: every pixel as one string of "0" and "1", for localStorage. */
  save(): string {
    return this.pixels.map((on) => (on ? "1" : "0")).join("");
  }

  load(saved: string): void {
    if (saved.length !== this.pixels.length) return;
    for (let i = 0; i < saved.length; i++) this.pixels[i] = saved[i] === "1";
  }
}
