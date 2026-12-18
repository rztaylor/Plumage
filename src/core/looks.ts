const LEVELS = ["off", "tint", "solid"] as const;
const SWITCH = [false, true] as const;

/** Every part of the window that can be coloured, with its choices. */
export const CHOICES = {
  edge: ["off", "line", "glow"],
  titleBar: LEVELS,
  ribbon: LEVELS,
  leftSidebar: LEVELS,
  rightSidebar: LEVELS,
  statusBar: LEVELS,
  vaultName: ["off", "badge", "solid"],
  activeTab: SWITCH,
  dividers: SWITCH,
  links: SWITCH,
} as const;

export type ElementName = keyof typeof CHOICES;
export type Elements = { [K in ElementName]: (typeof CHOICES)[K][number] };

/** No part coloured. */
export const NOTHING: Elements = {
  edge: "off",
  titleBar: "off",
  ribbon: "off",
  leftSidebar: "off",
  rightSidebar: "off",
  statusBar: "off",
  vaultName: "off",
  activeTab: false,
  dividers: false,
  links: false,
};

export const LOOKS = {
  halo: { ...NOTHING, edge: "glow", vaultName: "badge" },
  ribbon: { ...NOTHING, ribbon: "solid", vaultName: "badge" },
  frame: { ...NOTHING, titleBar: "solid", ribbon: "solid", statusBar: "solid", vaultName: "badge" },
  full: {
    ...NOTHING,
    edge: "line",
    titleBar: "solid",
    ribbon: "solid",
    leftSidebar: "tint",
    rightSidebar: "tint",
    statusBar: "solid",
    links: true,
  },
} as const satisfies Record<string, Elements>;

export type LookName = keyof typeof LOOKS;
/** "custom" is the user's own mix, kept beside the look's name. */
export type Look = LookName | "custom";

/** From least colour to most, which is the order they are offered in. */
export const LOOK_NAMES: Record<Look, string> = {
  halo: "Halo",
  ribbon: "Ribbon",
  frame: "Frame",
  full: "Full plumage",
  custom: "Custom",
};

/** Element choices from saved data. A damaged one falls back to Frame's. */
export function readElements(data: unknown): Elements {
  const saved: Record<string, unknown> = data && typeof data === "object" ? { ...data } : {};
  const pick = <K extends ElementName>(name: K): Elements[K] => {
    const choices: readonly unknown[] = CHOICES[name];
    return choices.includes(saved[name]) ? (saved[name] as Elements[K]) : LOOKS.frame[name];
  };
  return {
    edge: pick("edge"),
    titleBar: pick("titleBar"),
    ribbon: pick("ribbon"),
    leftSidebar: pick("leftSidebar"),
    rightSidebar: pick("rightSidebar"),
    statusBar: pick("statusBar"),
    vaultName: pick("vaultName"),
    activeTab: pick("activeTab"),
    dividers: pick("dividers"),
    links: pick("links"),
  };
}

/** Which parts of Obsidian's window are on screen. The rest cannot be hidden. */
export interface OnScreen {
  ribbon: boolean;
  leftSidebar: boolean;
  rightSidebar: boolean;
}

/** Whether a look shows: "nothing" if no coloured part is on screen, "no-ribbon" if it colours a hidden ribbon. */
export function showing(elements: Elements, onScreen: OnScreen): "ok" | "no-ribbon" | "nothing" {
  const shown =
    elements.edge !== "off" ||
    elements.titleBar !== "off" ||
    elements.statusBar !== "off" ||
    elements.activeTab ||
    elements.dividers ||
    elements.links ||
    (elements.ribbon !== "off" && onScreen.ribbon) ||
    (elements.leftSidebar !== "off" && onScreen.leftSidebar) ||
    (elements.rightSidebar !== "off" && onScreen.rightSidebar) ||
    // The vault's name sits at the foot of the left sidebar.
    (elements.vaultName !== "off" && onScreen.leftSidebar);
  if (!shown) return "nothing";
  return elements.ribbon !== "off" && !onScreen.ribbon ? "no-ribbon" : "ok";
}
