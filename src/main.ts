import { Plugin } from "obsidian";
import { inkFor, mix, parseHex, toHex } from "./core/colour";

// Trial of the Frame look (PLU-2). The colour comes from data.json so it can be changed without a settings page.
const FALLBACK = "#7448e0";
const CLASS = "plumage-frame";
const PROPS = ["--plumage-color", "--plumage-ink", "--plumage-color-dim", "--plumage-ink-dim"];

export default class PlumagePlugin extends Plugin {
  private color = FALLBACK;
  private docs = new Set<Document>();

  async onload() {
    await this.load_();
    this.app.workspace.onLayoutReady(() => {
      this.docs.add(this.app.workspace.containerEl.doc);
      this.app.workspace.iterateAllLeaves((leaf) => void this.docs.add(leaf.view.containerEl.doc));
      this.paintAll();
    });
    this.registerEvent(this.app.workspace.on("window-open", (_w, win) => {
      this.docs.add(win.document);
      this.paint(win.document);
    }));
    this.registerEvent(this.app.workspace.on("window-close", (_w, win) => void this.docs.delete(win.document)));
    this.registerEvent(this.app.workspace.on("css-change", () => this.paintAll()));
    this.register(() => this.docs.forEach((doc) => this.clear(doc)));
  }

  async onExternalSettingsChange() {
    await this.load_();
    this.paintAll();
  }

  private async load_() {
    const data: unknown = await this.loadData();
    const color = data && typeof data === "object" && "color" in data ? data.color : null;
    this.color = (typeof color === "string" && parseHex(color)) || FALLBACK;
  }

  private paintAll() {
    this.docs.forEach((doc) => this.paint(doc));
  }

  private paint(doc: Document) {
    const dim = mix(this.color, this.themeSurface(doc), 0.6);
    doc.body.setCssProps({
      "--plumage-color": this.color,
      "--plumage-ink": inkFor(this.color),
      "--plumage-color-dim": dim,
      "--plumage-ink-dim": inkFor(dim),
    });
    doc.body.addClass(CLASS);
  }

  private clear(doc: Document) {
    doc.body.removeClass(CLASS);
    doc.body.setCssProps(Object.fromEntries(PROPS.map((p) => [p, ""])));
  }

  /** The theme's own sidebar colour, which the unfocused window fades towards. */
  private themeSurface(doc: Document): string {
    // Read from the theme, not through a class: Obsidian may load styles.css after the plugin starts.
    const surface = getComputedStyle(doc.body).getPropertyValue("--background-secondary");
    const probe = doc.body.createDiv();
    probe.setCssProps({ "background-color": surface });
    const rgb = /^rgb\((\d+), (\d+), (\d+)\)$/.exec(getComputedStyle(probe).backgroundColor);
    probe.remove();
    if (rgb) return toHex(rgb.slice(1, 4).map(Number));
    return doc.body.hasClass("theme-dark") ? "#282828" : "#f6f6f6";
  }
}
