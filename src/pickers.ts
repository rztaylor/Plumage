import { type FuzzyMatch, FuzzySuggestModal } from "obsidian";
import { parseHex } from "./core/colour";
import { LOOK_NAMES, type Look } from "./core/looks";
import { presetName, PRESETS } from "./core/presets";
import type PlumagePlugin from "./main";

/** Finds a favourite or preset by name, or takes a typed hex colour. */
export class ColourPicker extends FuzzySuggestModal<string> {
  constructor(private plugin: PlumagePlugin) {
    super(plugin.app);
    this.setPlaceholder("Type a colour's name, or a hex colour like #0f9d8a");
    this.emptyStateText = "No colour with that name. A hex colour has three or six digits.";
  }

  getItems(): string[] {
    return [...new Set([...this.plugin.settings.favourites, ...PRESETS.map((preset) => preset.color)])];
  }

  getItemText(color: string): string {
    return presetName(color) ?? color;
  }

  getSuggestions(query: string): FuzzyMatch<string>[] {
    const found = super.getSuggestions(query);
    const typed = parseHex(query);
    if (!typed) return found;
    const match = { item: typed, match: { score: 0, matches: [] } };
    const others = found.filter(({ item }) => item !== typed);
    // Without a #, three letters such as "bea" are more likely the start of a name.
    return query.trim().startsWith("#") ? [match, ...others] : [...others, match];
  }

  renderSuggestion(match: FuzzyMatch<string>, el: HTMLElement) {
    super.renderSuggestion(match, el);
    const { color, favourites } = this.plugin.settings;
    const dot = createSpan("plumage-dot");
    dot.setCssProps({ "--plumage-swatch": match.item });
    el.prepend(dot);
    addNote(el, match.item === color ? "Current" : favourites.includes(match.item) ? "Favourite" : "");
  }

  onChooseItem(color: string) {
    this.plugin.setColor(color);
  }
}

export class LookPicker extends FuzzySuggestModal<Look> {
  constructor(private plugin: PlumagePlugin) {
    super(plugin.app);
    this.setPlaceholder("Choose how much of the window is coloured");
  }

  getItems(): Look[] {
    return Object.keys(LOOK_NAMES) as Look[];
  }

  getItemText(look: Look): string {
    return LOOK_NAMES[look];
  }

  renderSuggestion(match: FuzzyMatch<Look>, el: HTMLElement) {
    super.renderSuggestion(match, el);
    addNote(el, match.item === this.plugin.settings.look ? "Current" : "");
  }

  onChooseItem(look: Look) {
    this.plugin.update({ look });
  }
}

function addNote(el: HTMLElement, text: string) {
  el.addClass("plumage-suggestion");
  if (text) el.createSpan({ cls: "plumage-note", text });
}
