import { Modal, Notice, Setting } from "obsidian";
import { channels, inkFor, parseHex, toHex } from "./core/colour";
import { pickHex, pickHsv, readNumber, type Hsv, type Picked } from "./core/hsv";
import { presetName } from "./core/presets";
import type PlumagePlugin from "./main";

/** Chromium's eyedropper, which TypeScript does not describe yet. */
interface EyeDropperWindow {
  EyeDropper?: new () => { open(): Promise<{ sRGBHex: string }> };
}

const HSV = [
  { key: "h", label: "H", name: "Hue", max: 360 },
  { key: "s", label: "S", name: "Saturation", max: 100 },
  { key: "v", label: "V", name: "Value", max: 100 },
] as const;
const RGB = [
  { label: "R", name: "Red" },
  { label: "G", name: "Green" },
  { label: "B", name: "Blue" },
] as const;

/** Picks any colour by eye or by number. The window shows it at once; only Done keeps it. */
export class ColourSelector extends Modal {
  private picked: Picked;
  private updates: (() => void)[] = [];
  private messageEl = createDiv({ cls: "plumage-message", attr: { role: "status" } });

  constructor(private plugin: PlumagePlugin, start: string) {
    super(plugin.app);
    this.picked = pickHex(start);
  }

  onOpen() {
    this.setTitle("Choose a colour");
    this.containerEl.addClass("plumage-selector-container");
    this.contentEl.addClass("plumage-selector");
    this.addArea();
    for (const part of HSV) this.addSlider(part);
    this.addFields();
    this.contentEl.append(this.messageEl);
    this.addButtons();
    this.updates.forEach((update) => update());
  }

  onClose() {
    this.plugin.preview(null);
    this.contentEl.empty();
  }

  private pick(picked: Picked) {
    this.picked = picked;
    this.messageEl.setText("");
    this.updates.forEach((update) => update());
    this.plugin.preview(picked.hex);
  }

  private pickPart(key: keyof Hsv, value: number) {
    this.pick(pickHsv({ ...this.picked.hsv, [key]: value }));
  }

  /** Saturation across and value up. For the mouse: the sliders below do the same by keyboard. */
  private addArea() {
    const area = this.contentEl.createDiv({ cls: "plumage-area", attr: { "aria-hidden": "true" } });
    area.createDiv("plumage-area-thumb");
    const follow = (event: PointerEvent) => {
      const box = area.getBoundingClientRect();
      const share = (at: number, size: number) => Math.min(100, Math.max(0, (at / size) * 100));
      const s = share(event.clientX - box.left, box.width);
      const v = 100 - share(event.clientY - box.top, box.height);
      this.pick(pickHsv({ ...this.picked.hsv, s, v }));
    };
    area.addEventListener("pointerdown", (event) => {
      if (event.button !== 0) return;
      area.setPointerCapture(event.pointerId);
      follow(event);
    });
    area.addEventListener("pointermove", (event) => {
      if (area.hasPointerCapture(event.pointerId)) follow(event);
    });
    this.updates.push(() => {
      const { hex, hsv } = this.picked;
      this.contentEl.setCssProps({
        "--plumage-hue": pickHsv({ h: hsv.h, s: 100, v: 100 }).hex,
        "--plumage-s-from": pickHsv({ ...hsv, s: 0 }).hex,
        "--plumage-s-to": pickHsv({ ...hsv, s: 100 }).hex,
        "--plumage-v-to": pickHsv({ ...hsv, v: 100 }).hex,
        "--plumage-picked": hex,
        "--plumage-picked-ink": inkFor(hex),
        "--plumage-x": `${hsv.s}%`,
        "--plumage-y": `${100 - hsv.v}%`,
      });
    });
  }

  private addSlider({ key, label, name, max }: (typeof HSV)[number]) {
    const row = this.contentEl.createDiv("plumage-slider");
    const slider = row.createEl("input", { cls: `plumage-range-${key}`, type: "range", attr: { min: 0, max, "aria-label": name } });
    slider.addEventListener("input", () => this.pickPart(key, Number(slider.value)));
    this.updates.push(() => {
      const value = Math.round(this.picked.hsv[key]);
      if (Number(slider.value) !== value) slider.value = String(value);
    });
    this.addNumber(row, label, name, max, () => this.picked.hsv[key], (value) => this.pickPart(key, value));
  }

  private addFields() {
    const row = this.contentEl.createDiv("plumage-fields");
    RGB.forEach(({ label, name }, i) =>
      this.addNumber(row, label, name, 255, () => channels(this.picked.hex)[i], (value) => {
        const rgb = channels(this.picked.hex);
        rgb[i] = value;
        this.pick(pickHex(toHex(rgb), this.picked.hsv));
      }),
    );
    this.addField(row, "Hex", "Hex colour", "That is not a hex colour. Use six digits, like #0f9d8a.", () => this.picked.hex, (text) => {
      const hex = parseHex(text);
      if (hex) this.pick(pickHex(hex, this.picked.hsv));
      return hex !== null;
    });
  }

  private addNumber(row: HTMLElement, label: string, name: string, max: number, get: () => number, set: (value: number) => void) {
    const input = this.addField(row, label, name, `${name} is a whole number from 0 to ${max}.`, () => String(Math.round(get())), (text) => {
      const value = readNumber(text, max);
      if (value !== null) set(value);
      return value !== null;
    });
    input.inputMode = "numeric";
    input.addEventListener("keydown", (event) => {
      const step = { ArrowUp: 1, ArrowDown: -1 }[event.key];
      if (!step) return;
      event.preventDefault();
      set(Math.min(max, Math.max(0, Math.round(get()) + step * (event.shiftKey ? 10 : 1))));
    });
  }

  /** A typed value applies on Enter or on leaving the field. One that is refused stays to be corrected, and the colour stays too. */
  private addField(row: HTMLElement, label: string, name: string, problem: string, get: () => string, set: (text: string) => boolean) {
    const field = row.createEl("label", { cls: "plumage-field", text: label });
    const input = field.createEl("input", { type: "text", attr: { "aria-label": name, spellcheck: "false" } });
    const refuse = (refused: boolean) => {
      input.toggleClass("plumage-invalid", refused);
      input.setAttribute("aria-invalid", String(refused));
    };
    input.addEventListener("change", () => {
      if (set(input.value)) return;
      refuse(true);
      this.messageEl.setText(`${problem} The colour has not changed.`);
    });
    this.updates.push(() => {
      refuse(false);
      input.value = get();
    });
    return input;
  }

  private addButtons() {
    const setting = new Setting(this.contentEl);
    const sample = setting.infoEl.createDiv("plumage-sample");
    this.updates.push(() => sample.setText(presetName(this.picked.hex) ?? this.picked.hex));
    const { EyeDropper } = this.contentEl.win as EyeDropperWindow;
    if (EyeDropper) {
      setting.addExtraButton((button) =>
        button.setIcon("pipette").setTooltip("Pick a colour from the screen").onClick(async () => {
          try {
            const hex = parseHex((await new EyeDropper().open()).sRGBHex);
            if (hex) this.pick(pickHex(hex, this.picked.hsv));
          } catch (error) {
            // Pressing Escape ends it too, and needs no message.
            if (!(error instanceof DOMException && error.name === "AbortError")) new Notice("Could not pick a colour from the screen.");
          }
        }),
      );
    }
    setting.addButton((button) => button.setButtonText("Cancel").onClick(() => this.close()));
    setting.addButton((button) =>
      button.setButtonText("Done").setCta().onClick(() => {
        // A refused value is still showing, so let it be corrected rather than quietly keep the colour before it.
        if (this.contentEl.querySelector(".plumage-invalid")) return;
        this.plugin.setColor(this.picked.hex);
        this.close();
      }),
    );
  }
}
