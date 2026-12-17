import { Plugin } from "obsidian";
import { inkFor, mix, parseHex, toHex } from "./core/colour";
import { randomColor } from "./core/random";
import { readSettings, type Settings } from "./core/settings";

const CLASS = "plumage-frame";
const PROPS = ["--plumage-color", "--plumage-ink", "--plumage-color-dim", "--plumage-ink-dim"];

export default class PlumagePlugin extends Plugin {
  settings: Settings = readSettings(null);
  private docs = new Set<Document>();

  async onload() {
    this.settings = readSettings(await this.loadData());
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
    this.settings = readSettings(await this.loadData());
    this.paintAll();
  }

  /** Gives the vault a colour from a typed or picked hex value. Returns false, changing nothing, if it is not one. */
  async setColor(value: string): Promise<boolean> {
    const color = parseHex(value);
    if (!color) return false;
    this.settings.color = color;
    this.paintAll();
    await this.saveData(this.settings);
    return true;
  }

  async setRandomColor() {
    const { color: current, favourites, randomFrom: source } = this.settings;
    await this.setColor(randomColor({ source, favourites, current }));
  }

  private paintAll() {
    this.docs.forEach((doc) => this.paint(doc));
  }

  private paint(doc: Document) {
    const { color } = this.settings;
    if (!color) return this.clear(doc);
    const dim = mix(color, this.themeSurface(doc), 0.6);
    doc.body.setCssProps({
      "--plumage-color": color,
      "--plumage-ink": inkFor(color),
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
