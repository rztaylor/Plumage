# Decisions

Product and design decisions, newest first. Each records what was decided, why, and what it rules out.

## 2026-12-19: Evidence stays on the ticket, not in the repository (PLU-54)

- Decision: screenshots and logs that show a check was done go on the ticket. The repository keeps a written record only where it lasts beyond the ticket, such as `docs/dev/theme-check.md` and `docs/dev/windows-check.md`. A machine without the board hands evidence over on an `evidence/PLU-xx` branch that is never merged.
- Why: the Windows checks (PLU-48, PLU-50, PLU-51, PLU-52) committed 170 files, 5 MB, to `docs/dev/evidence/` because that machine cannot reach the board. They were removed; git history still holds them.
- Rules out: committing screenshots as evidence.

## 2026-12-19: The vaults get the plugin from a script, not from committed links (PLU-52)

- Decision: no plugin file is committed inside a vault. `npm run vaults` (`scripts/vaults.mjs`) puts `main.js`, `manifest.json` and `styles.css` into `test-vault` and each media vault: relative symbolic links on macOS and Linux, copies on Windows. `.gitattributes` checks out every text file with LF, and the demo vaults' third-party themes byte for byte.
- Why: the media vaults' `manifest.json` and `styles.css` were committed as symbolic links. With `core.symlinks` off, Windows' default, Git writes them as small text files holding the link's path, and Obsidian cannot load the plugin; real links need Developer Mode or an administrator. `main.js` had to be linked by hand anyway, since it is not committed. With `core.autocrlf` on, the vaults' files came out with CRLF, which Obsidian saved back as LF, so they showed as changed.
- Cost: on a clone made before this, pulling deletes the media vaults' two committed links; `npm run vaults` makes them again, with `main.js` beside them. On Windows the copies go stale after a build, so run it again or use `--watch`.
- Rules out: committing links or copies of the plugin inside a vault.

## 2026-12-19: Plumage's classes go on the html element too (PLU-51)

- Decision: the painter puts the `plumage` classes on each window's `<html>` element, beside the values. `styles.css` selects `:root.plumage… > body`, so every rule still reaches the body and what is inside it, and the edge is still the body's `::after`.
- Why: Obsidian copies the main window's body classes into the Settings window, which Plumage does not paint. With the classes on the body, the Settings window took Plumage's rules without its values, which on Windows coloured only the strip behind its window buttons. On `<html>` nothing is copied, so the Settings window is left alone on every system.
- Checked: on macOS every look, in light and dark, focused and unfocused, is identical to the pixel to how it was before.
- Rules out: any Plumage class or value on the body.

## 2026-12-19: A window's colour values go on its html element (PLU-49)

- Decision: the painter sets Plumage's `--plumage-*` values on each window's `<html>` element, not on its body.
- Why: Obsidian copies the main window's body `style` attribute into popout windows and the Settings window whenever it changes. With the values on the body, every repaint of the main window gave a popout the main window's shade, faded while it had focus. Obsidian does not copy the `<html>` style. Checked on macOS and seen on Windows 11.
- Rules out: putting per-window values on the body. Body classes are copied too, so anything that must differ between windows cannot be a body class either.

## 2026-12-18: Keep the shared storage the directory's scan remarks on (PLU-47)

- Decision: Plumage keeps using the browser's local storage, directly, for what vaults share: each vault's colour and the day it was last open, the saved colours, and the order of names in window titles. Settings stay in the vault's `data.json`.
- Why: it is the only storage every vault on the computer can read. Obsidian's plugin data and its own local storage calls are both kept per vault, so neither can show one vault another's colour. The directory's scan of 1.1.0 lists this as a recommendation ("Local Storage: Persists data in localStorage or sessionStorage instead of the Obsidian plugin data APIs"); the user checked that the scorecard was not affected and chose to keep it.
- Known limit: the recommendation will appear on each scan. What is stored holds no vault names or paths, and the README says what it is, that it is local storage, and why.
- Rules out: removing the sharing between vaults to clear the recommendation, and sharing through a file outside the vault.

## 2026-12-18: The window title order is built as an extra (PLU-42)

- Decision: build the option to reorder each window's title for 1.1.0, as a dropdown of four orders, first on the settings page. It is in the README with a picture but on none of the listing's slides.
- Why: the user asked for it, having parked it earlier the same day as a nice-to-have. It helps where colour fails: colour blindness, two vaults with one colour, screen readers.
- One choice for all vaults: the user judged a per-vault setting pointless, because the value is a consistent list of windows. It is kept in the store vaults share, so it covers vaults on one computer that have Plumage.
- Rules out: a per-vault title order, presenting it as a core feature, and any separator or prefix other than Obsidian's own " - ".

## 2026-12-18: A colour is close to another when the two look alike overall (PLU-32)

- Decision: Random avoids a colour less than 0.12 from another vault's in Oklab, where hue, lightness and strength all count. A light blue and a navy are different colours.
- Why: the user chose it over a rule on hue alone. It leaves about 15 clearly different colours rather than about 12, and matches the presets, which already offer light and dark versions of a hue as separate colours.
- Cost: two vaults can share a hue. Plumage darkens sidebars and fades a window that is not in use, so a light and a dark version of one hue are harder to tell apart than two hues.
- Other choices made with it: an entry is deleted after 180 days unopened, and settings neither list other vaults' colours nor offer a button to clear them (the user tried both and chose to have none); when every colour is close to a taken one, Random draws from those furthest away rather than giving up.

## 2026-12-18: Saved colours will be shared by all vaults (PLU-8, PLU-32)

- Decision: once vaults share storage (PLU-32, after version 1.0.0), saved colours are one list for every vault on this computer, not one list per vault.
- Why: the user chose it. A colour saved for one vault is as useful in the next, and the PLU-8 trial showed vaults can share it without reading each other's files.
- Cost: two vaults editing the list at the same moment can lose one edit, which is acceptable because edits are rare and made by hand. Vaults on another computer do not see the list.
- Until then: saved colours stay per vault, in `data.json`. PLU-32 merges each vault's list into the shared one. Done in 1.1.0.

## 2026-12-18: First release is 1.0.0, for Obsidian 1.13.0 and later, tested on macOS (PLU-24)

- Decision: the first public version is 1.0.0. `minAppVersion` is 1.13.0. Testing for this release is on macOS only, and the release notes say so.
- Why: every must-have in the spec is built, so the first release is a stable one rather than a 0.x preview. 1.13.0 is the oldest Obsidian with the declarative settings API the settings page uses; going lower would mean rewriting that page the older way. The user chose macOS-only testing for the first release.
- Rules out: a 0.x first release, and supporting Obsidian older than 1.13.0 without that rewrite.
- Known risk: Windows and Linux draw the title bar differently and have not been checked. Windows 11 was checked on 2026-12-19 (PLU-48): it works with the default frame style, and the native frame's title bar is Windows' own and cannot be coloured. Linux is still not checked.

## 2026-12-18: Links aim for 4.8:1, not 4.5:1 (PLU-21)

- Decision: the link colour is made readable at 4.8:1 on the note, the sidebar and the line being edited, where the theme says what that line's shade is.
- Why: some themes tint the line being edited with a rule of their own, which Plumage cannot read. Blue Topaz's 5% tint brought links to 4.42:1. The margin covers a light tint like that.
- Cost: on some themes and colours a link is a shade lighter or darker than it would be at 4.5:1. The user accepted this.

## 2026-12-18: Plumage forces its colours over a theme's own (PLU-14)

- Decision: on every part of the window that Plumage colours, its background and text win over the theme's, with `!important` where a theme needs it. This replaces the rule from PLU-2 that `!important` is used only where Obsidian uses it.
- Why: the user installed Plumage to get the colour. Where a theme conflicts, they can turn Plumage off for that vault, or use Custom to choose which parts change. A half-applied colour is worse than either: in Border the title bar kept the theme's grey but took icons chosen for the vault colour.
- Limits: one rule for all themes, with no selectors for a named theme. Background and text are forced together. A part that is switched off is left to the theme. Anything a theme does that changes how the colour shows, such as Border's blending in dark mode, is reset on coloured parts.
- Cost: a CSS snippet cannot restyle a part Plumage has coloured unless it also uses `!important`. Switching that part off in Custom does the same job.
- Done in PLU-14 for backgrounds, tab titles and tab icons. Border needed the class repeated six times to outweigh its selectors. Other text that themes colour themselves is PLU-17 and PLU-19.

## 2026-12-17: Plumage has its own colour selector (PLU-13)

- Decision: build a small selector with RGB, HSV and hex instead of using Obsidian's `ColorComponent`. No library.
- Why: Obsidian's picker is Chromium's popup for `<input type="color">`. Seen on macOS, it offers a visual area, RGB, HSL, hex and an eyedropper, but no HSV. It reports each change as it happens, so going back to the old colour would need our own handling. In one test, only opening it changed `#0f9d8a` to `#0ea08c`.
- Windows and Linux: Chromium's source (`color_picker.js`) has the same three formats. Not seen running there.
- Kept: the eyedropper, through the browser's `EyeDropper`, where there is one.
- Why no library: the conversions are about 30 lines, and a library would still need styling to match Obsidian.

## 2026-12-17: Colours vary only while a sidebar is coloured (PLU-4)

- Decision: the ribbon, status bar and sidebars take a varied shade only when at least one sidebar is coloured. Before, the specification said Full plumage and Custom always varied.
- Why: otherwise changing any one switch in Frame, such as links, would turn it into Custom and shift the ribbon's shade as a side effect.

## 2026-12-17: Surfaces are painted directly, not through Obsidian's variables (PLU-2)

- Decision: Plumage sets the background and text of the title bar, ribbon and status bar on those elements, with selectors strong enough to beat a theme. `!important` is used only where Obsidian uses it, for translucent windows. (Replaced on 2026-12-18: see the decision above on forcing colours.)
- Why: in the trial, overriding variables failed on two of three themes. Minimal and Composure set the same variables on inner elements, so our text colour landed on their background (1.2:1 in Composure light). Painted directly, all three themes and the default passed in light and dark.
- Cost: the selectors depend on Obsidian's class names, so check them after major Obsidian updates.

## 2026-12-17: The vault badge has no letter (PLU-2)

- Decision: the badge is a plain square of the vault's colour. The mockups that show a letter are superseded on this point.
- Why: the user did not want it. The full vault name is right beside the badge.
- Rules out: the first-letter badge.

## 2026-12-17: The README and directory listing name VS Code's Peacock as the inspiration (PLU-11)

- Decision: the README and the community plugin description both say Plumage is inspired by the Peacock extension for VS Code, using the words "Peacock" and "VS Code".
- Why: many people know Peacock from VS Code and will search for that name.
- Limits: say "inspired by", so nobody takes Plumage for an official port or a product of Peacock's author. The short description has a 250-character limit.
- Changed 2026-12-18 (PLU-30): the user took Peacock out of the short description (`manifest.json` `description`), so it says only what Plumage does. The README and the listing's About text still name it.

## 2026-12-17: 24 presets named after birds (PLU-1)

- Decision: 24 preset colours, each named after an easily recognised bird. `#0f9d8a` is Peacock; its first name, Teal, read as a plain colour name. The list is in `specs/Specification.md`.
- Why: the user asked for more than 12. Measured, 24 stay distinct in normal vision, keep text at 4.5:1 or better, and show on light and dark themes.
- Known limit: some pairs look alike with red-green colour blindness, and the darkest and palest are faint as a Halo line on a matching theme.

## 2026-12-17: The looks are Ribbon, Halo, Frame and Full plumage (PLU-1)

- Decision: the subtle look is Ribbon (icon strip and vault badge), replacing Whisper. Halo uses the Firm glow: a 3px line with a 6px fade.
- Why: the user chose them from three mockups of each (`effect-mockups/5-halo-options.jpg`, `6-subtle-options.jpg`).
- Known limit: Ribbon shows little when the user hides Obsidian's ribbon. Settings say so instead of changing Obsidian's settings.
- Rules out: the Thin and Neon glows, and the Tinted bar and Name tag looks. Their elements remain available as switches.

## 2026-12-17: Frame is the default look; Whisper is dropped (PLU-1)

- Decision: a vault gets the Frame look by default: title bar, ribbon, status bar and vault badge. Full plumage (everything, softer sidebars) is also kept. Whisper is dropped. Halo stays only with a more compact glow.
- Why: the user liked Frame and Full plumage as mocked up. Whisper highlighted the top of the tab and the top of the tab bar at once. Halo's first glow faded too far into the window.
- Rules out: looks that put two highlights along the top edge, and a wide, soft edge glow.
- Mockups are in `docs/dev/specs/effect-mockups/`. Sheet 2 shows the superseded Whisper and Halo.
