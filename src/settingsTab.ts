import { type App, PluginSettingTab, type Setting, type SettingDefinitionItem, type SettingDefinitionRender } from "obsidian";
import { inkFor } from "./core/colour";
import { CHOICES, LOOK_NAMES, LOOKS, NOTHING, showing, type ElementName, type Elements, type Look } from "./core/looks";
import type { Variation } from "./core/oklch";
import { presetName, PRESETS } from "./core/presets";
import type { RandomSource } from "./core/random";
import { canSave, elementsOf, type NewVault, withFavourite, withoutFavourite } from "./core/settings";
import { shadesFor } from "./core/shades";
import type PlumagePlugin from "./main";
import { readTheme } from "./painter";
import { addSwatch } from "./swatch";

/** Shows what the looks do before the vault has a colour. */
const EXAMPLE = "#0f9d8a";
/** Marks where a part is while it is switched off. */
const OFF_GREY = "#8c8c8c";

const PARTS: Record<ElementName, { name: string; desc?: string; aliases?: string[] }> = {
  edge: { name: "Window edge", aliases: ["border", "glow", "outline"] },
  titleBar: { name: "Title bar", aliases: ["tabs", "tab bar"] },
  ribbon: { name: "Ribbon", aliases: ["icon strip"] },
  leftSidebar: { name: "Left sidebar", aliases: ["file explorer"] },
  rightSidebar: { name: "Right sidebar" },
  statusBar: { name: "Status bar" },
  vaultName: { name: "Vault name", desc: "At the foot of the left sidebar.", aliases: ["badge"] },
  activeTab: { name: "Active tab" },
  dividers: { name: "Dividers", desc: "The lines between panes.", aliases: ["borders"] },
  links: { name: "Links", desc: "Links and checkboxes, made lighter or darker where needed, so they stay readable in the note.", aliases: ["checkboxes"] },
};

const CHOICE_NAMES = { off: "Off", tint: "Tint", solid: "Solid", line: "Line", glow: "Glow", badge: "Badge", false: "Off", true: "On" } as const;
const VARIATION_NAMES: Record<Variation, string> = { none: "None", value: "Darker", saturation: "Softer", hue: "Neighbouring hue" };
const RANDOM_NAMES: Record<RandomSource, string> = { any: "Any colour", presets: "Presets & Saved" };
const NEW_VAULT_NAMES: Record<NewVault, string> = { ask: "Ask me", random: "Use a random colour", nothing: "Do nothing" };

/** Draws a row and returns a function that brings it up to date, so a change never redraws the page under the user. */
type Draw = (setting: Setting) => () => void;

export class PlumageSettingTab extends PluginSettingTab {
  private rows = new Set<() => void>();
  private updateWarning = () => {};

  constructor(app: App, private plugin: PlumagePlugin) {
    super(app, plugin);
    this.icon = "feather";
  }

  /** Brings the open page up to date with the settings. */
  sync() {
    if (this.rows.size === 0) return;
    this.refreshDomState();
    // After, not before: a row that has just come into view is drawn off the page, where a dropdown measures as empty.
    this.rows.forEach((update) => update());
  }

  /** Settings can have a window of its own, so sidebars may open or close while the page is up. */
  layoutChanged() {
    if (this.rows.size === 0) return;
    this.refreshDomState();
    this.rows.forEach((update) => update());
  }

  getSettingDefinitions(): SettingDefinitionItem[] {
    return [
      {
        type: "group",
        heading: "Colour",
        items: [
          this.row({ name: "Colour this vault", desc: "Turning this off keeps your colour for later.", aliases: ["on", "off", "enable", "disable"] }, (setting) =>
            this.drawToggle(setting, () => this.plugin.settings.on, (on) => this.plugin.update({ on })),
          ),
          this.row(
            {
              name: "Random colours come from",
              desc: "What Random picks from: any colour, or only the presets and the colours you saved.",
              aliases: ["shuffle"],
            },
            (setting) => this.drawChoice(setting, RANDOM_NAMES, () => this.plugin.settings.randomFrom, (randomFrom) => this.plugin.update({ randomFrom })),
          ),
          this.row({ name: "Vault colour", aliases: ["hex", "rgb", "hsv", "color", "picker", "selector", "eyedropper", "random", "star", "save"] }, (setting) => this.drawColour(setting)),
          this.row({ name: "Presets", aliases: PRESETS.map((preset) => preset.name) }, (setting) => this.drawPresets(setting)),
          this.row({ name: "Saved colours", aliases: ["favourites", "favorites"] }, (setting) => this.drawFavourites(setting)),
        ],
      },
      {
        type: "group",
        heading: "Look",
        items: [
          this.row({ name: "Look", desc: "How much of the window is coloured.", aliases: [...Object.values(LOOK_NAMES), "theme", "style"] }, (setting) =>
            this.drawLooks(setting),
          ),
          this.row({ name: "Not everything is showing", searchable: false, visible: () => this.plugin.settings.on && this.showing() !== "ok" }, (setting) => {
            setting.settingEl.addClass("plumage-warning");
            this.updateWarning = () => {
              setting.setDesc(
                this.showing() === "nothing"
                  ? "Nothing this look colours is on screen. Open a sidebar, show the ribbon in Obsidian's appearance settings, or choose another look."
                  : "This look colours the ribbon, which is hidden in Obsidian's appearance settings.",
              );
            };
            return this.updateWarning;
          }),
        ],
      },
      {
        type: "group",
        heading: "Parts of the window",
        // Only for the user's own mix: the other looks are fixed.
        visible: () => this.plugin.settings.look === "custom",
        items: [
          this.row(
            {
              name: "Parts",
              desc: "Click a part to step through its choices. The dots show how many it has.",
              aliases: Object.values(PARTS).flatMap((part) => [part.name, ...(part.aliases ?? [])]),
            },
            (setting) => this.drawParts(setting),
          ),
        ],
      },
      {
        type: "group",
        heading: "Adjustments",
        items: [
          this.row({ name: "Fade when the window is not in use", aliases: ["dim", "unfocused"] }, (setting) =>
            this.drawToggle(setting, () => this.plugin.settings.dimUnfocused, (dimUnfocused) => this.plugin.update({ dimUnfocused })),
          ),
          // Last, because hiding the first row leaves its divider behind.
          this.row(
            {
              name: "Shade of the ribbon, sidebars and status bar",
              desc: "Sets them apart from the title bar while a sidebar is coloured.",
              aliases: ["variation", "hue", "saturation", "value"],
              visible: () => this.elements().leftSidebar !== "off" || this.elements().rightSidebar !== "off",
            },
            (setting) =>
              this.drawChoice(setting, VARIATION_NAMES, () => this.plugin.settings.variation, (variation) => this.plugin.update({ variation })),
          ),
        ],
      },
      {
        type: "group",
        heading: "New vaults",
        items: [
          this.row(
            {
              name: "When this vault has no colour",
              desc: "Happens when the vault opens. Useful if you copy these settings, without the colour, into new vaults.",
              aliases: ["automatic", "auto", "random", "ask"],
            },
            (setting) =>
              this.drawChoice(setting, NEW_VAULT_NAMES, () => this.plugin.settings.newVault, (newVault) => this.plugin.update({ newVault })),
          ),
        ],
      },
    ];
  }

  private row(base: Omit<SettingDefinitionRender, "render">, draw: Draw): SettingDefinitionRender {
    return {
      ...base,
      render: (setting) => {
        const update = draw(setting);
        update();
        this.rows.add(update);
        return () => void this.rows.delete(update);
      },
    };
  }

  private elements(): Elements {
    return elementsOf(this.plugin.settings);
  }

  private showing() {
    const { leftSplit, rightSplit, containerEl } = this.app.workspace;
    return showing(this.elements(), {
      ribbon: containerEl.doc.body.hasClass("show-ribbon"),
      leftSidebar: !leftSplit.collapsed,
      rightSidebar: !rightSplit.collapsed,
    });
  }

  private drawColour(setting: Setting): () => void {
    const { plugin } = this;
    setting.setDesc("This is the vault's colour. Choose a preset or saved colour below, click the colour to pick your own, or press Random. The star saves a colour you like.");
    setting.settingEl.addClass("plumage-colour-row");
    const pick = setting.controlEl.createEl("button", { cls: "plumage-pick", attr: { "aria-label": "Open the colour selector" } });
    pick.addEventListener("click", () => plugin.openSelector());
    setting.addButton((button) => button.setButtonText("Random").onClick(() => plugin.setRandomColor()));
    let star: (saved: boolean, preset: boolean) => void = () => {};
    setting.addExtraButton((button) => {
      button.setIcon("star").onClick(() => {
        const { color } = plugin.settings;
        if (color && canSave(plugin.settings)) plugin.update({ favourites: withFavourite(plugin.settings, color).favourites });
      });
      star = (saved, preset) => {
        button.setDisabled(!canSave(plugin.settings));
        button.setTooltip(saved ? "Already in your saved colours" : preset ? "Presets do not need saving" : "Save this colour");
        button.extraSettingsEl.toggleClass("plumage-starred", saved);
      };
    });
    return () => {
      const { color, favourites } = plugin.settings;
      const name = color ? (presetName(color) ?? color) : "";
      pick.setText(name);
      pick.setAttribute("aria-label", name ? `${name}. Open the colour selector` : "Open the colour selector");
      pick.setCssProps({ "--plumage-swatch": color ?? "transparent", "--plumage-swatch-ink": color ? inkFor(color) : "inherit" });
      star(color !== null && favourites.includes(color), color !== null && presetName(color) !== null);
    };
  }

  private drawPresets(setting: Setting): () => void {
    const grid = wideRow(setting, "plumage-swatches");
    const buttons = PRESETS.map(({ name, color }) => ({ color, button: this.swatch(grid, name, color) }));
    return () => buttons.forEach(({ color, button }) => press(button, color === this.plugin.settings.color));
  }

  private drawFavourites(setting: Setting): () => void {
    const grid = wideRow(setting, "plumage-swatches");
    let drawn = "";
    return () => {
      const { color, favourites } = this.plugin.settings;
      setting.setDesc(favourites.length > 0 ? "" : "None yet. Use the star beside the vault colour to save colours that you like.");
      if (favourites.join() !== drawn) {
        drawn = favourites.join();
        grid.empty();
        for (const favourite of favourites) {
          const name = presetName(favourite) ?? favourite;
          const item = grid.createDiv("plumage-favourite");
          this.swatch(item, name, favourite);
          const remove = item.createEl("button", { cls: "plumage-remove", text: "×", attr: { "aria-label": `Remove ${name}` } });
          remove.setCssProps({ "--plumage-swatch-ink": inkFor(favourite) });
          remove.addEventListener("click", () => {
            this.plugin.update({ favourites: withoutFavourite(this.plugin.settings, favourite).favourites });
            // The button is gone, so keep keyboard users in the list.
            (grid.querySelector("button") ?? setting.settingEl).focus();
          });
        }
      }
      grid.querySelectorAll<HTMLElement>(".plumage-swatch").forEach((button, i) => press(button, favourites[i] === color));
    };
  }

  private swatch(parent: HTMLElement, name: string, color: string): HTMLButtonElement {
    return addSwatch(parent, name, color, () => this.plugin.setColor(color));
  }

  private drawLooks(setting: Setting): () => void {
    const grid = wideRow(setting, "plumage-looks");
    const cards = (Object.keys(LOOK_NAMES) as Look[]).map((look) => {
      const card = grid.createEl("button", { cls: "plumage-look" });
      const picture = card.createDiv({ cls: "plumage-mini", attr: { "aria-hidden": "true" } });
      card.createSpan({ text: LOOK_NAMES[look] });
      card.addEventListener("click", () => this.plugin.update({ look }));
      return { look, card, picture };
    });
    return () => {
      for (const { look, card, picture } of cards) {
        press(card, look === this.plugin.settings.look);
        this.drawMini(picture, look === "custom" ? this.plugin.settings.custom : LOOKS[look]);
      }
    };
  }

  /** A small drawing of the window, coloured by the same rules as the real one. */
  private drawMini(picture: HTMLElement, elements: Elements, color = this.plugin.settings.color ?? EXAMPLE) {
    const { settings } = this.plugin;
    const theme = readTheme(this.app.workspace.containerEl.doc);
    const shades = shadesFor(color, elements, settings.variation, theme, false);
    picture.empty();
    picture.setCssProps({ "--plumage-mini-surface": theme.surface, "--plumage-mini-note": theme.note });
    for (const part of ["title-bar", "ribbon", "left-sidebar", "note", "right-sidebar", "status-bar"] as const) {
      const el = picture.createDiv(`plumage-mini-${part}`);
      const surface = part === "note" ? undefined : shades.surfaces[part];
      if (surface) el.setCssProps({ "--plumage-mini-fill": surface.bg });
      if (part === "note" && elements.links) el.createDiv("plumage-mini-link").setCssProps({ "--plumage-mini-fill": shades.accent });
      if (part === "left-sidebar" && elements.vaultName !== "off") {
        el.createDiv(`plumage-mini-${elements.vaultName}`).setCssProps({ "--plumage-mini-fill": shades.plain });
      }
    }
    const tab = shades.surfaces["active-tab"];
    if (tab) picture.createDiv("plumage-mini-tab").setCssProps({ "--plumage-mini-fill": tab.bg });
    picture.toggleClass("plumage-mini-dividers", elements.dividers);
    picture.setCssProps({ "--plumage-mini-divider": shades.plain });
    if (elements.edge !== "off") picture.createDiv(`plumage-mini-edge plumage-mini-${elements.edge}`).setCssProps({ "--plumage-mini-fill": shades.plain });
  }

  /** A card for each part, drawn with that part alone. Pressing one steps to its next choice, and the dots show where it is. */
  private drawParts(setting: Setting): () => void {
    const grid = wideRow(setting, "plumage-looks plumage-parts");
    const cards = (Object.keys(PARTS) as ElementName[]).map((name) => {
      const choices: readonly Elements[ElementName][] = CHOICES[name];
      const card = grid.createEl("button", { cls: "plumage-look plumage-part" });
      const picture = card.createDiv({ cls: "plumage-mini", attr: { "aria-hidden": "true" } });
      card.createSpan({ text: PARTS[name].name });
      const choice = card.createSpan("plumage-part-choice");
      const dots = card.createDiv({ cls: "plumage-steps", attr: { "aria-hidden": "true" } });
      const all = choices.map(() => dots.createSpan("plumage-step"));
      card.addEventListener("click", () => {
        const next = choices[(choices.indexOf(this.elements()[name]) + 1) % choices.length];
        this.plugin.setElement(name, next);
      });
      return () => {
        const now = this.elements()[name];
        const at = choices.indexOf(now);
        const text = CHOICE_NAMES[String(now) as keyof typeof CHOICE_NAMES];
        choice.setText(text);
        all.forEach((dot, i) => dot.toggleClass("is-active", i === at));
        press(card, at > 0);
        card.setAttribute("aria-label", `${PARTS[name].desc ?? PARTS[name].name}: ${text}, choice ${at + 1} of ${choices.length}. Press to change.`);
        // A part that is off is drawn in grey, so the card still shows which part it is.
        if (at > 0) this.drawMini(picture, { ...NOTHING, [name]: now });
        else this.drawMini(picture, { ...NOTHING, [name]: choices[choices.length - 1] }, OFF_GREY);
      };
    });
    return () => cards.forEach((update) => update());
  }

  private drawChoice<T extends string>(setting: Setting, names: Record<T, string>, get: () => T, set: (value: T) => void): () => void {
    let update = () => {};
    setting.addDropdown((dropdown) => {
      dropdown.addOptions(names).onChange((value) => set(value as T));
      update = () => void dropdown.setValue(get());
    });
    return update;
  }

  private drawToggle(setting: Setting, get: () => boolean, set: (value: boolean) => void): () => void {
    let update = () => {};
    setting.addToggle((toggle) => {
      toggle.onChange((value) => void (value === get() || set(value)));
      update = () => void toggle.setValue(get());
    });
    return update;
  }
}

/** Gives a row a full-width area under its name. */
function wideRow(setting: Setting, cls: string): HTMLElement {
  setting.settingEl.addClass("plumage-wide");
  return setting.controlEl.createDiv(cls);
}

function press(button: HTMLElement, pressed: boolean) {
  button.setAttribute("aria-pressed", String(pressed));
}
