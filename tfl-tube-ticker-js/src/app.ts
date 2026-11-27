import manifest from "./appmeta/manifest.json";

/** The name the app draws under; the device clears elements by this id. */
export const APP = manifest.id;

export function errorMessage(err: unknown): string {
  return err instanceof Error ? err.message : String(err);
}

export function report(err: unknown): void {
  console.error(`${APP}: ${errorMessage(err)}`);
}

/** The bar's fonts are printable ASCII only. */
export function ascii(text: string): string {
  return text.replace(/[\u2018\u2019]/g, "'").replace(/[^\x20-\x7E]/g, "");
}
