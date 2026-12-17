import { parseHex } from "./colour.ts";
import { RANDOM_SOURCES, type RandomSource } from "./random.ts";

export interface Settings {
  /** The vault's colour, or null before one is chosen. */
  color: string | null;
  favourites: string[];
  randomFrom: RandomSource;
}

/** Settings from saved data. Each damaged or missing field falls back on its own, so one bad value costs only itself. */
export function readSettings(data: unknown): Settings {
  const saved: Record<string, unknown> = data && typeof data === "object" ? { ...data } : {};
  const favourites = Array.isArray(saved.favourites) ? saved.favourites.map(readColor).filter((c) => c !== null) : [];
  return {
    color: readColor(saved.color),
    favourites: [...new Set(favourites)],
    randomFrom: RANDOM_SOURCES.find((source) => source === saved.randomFrom) ?? "presets",
  };
}

function readColor(value: unknown): string | null {
  return typeof value === "string" ? parseHex(value) : null;
}
