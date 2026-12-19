import { paintPlan } from "./core/paintPlan";
import { readReported } from "./core/reported";
import type { Settings } from "./core/settings";
import type { Theme } from "./core/shades";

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
    if (!state) return;
    const plan = paintPlan(this.settings(), () => readTheme(doc), doc.body.hasClass("is-focused"));
    if (!plan) return;
    // Everything goes on <html>, not <body>: Obsidian copies the main window's body classes and style into popout and
    // Settings windows whenever they change, which would colour the Settings window and give popouts the wrong shade.
    doc.documentElement.setCssProps(plan.props);
    doc.documentElement.addClasses(plan.classes);
    state.applied = Object.keys(plan.props);
  }

  private clear(doc: Document) {
    const applied = this.windows.get(doc)?.applied ?? [];
    doc.documentElement.setCssProps(Object.fromEntries(applied.map((prop) => [prop, ""])));
    const html = doc.documentElement;
    html.removeClasses([...html.classList].filter((name) => name === "plumage" || name.startsWith("plumage-")));
  }
}

/**
 * The theme's own backgrounds. The painter reads them with Plumage's classes off, so its colours are never mistaken
 * for the theme's. The settings page reads them with the classes on, which gives the same answer because
 * `styles.css` sets these variables only on parts inside the window, never on the body read here; keep it that way.
 */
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

const PROBE = "--plumage-probe";

/** Registers the probe property in this window, once: each popout window has its own CSS registry. */
function registerProbe(doc: Document) {
  const css = doc.defaultView?.CSS;
  if (!css?.registerProperty) return;
  try {
    css.registerProperty({ name: PROBE, syntax: "<color>", inherits: false, initialValue: "transparent" });
  } catch {
    // Already registered in this window.
  }
}

/** A colour the theme sets, as hex. A see-through colour is laid over `over`, or not read without it. */
function readColor(doc: Document, property: string, over?: string): string | null {
  // Read from the theme, not through a class: Obsidian may load styles.css after the plugin starts.
  // A custom property registered as a colour computes to a colour the browser has resolved (variables followed,
  // names and hsl() turned into rgb()), without setting a style on an element, which the directory's scan forbids.
  // A colour mix or an ok* colour is reported in its own form: `readReported` knows which forms.
  const value = getComputedStyle(doc.body).getPropertyValue(property);
  if (value.trim() === "") return null;
  registerProbe(doc);
  const probe = doc.body.createDiv();
  probe.setCssProps({ [PROBE]: value });
  const reported = getComputedStyle(probe).getPropertyValue(PROBE);
  probe.remove();
  return readReported(reported, over);
}
