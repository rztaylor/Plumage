import { Notice } from "obsidian";
import { shift } from "./core/oklch";
import { presetName } from "./core/presets";
import { canSave, withFavourite } from "./core/settings";
import type PlumagePlugin from "./main";
import { ColourPicker, LookPicker } from "./pickers";

/** Adds Plumage's commands. Those that would do nothing are left out of the palette until they can. */
export function addCommands(plugin: PlumagePlugin) {
  const withColour = (id: string, name: string, run: (color: string) => void, available = () => true) =>
    plugin.addCommand({
      id,
      name,
      checkCallback: (checking) => {
        const { color } = plugin.settings;
        if (!color || !available()) return false;
        if (!checking) run(color);
        return true;
      },
    });

  const step = (color: string, direction: "lighter" | "darker") => {
    const next = shift(color, direction);
    if (next === color) new Notice(`This colour cannot go any ${direction}.`);
    else plugin.setColor(next);
  };

  plugin.addCommand({ id: "choose-colour", name: "Choose colour", callback: () => new ColourPicker(plugin).open() });
  plugin.addCommand({ id: "open-selector", name: "Open colour selector", callback: () => plugin.openSelector() });
  plugin.addCommand({ id: "random-colour", name: "Use a random colour", callback: () => void plugin.setRandomColor() });
  withColour("lighten", "Make colour lighter", (color) => step(color, "lighter"));
  withColour("darken", "Make colour darker", (color) => step(color, "darker"));
  withColour("copy-colour", "Copy colour", (color) => void copy(color));
  withColour("save-favourite", "Save colour", (color) => {
    const preset = presetName(color);
    if (canSave(plugin.settings)) plugin.update({ favourites: withFavourite(plugin.settings, color).favourites });
    else return void new Notice(preset ? `${preset} is a preset, so it does not need saving.` : `${color} is already in your saved colours.`);
    new Notice(`Added ${color} to your saved colours.`);
  });
  withColour("change-look", "Change look", () => new LookPicker(plugin).open(), () => plugin.settings.on);
  withColour("toggle", "Turn colours on or off", () => plugin.update({ on: !plugin.settings.on }));
}

async function copy(color: string) {
  try {
    // The window in use, because a window in the background may not write to the clipboard.
    await activeWindow.navigator.clipboard.writeText(color);
    new Notice(`Copied ${color}.`);
  } catch {
    new Notice(`Could not copy the colour. It is ${color}.`);
  }
}
