// Text and colour helpers. Copy to src/lib/text.ts.

import { textWidth, type DeviceFont } from "@busy-app/busy-lib";

/** The bar's fonts are printable ASCII only: smart quotes become plain ones, anything else is dropped. */
export function ascii(text: string): string {
  return text
    .replace(/[\u2018\u2019]/g, "'")
    .replace(/[\u201C\u201D]/g, '"')
    .replace(/[\u2013\u2014]/g, "-")
    .replace(/[^\x20-\x7E]/g, "");
}

/** "#RGB"-style settings colours ("#RRGGBB") to the "#RRGGBBAA" the display expects. */
export function rgba(color: string, alpha = "FF"): string {
  if (/^#[0-9A-Fa-f]{8}$/.test(color)) return color;
  if (/^#[0-9A-Fa-f]{6}$/.test(color)) return `${color}${alpha}`;
  return `#FFFFFF${alpha}`;
}

/** The same colour at reduced opacity, for secondary text. */
export function dim(color: string, alpha = "80"): string {
  return `${rgba(color).slice(0, 7)}${alpha}`;
}

/**
 * Shortens text to fit `width` pixels, ending in "..". An alternative to scrolling.
 * Needs the font's glyph map: the build bundles maps only for fonts written as literals (`font: "small"`) somewhere in src/.
 */
export function fit(text: string, font: DeviceFont, width: number): string {
  if (textWidth(text, font) <= width) return text;
  let end = text.length;
  while (end > 0 && textWidth(`${text.slice(0, end)}..`, font) > width) end--;
  return `${text.slice(0, end)}..`;
}
