import { parseHex } from "./colour.ts";
import { presetName } from "./presets.ts";
import { LOOKS, readElements, type ElementName, type Elements, type Look, type LookName } from "./looks.ts";
import { VARIATIONS, type Variation } from "./oklch.ts";
import { RANDOM_SOURCES, type RandomSource } from "./random.ts";
import { OBSIDIANS_ORDER, TITLE_ORDERS, type TitleOrder } from "./title.ts";

/** What a vault without a colour gets when it opens. */
export const NEW_VAULT_CHOICES = ["ask", "random", "nothing"] as const;
export type NewVault = (typeof NEW_VAULT_CHOICES)[number];

export interface Settings {
  /** Whether the vault is coloured. Off keeps the colour for later. */
  on: boolean;
  /** The vault's colour, or null before one is chosen. */
  color: string | null;
  /** Colours the user saved, shown as "Saved colours". */
  favourites: string[];
  randomFrom: RandomSource;
  look: Look;
  /** The user's own mix, used when `look` is "custom". */
  custom: Elements;
  variation: Variation;
  dimUnfocused: boolean;
  newVault: NewVault;
  /** The order of the names in each window's title. Obsidian's own order leaves titles alone. Shared by every vault on the computer; this is the vault's copy. */
  windowTitle: TitleOrder;
}

/** Settings from saved data. Each damaged or missing field falls back on its own, so one bad value costs only itself. */
export function readSettings(data: unknown): Settings {
  const saved: Record<string, unknown> = data && typeof data === "object" ? { ...data } : {};
  const favourites = Array.isArray(saved.favourites) ? saved.favourites.map(readColor).filter((c) => c !== null) : [];
  return {
    on: saved.on !== false,
    color: readColor(saved.color),
    favourites: [...new Set(favourites)],
    randomFrom: RANDOM_SOURCES.find((source) => source === saved.randomFrom) ?? "any",
    look: readLook(saved.look),
    custom: readElements(saved.custom),
    variation: VARIATIONS.find((variation) => variation === saved.variation) ?? "value",
    dimUnfocused: saved.dimUnfocused !== false,
    newVault: NEW_VAULT_CHOICES.find((choice) => choice === saved.newVault) ?? "ask",
    windowTitle: TITLE_ORDERS.find((order) => order === saved.windowTitle) ?? OBSIDIANS_ORDER,
  };
}

/**
 * What to do about a missing colour as the vault opens. `data` is what Obsidian loaded: null for no file, undefined for
 * one it could not read. An unreadable file may hold a colour, so it is left alone.
 */
export function onOpen(data: unknown): NewVault {
  const { on, color, newVault } = readSettings(data);
  return data === undefined || !on || color ? "nothing" : newVault;
}

/** What the current look colours. */
export function elementsOf(settings: Settings): Elements {
  return settings.look === "custom" ? settings.custom : LOOKS[settings.look];
}

/** Changes one element, which turns the look into "custom" starting from the look it came from. */
export function withElement<K extends ElementName>(settings: Settings, name: K, choice: Elements[K]): Settings {
  return { ...settings, look: "custom", custom: { ...elementsOf(settings), [name]: choice } };
}

/** Whether the vault's colour can be saved: presets are always on offer, and a saved colour is saved already. */
export function canSave({ color, favourites }: Settings): boolean {
  return color !== null && presetName(color) === null && !favourites.includes(color);
}

export function withFavourite(settings: Settings, color: string): Settings {
  if (settings.favourites.includes(color)) return settings;
  return { ...settings, favourites: [...settings.favourites, color] };
}

export function withoutFavourite(settings: Settings, color: string): Settings {
  return { ...settings, favourites: settings.favourites.filter((favourite) => favourite !== color) };
}

function readLook(value: unknown): Look {
  if (value === "custom") return value;
  return (Object.keys(LOOKS) as LookName[]).find((look) => look === value) ?? "frame";
}

function readColor(value: unknown): string | null {
  return typeof value === "string" ? parseHex(value) : null;
}
