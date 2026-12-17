import { Modal, Setting } from "obsidian";
import { PRESETS } from "./core/presets";
import type PlumagePlugin from "./main";
import { addSwatch } from "./swatch";

/** Asks which colour a vault without one should have. Closing it changes nothing, so it asks again next time. */
export class AskModal extends Modal {
  constructor(private plugin: PlumagePlugin) {
    super(plugin.app);
  }

  onOpen() {
    this.setTitle("Choose a colour for this vault");
    const grid = this.contentEl.createDiv("plumage-swatches");
    for (const { name, color } of PRESETS) addSwatch(grid, name, color, () => this.choose(() => this.plugin.setColor(color)));
    new Setting(this.contentEl)
      .setDesc("Your own colours and other looks are in Plumage's settings.")
      .addButton((button) => button.setButtonText("Not now").onClick(() => this.close()))
      .addButton((button) => button.setButtonText("Random").onClick(() => this.choose(() => this.plugin.setRandomColor())));
  }

  onClose() {
    this.contentEl.empty();
  }

  private choose(apply: () => void) {
    apply();
    this.close();
  }
}
