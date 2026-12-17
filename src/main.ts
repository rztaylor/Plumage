import { Plugin } from "obsidian";
import { parseHex } from "./core/colour";
import type { ElementName, Elements, Look } from "./core/looks";
import { randomColor } from "./core/random";
import { readSettings, withElement, type Settings } from "./core/settings";
import { Painter } from "./painter";

export default class PlumagePlugin extends Plugin {
  settings: Settings = readSettings(null);
  private painter = new Painter(() => this.settings);

  async onload() {
    this.settings = readSettings(await this.loadData());
    const { workspace } = this.app;
    workspace.onLayoutReady(() => {
      this.painter.add(workspace.containerEl.doc);
      workspace.iterateAllLeaves((leaf) => this.painter.add(leaf.view.containerEl.doc));
    });
    this.registerEvent(workspace.on("window-open", (_w, win) => this.painter.add(win.document)));
    this.registerEvent(workspace.on("window-close", (_w, win) => this.painter.remove(win.document)));
    this.registerEvent(workspace.on("css-change", () => this.painter.paintAll()));
    this.register(() => this.painter.removeAll());
  }

  async onExternalSettingsChange() {
    this.settings = readSettings(await this.loadData());
    this.painter.paintAll();
  }

  /** Applies and saves changed settings. */
  async update(changes: Partial<Settings>) {
    this.settings = { ...this.settings, ...changes };
    this.painter.paintAll();
    await this.saveData(this.settings);
  }

  /** Gives the vault a colour from a typed or picked hex value. Returns false, changing nothing, if it is not one. */
  async setColor(value: string): Promise<boolean> {
    const color = parseHex(value);
    if (color) await this.update({ color });
    return color !== null;
  }

  async setRandomColor() {
    const { color: current, favourites, randomFrom: source } = this.settings;
    await this.update({ color: randomColor({ source, favourites, current }) });
  }

  async setLook(look: Look) {
    await this.update({ look });
  }

  /** Changes one part of the window, which turns the look into "custom". */
  async setElement<K extends ElementName>(name: K, choice: Elements[K]) {
    await this.update(withElement(this.settings, name, choice));
  }
}
