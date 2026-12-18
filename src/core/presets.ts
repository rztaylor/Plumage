export interface Preset {
  name: string;
  color: string;
}

/** In colour-wheel order, as listed in the specification. */
export const PRESETS: readonly Preset[] = [
  { name: "Cardinal", color: "#96202f" },
  { name: "Robin", color: "#d63a2e" },
  { name: "Rosefinch", color: "#f2897b" },
  { name: "Oriole", color: "#ec7416" },
  { name: "Kestrel", color: "#9c5221" },
  { name: "Canary", color: "#f2b705" },
  { name: "Warbler", color: "#8b8a22" },
  { name: "Lovebird", color: "#b5d43a" },
  { name: "Parakeet", color: "#5fa82e" },
  { name: "Quetzal", color: "#14804a" },
  { name: "Mallard", color: "#17594a" },
  { name: "Hummingbird", color: "#5dd0a5" },
  { name: "Peacock", color: "#0f9d8a" },
  { name: "Kingfisher", color: "#1296d4" },
  { name: "Bluebird", color: "#7fc1f0" },
  { name: "Jay", color: "#2560d6" },
  { name: "Martin", color: "#2c3f8c" },
  { name: "Starling", color: "#7448e0" },
  { name: "Roller", color: "#b29cf0" },
  { name: "Sunbird", color: "#a92fb8" },
  { name: "Turaco", color: "#6f2a6b" },
  { name: "Flamingo", color: "#e64c88" },
  { name: "Spoonbill", color: "#f3a8c7" },
  { name: "Heron", color: "#64748b" },
];

/** The preset's name, or null for any other colour. */
export function presetName(color: string): string | null {
  return PRESETS.find((preset) => preset.color === color)?.name ?? null;
}
