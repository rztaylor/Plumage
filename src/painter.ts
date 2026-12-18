import { mix, toHex } from "./core/colour";
import { elementsOf, type Settings } from "./core/settings";
import { shadesFor, type Theme } from "./core/shades";

const PARTS = ["bg", "ink", "muted", "hover"] as const;

/** Colours every open window to match the settings, and undoes it. */
export class Painter {
  private windows = new Map<Document, { observer: MutationObserver; applied: string[] }>();

  constructor(private settings: () => Settings) {}

  add(doc: Document) {
    if (this.windows.has(doc)) return;
    // Obsidian marks the focused window with a class on its body.
    let focused = doc.body.hasClass("is-focused");
    const observer = new MutationObserver(() => {
      if (doc.body.hasClass("is-focused") === focused) return;
      focused = !focused;
      this.paint(doc);
    });
    observer.observe(doc.body, { attributeFilter: ["class"] });
    this.windows.set(doc, { observer, applied: [] });
    this.paint(doc);
  }

  remove(doc: Document) {
    this.windows.get(doc)?.observer.disconnect();
    this.clear(doc);
    this.windows.delete(doc);
  }

  removeAll() {
    for (const doc of [...this.windows.keys()]) this.remove(doc);
  }

  paintAll() {
    for (const doc of this.windows.keys()) this.paint(doc);
  }

  private paint(doc: Document) {
    this.clear(doc);
    const state = this.windows.get(doc);
    const settings = this.settings();
    if (!state || !settings.on || !settings.color) return;

    const elements = elementsOf(settings);
    const dim = settings.dimUnfocused && !doc.body.hasClass("is-focused");
    const shades = shadesFor(settings.color, elements, settings.variation, readTheme(doc), dim);

    const classes = ["plumage"];
    const props: Record<string, string> = {
      "--plumage-plain": shades.plain,
      "--plumage-accent": shades.accent,
      "--plumage-accent-ink": shades.accentInk,
    };
    for (const [name, surface] of Object.entries(shades.surfaces)) {
      classes.push(`plumage-${name}`);
      for (const part of PARTS) props[`--plumage-${name}-${part}`] = surface[part];
    }
    if (elements.edge !== "off") classes.push("plumage-edge");
    if (elements.edge === "glow") classes.push("plumage-edge-glow");
    if (elements.vaultName === "badge") classes.push("plumage-vault-badge");
    if (elements.dividers) classes.push("plumage-dividers");
    if (elements.links) classes.push("plumage-links");

    doc.body.setCssProps(props);
    doc.body.addClasses(classes);
    state.applied = Object.keys(props);
  }

  private clear(doc: Document) {
    const applied = this.windows.get(doc)?.applied ?? [];
    doc.body.setCssProps(Object.fromEntries(applied.map((prop) => [prop, ""])));
    doc.body.removeClasses([...doc.body.classList].filter((name) => name === "plumage" || name.startsWith("plumage-")));
  }
}

/** The theme's own backgrounds. Read with Plumage's classes off, so its colours are never mistaken for the theme's. */
export function readTheme(doc: Document): Theme {
  const dark = doc.body.hasClass("theme-dark");
  const note = readColor(doc, "--background-primary") ?? (dark ? "#1c1c1c" : "#ffffff");
  const line = readColor(doc, "--cursor-line-background", note);
  return {
    surface: readColor(doc, "--background-secondary") ?? (dark ? "#282828" : "#f6f6f6"),
    note,
    ...(line && line !== note ? { line } : {}),
  };
}

/** A colour the theme sets, as hex. A see-through colour is laid over `over`, or not read without it. */
function readColor(doc: Document, property: string, over?: string): string | null {
  // Read from the theme, not through a class: Obsidian may load styles.css after the plugin starts.
  const value = getComputedStyle(doc.body).getPropertyValue(property);
  const probe = doc.body.createDiv();
  probe.setCssProps({ "background-color": value });
  const rgb = /^rgba?\((\d+), (\d+), (\d+)(?:, ([\d.]+))?\)$/.exec(getComputedStyle(probe).backgroundColor);
  probe.remove();
  if (!rgb || value.trim() === "") return null;
  const hex = toHex(rgb.slice(1, 4).map(Number));
  if (rgb[4] === undefined) return hex;
  return over && Number(rgb[4]) > 0 ? mix(hex, over, Number(rgb[4])) : null;
}
