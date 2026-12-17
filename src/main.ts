import { debounce, Plugin } from "obsidian";
import { parseHex } from "./core/colour";
import type { ElementName, Elements } from "./core/looks";
import { randomColor } from "./core/random";
import { readSettings, withElement, type Settings } from "./core/settings";
import { Painter } from "./painter";
import { PlumageSettingTab } from "./settingsTab";

export default class PlumagePlugin extends Plugin {
  settings: Settings = readSettings(null);
  private painter = new Painter(() => this.settings);
  private settingTab = new PlumageSettingTab(this.app, this);
  /** Dragging in the colour picker changes the colour many times a second, so saving waits for a pause. */
  private save = debounce(() => void this.saveData(this.settings), 300, true);

  async onload() {
    this.settings = readSettings(await this.loadData());
    this.addSettingTab(this.settingTab);
    const { workspace } = this.app;
    workspace.onLayoutReady(() => {
      this.painter.add(workspace.containerEl.doc);
      workspace.iterateAllLeaves((leaf) => this.painter.add(leaf.view.containerEl.doc));
    });
    this.registerEvent(workspace.on("window-open", (_w, win) => this.painter.add(win.document)));
    this.registerEvent(workspace.on("window-close", (_w, win) => this.painter.remove(win.document)));
    this.registerEvent(workspace.on("css-change", () => this.refresh()));
    this.registerEvent(workspace.on("resize", () => this.settingTab.layoutChanged()));
    this.register(() => this.painter.removeAll());
    this.register(() => void this.save.run());
  }

  async onExternalSettingsChange() {
    this.settings = readSettings(await this.loadData());
    this.refresh();
  }

  /** Applies changed settings at once and saves them. */
  update(changes: Partial<Settings>) {
    this.settings = { ...this.settings, ...changes };
    this.refresh();
    this.save();
  }

  /** Gives the vault a colour from a typed or picked hex value. Returns false, changing nothing, if it is not one. */
  setColor(value: string): boolean {
    const color = parseHex(value);
    if (color) this.update({ color });
    return color !== null;
  }

  setRandomColor() {
    const { color: current, favourites, randomFrom: source } = this.settings;
    this.update({ color: randomColor({ source, favourites, current }) });
  }

  /** Changes one part of the window, which turns the look into "custom". */
  setElement<K extends ElementName>(name: K, choice: Elements[K]) {
    this.update(withElement(this.settings, name, choice));
  }

  private refresh() {
    this.painter.paintAll();
    this.settingTab.sync();
  }
}
