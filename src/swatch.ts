import { setTooltip } from "obsidian";
import { inkFor } from "./core/colour";

/** A button showing a colour and its name. */
export function addSwatch(parent: HTMLElement, name: string, color: string, choose: () => void): HTMLButtonElement {
  const button = parent.createEl("button", { cls: "plumage-swatch", text: name });
  button.setCssProps({ "--plumage-swatch": color, "--plumage-swatch-ink": inkFor(color) });
  // The tooltip is also what screen readers announce, so it keeps the name.
  setTooltip(button, name === color ? color : `${name} ${color}`);
  button.addEventListener("click", choose);
  return button;
}
