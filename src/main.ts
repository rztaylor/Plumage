import { debounce, Notice, Plugin } from "obsidian";
import { AskModal } from "./askModal";
import { addCommands } from "./commands";
import { parseHex } from "./core/colour";
import type { ElementName, Elements } from "./core/looks";
import { presetName, PRESETS } from "./core/presets";
import type { TitleOrder } from "./core/title";
import { randomColor } from "./core/random";
import { canSave, onOpen, readSettings, withElement, withFavourite, withoutFavourite, type NewVault, type Settings } from "./core/settings";
import { Painter } from "./painter";
import { ColourSelector } from "./selector";
import { PlumageSettingTab } from "./settingsTab";
import { Sharing } from "./sharing";
import { Titles } from "./titles";

export default class PlumagePlugin extends Plugin {
  settings: Settings = readSettings(null);
  /** A colour being tried out. It is shown at full strength, even in a window that is not in use, and never saved. */
  private trying: string | null = null;
  private selector: ColourSelector | null = null;
  private painter = new Painter(() =>
    this.trying ? { ...this.settings, on: true, color: this.trying, dimUnfocused: false } : this.settings,
  );
  private titles = new Titles(() => this.app.vault.getName(), () => this.settings.windowTitle);
  private settingTab = new PlumageSettingTab(this.app, this);
  private sharing = new Sharing(this.app);
  /** A command held down changes the colour many times a second, so saving waits for a pause. */
  private save = debounce(() => void this.saveData(this.settings), 300, true);

  async onload() {
    const data: unknown = await this.loadData();
    this.settings = this.withShared(readSettings(data));
    this.addSettingTab(this.settingTab);
    addCommands(this);
    const { workspace } = this.app;
    workspace.onLayoutReady(() => {
      this.addWindow(workspace.containerEl.doc);
      workspace.iterateAllLeaves((leaf) => this.addWindow(leaf.view.containerEl.doc));
      this.sharing.forgetStale();
      this.sharing.announce(this.settings);
      this.colourNewVault(onOpen(data));
    });
    this.registerDomEvent(window, "storage", (event) => this.otherVaultChanged(event));
    this.registerEvent(workspace.on("window-open", (_w, win) => this.addWindow(win.document)));
    this.registerEvent(
      workspace.on("window-close", (_w, win) => {
        this.painter.remove(win.document);
        this.titles.remove(win.document);
      }),
    );
    this.registerEvent(workspace.on("css-change", () => this.refresh()));
    this.registerEvent(workspace.on("resize", () => this.settingTab.layoutChanged()));
    this.register(() => this.painter.removeAll());
    this.register(() => this.titles.removeAll());
    this.register(() => void this.save.run());
    this.register(() => this.selector?.close());
  }

  async onExternalSettingsChange() {
    const settings = readSettings(await this.loadData());
    // The file may come from another computer, whose saved colours and title order are its own. Not saved back, or two computers
    // that sync this file would each keep correcting the other.
    this.settings = this.withShared(settings);
    this.sharing.announce(this.settings);
    this.refresh();
  }

  /** The settings with what every vault on this computer shares: the saved colours and the order of names in titles. */
  private withShared(settings: Settings): Settings {
    return { ...settings, favourites: this.sharing.joinSaved(settings.favourites), windowTitle: this.sharing.titleOrder(settings.windowTitle) };
  }

  /** Another vault on this computer changed the saved colours or the title order, or this vault's note was removed. */
  private otherVaultChanged(event: StorageEvent) {
    const what = this.sharing.changed(event);
    if (what === "nothing") return;
    // Our note was removed, by hand or with the whole store, and this vault still has its colour.
    if (what === "own") this.sharing.announce(this.settings);
    const shared = this.withShared(this.settings);
    if (shared.favourites.join() !== this.settings.favourites.join() || shared.windowTitle !== this.settings.windowTitle) {
      // Kept in this vault's file too, so they survive if the shared store is lost.
      this.settings = shared;
      this.save();
    }
    this.refresh();
  }

  /** Applies changed settings at once and saves them. */
  update(changes: Partial<Settings>) {
    this.settings = { ...this.settings, ...changes };
    this.sharing.announce(this.settings);
    this.refresh();
    this.save();
  }

  private colourNewVault(choice: NewVault) {
    // The settings may have changed while Obsidian was still opening.
    if (choice === "nothing" || this.settings.color) return;
    if (choice === "ask") {
      const modal = new AskModal(this);
      modal.open();
      this.register(() => modal.close());
      return;
    }
    const color = this.setRandomColor();
    new Notice(`Plumage gave this vault a colour: ${presetName(color) ?? color}. You can change it in Plumage's settings.`, 10000);
  }

  /** Gives the vault a colour from a typed or picked hex value. Returns false, changing nothing, if it is not one. */
  setColor(value: string): boolean {
    const color = parseHex(value);
    if (color) this.update({ color, on: true });
    return color !== null;
  }

  /** Chooses the order of names in window titles, for every vault on this computer. */
  setTitleOrder(windowTitle: TitleOrder) {
    this.sharing.setTitleOrder(windowTitle);
    this.update({ windowTitle });
  }

  /** Gives the vault a random colour and returns it. */
  setRandomColor(): string {
    const { color: current, favourites, randomFrom: source } = this.settings;
    const color = randomColor({ source, favourites, current, taken: this.sharing.taken() });
    this.update({ color, on: true });
    return color;
  }

  /** Adds the vault's colour to the saved colours, for every vault. Returns false, changing nothing, if it has none or it cannot be saved. */
  saveFavourite(): boolean {
    const { color } = this.settings;
    if (!color || !canSave(this.settings)) return false;
    this.editFavourites((favourites) => withFavourite({ ...this.settings, favourites: [...favourites] }, color).favourites);
    return true;
  }

  removeFavourite(color: string) {
    this.editFavourites((favourites) => withoutFavourite({ ...this.settings, favourites: [...favourites] }, color).favourites);
  }

  private editFavourites(edit: (favourites: readonly string[]) => string[]) {
    this.update({ favourites: this.sharing.editSaved(this.settings.favourites, edit) });
  }

  openSelector() {
    this.selector?.close();
    this.selector = new ColourSelector(this, this.settings.color ?? PRESETS[0].color);
    this.selector.open();
  }

  /** Shows a colour without keeping it, or with null goes back to the vault's own. */
  preview(color: string | null) {
    this.trying = color;
    this.painter.paintAll();
  }

  /** Changes one part of the window, which turns the look into "custom". */
  setElement<K extends ElementName>(name: K, choice: Elements[K]) {
    this.update(withElement(this.settings, name, choice));
  }

  private addWindow(doc: Document) {
    this.painter.add(doc);
    this.titles.add(doc);
  }

  private refresh() {
    this.painter.paintAll();
    this.titles.applyAll();
    this.settingTab.sync();
  }
}
