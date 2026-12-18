# Plumage specification

Status: approved 2026-12-17. Built and released in 1.0.0 (2026-12-18), except the sections under Later.

## Purpose

Give each Obsidian vault its own colour, so several windows on the same theme can be told apart at a glance.

## Looks

A look is a named set of element switches. Frame is the default. Mockup: `effect-mockups/7-agreed-looks.jpg`.

| Look | Elements coloured |
|---|---|
| Halo | Edge (line with glow), vault badge |
| Ribbon | Ribbon, vault badge |
| Frame | Title bar, ribbon, status bar, vault badge |
| Full plumage | Title bar, ribbon, status bar, both sidebars (tint), edge (line), links and checkboxes |

The element switches are shown only while the look is "Custom", and change the user's own mix, which starts as Frame.

## Elements

| Element | Choices | Notes |
|---|---|---|
| Edge | Off, line, line with glow | Glow: 3px line and a 6px fade. Follows rounded window corners. Never blocks clicks. |
| Title bar | Off, tint, solid | The tab strip; also the separate title bar when the window frame setting shows one. |
| Ribbon | Off, tint, solid | Nothing to colour when the user hides the ribbon. |
| Left sidebar, right sidebar | Off, tint, solid | Separate switches. |
| Status bar | Off, tint, solid | |
| Vault name | Off, badge, solid | The badge is a small square of the vault's colour beside its name, with no letter. |
| Active tab | Off, on | Custom only. Darker than the title bar when that is coloured too. |
| Dividers | Off, on | Custom only. |
| Links and checkboxes | Off, on | Lightness adjusted to stay readable on the note. |

The note background is never coloured.

When the chosen look has nothing visible, for example Ribbon with the ribbon hidden and the left sidebar closed, settings say so. Plumage does not change Obsidian's own settings to fix it.

## Colour

- Pick from presets, saved colours or the colour selector, which takes a typed hex value, or ask for a random one.
- 24 presets (`effect-mockups/8-palette.jpg`, or try them in `effect-mockups/palette-demo.html`): Cardinal `#96202f`, Robin `#d63a2e`, Rosefinch `#f2897b`, Oriole `#ec7416`, Kestrel `#9c5221`, Canary `#f2b705`, Warbler `#8b8a22`, Lovebird `#b5d43a`, Parakeet `#5fa82e`, Quetzal `#14804a`, Mallard `#17594a`, Hummingbird `#5dd0a5`, Peacock `#0f9d8a`, Kingfisher `#1296d4`, Bluebird `#7fc1f0`, Jay `#2560d6`, Martin `#2c3f8c`, Starling `#7448e0`, Roller `#b29cf0`, Sunbird `#a92fb8`, Turaco `#6f2a6b`, Flamingo `#e64c88`, Spoonbill `#f3a8c7`, Heron `#64748b`.
- The presets are distinct in normal vision, but some look alike with red-green colour blindness, for example Jay and Starling. Presets show their names, and the vault's name is always beside its badge, so colour is not the only cue while the left sidebar is open.
- Random draws from any colour (the default), or from the presets and saved colours together, as set. "Any colour" avoids near-black, near-white and near-grey. It never repeats the current preset or saved colour and a saved preset is no likelier than any other colour. Either source keeps clear of the colours other vaults on this computer use; see "Sharing between vaults".
- Text and icons on a solid or tinted surface are black or white, whichever contrasts more. That gives at least 4.5:1 on any colour for full-strength text. Dimmed text on the surface must also reach 4.5:1.
- Variation between elements: none, value (default), saturation or hue, worked out in OKLCH. It applies to the ribbon, status bar and sidebars, and only while a sidebar is coloured. Otherwise, as in Frame, every element uses the chosen colour itself.
- When the window is not focused, colours dim. This can be turned off.

## Vaults without a colour

When the vault opens without a colour: ask (default), assign a random one and say so in a notice, or do nothing.

- A vault with a colour, with colours turned off, or with a settings file that cannot be read is left alone.
- Asking shows the presets and Random. "Not now" changes nothing, and it asks again next time.
- Turning colours off keeps the colour. Choosing a colour turns them back on.

Obsidian installs plugins per vault, so Plumage can only colour vaults where it is installed and enabled. A vault folder copied with its settings keeps the original's colour.

## Settings

1. **Window title:** the order of the names in the title. First on the page at the user's request, though it is an extra.
2. **Colour:** on or off, where random colours come from, current colour, presets and saved colours. The random source comes before the colour, so it is seen before Random is pressed.
3. **Look:** the four looks and Custom, each with a small picture in the vault's colour.
4. **Parts of the window:** shown only while the look is Custom. One card per element, with a picture of that element alone, its current choice, and a dot per choice. Pressing a card steps to the next choice; a card that is not off has a border, and one that is off draws its element in grey.
5. **Adjustments:** variation (only while a sidebar is coloured), dim when not focused.
6. **New vaults:** what to do without a colour.

The colour selector has a visual area, three bars that switch between HSV and RGB, and RGB, HSV and hex fields that stay in step. The switch is remembered until Obsidian restarts. The window shows the colour at once; only Done saves it, and closing it any other way goes back.

A look whose coloured parts are all hidden says so under the looks, as does one that colours a hidden ribbon.

Changes apply at once. Settings are searchable in Obsidian's settings search.

Settings are stored in the vault's `data.json`. Saved colours are stored under `favourites`, their earlier name; from 1.1.0 that is the vault's copy of the list all vaults share.

## Commands

Choose colour, open colour selector, random colour, lighten, darken, save colour, change look, turn colours on or off. No default hotkeys.

- Choose colour searches saved colours and presets by name, and takes a typed hex colour.
- Lighten and darken move one small step and stop before white and black.
- A command that would do nothing is not offered: without a colour, only choose, the selector and random; with colours off, not change look.

## Behaviour

- Works in light and dark, and follows a theme change without a reload.
- Colours popout windows too.
- Paints the coloured surfaces directly, background and text together, and forces both over the theme's own, so a theme cannot change one without the other. A part that is switched off is left to the theme. The README says which themes were checked.
- Coloured surfaces stay solid when Obsidian's translucent window is on.
- Never writes to notes, the theme or Appearance settings. Turning Plumage off restores the vault exactly.
- No network use.

## Window title

Built in 1.1.0 (PLU-42). An extra, outside the colour promise: it is in the README but not on the listing's slides.

- One choice for every vault on the computer, kept in the shared store as `plumage-window-title`; see "Sharing between vaults". Each vault keeps a copy in `data.json` (`windowTitle`). The stored choice wins; with none stored, a vault's copy is used and, unless it is the default, stored. An open vault follows a change at once through the `storage` event.
- Four orders: page - vault - version (Obsidian's own, the default, which changes nothing), vault - page - version, vault - page, and page - vault.
- Obsidian writes "page - vault - Obsidian 1.2.3" to each window's `document.title` whenever the open note changes. Plumage watches each window's title and rewrites it after Obsidian does. No Obsidian function is wrapped.
- Only a title in Obsidian's own form is rewritten. Anything else, such as one another plugin has set, is left alone.
- Covers the main window and popout windows. Obsidian's Settings window is not reported to plugins as a window, so its title is unchanged.
- Independent of whether the vault is coloured. Choosing the default order, a window closing, or Plumage unloading puts back the title Obsidian last wrote.
- Checked on macOS, where the title shows in the Window menu, the Dock menu and window switchers but not in the window. Not checked: Windows and Linux, where the title bar may show it.

## Later

Each needs a trial before it is promised:

- A coloured taskbar icon on Windows. Probably needs unofficial APIs.
- Mobile.

## Sharing between vaults

Built in 1.1.0 (PLU-32), on the findings of the trial recorded below.

- **Colours in use.** A coloured vault keeps an entry, `plumage-vault-<id>`, in the storage all vault windows share: `{"color": "#rrggbb", "seen": "yyyy-mm-dd"}`. It is written when the vault opens and when its colour changes, and removed while the vault has no colour or its colours are off. Each vault writes only its own entry.
- **Random keeps clear.** Random and the automatic colour for a vault without one do not pick a colour close to another vault's. Close means less than 0.12 apart in Oklab (`MIN_APART`), which counts hue, lightness and strength: about 15 colours fit that far from each other. From presets and saved colours, the close ones are left out of the draw. If every colour is close to a taken one, the draw is from those furthest from the taken ones.
- **Seen at once.** The entries are read afresh at each draw, and a `storage` event brings the saved colours in an open settings page up to date, so no vault needs a restart.
- **Stale entries.** An entry not refreshed for 180 days is ignored, and deleted by the next vault to open. This is the one case where a vault removes another's entry; a vault that was only away writes its entry again when it opens. There is no list of other vaults' colours in settings and no button to clear them: the user chose to have none. An open vault that sees its own entry removed writes it again.
- **Saved colours.** One list, `plumage-saved`: `{"id": "...", "colours": [...]}`. A vault remembers, in its own per-computer storage (`app.saveLocalStorage`), the id of the list it has joined. Opening with a list it has joined, it takes the list as it is, so a colour removed elsewhere stays removed. Meeting a list it has not joined (the first open after upgrading, or after the store was emptied), it adds its own saved colours to it. With no list, it starts one from its own. Each vault keeps a copy in `data.json`, which is what makes losing the store harmless.
- **Title order.** One value, `plumage-window-title`, read and written like the saved colours but with no list to join; see "Window title".
- **Synced settings.** A `data.json` that arrives from another computer does not replace the saved colours or title order shown, and showing the shared list is not written back, so two computers that sync the file do not correct each other in turn.
- **Without the store.** If storage cannot be read or written, or Obsidian does not say which vault this is, nothing is shared: Random draws as it did in 1.0, saved colours stay in the vault, and no error is shown.
- Not checked: Windows, Linux, a full restart of Obsidian with this build (the trial covered that the store survives one).

### The trial (PLU-8)

Yes: vaults on the same computer can share which colours are taken, and saved colours, without reading each other's files. Tried on 2026-12-18 with Obsidian 1.15.1 on macOS, two test vaults open at once.

What was found:

- Every vault window loads from the same origin, `app://obsidian.md`, so they share one `window.localStorage`. `app.saveLocalStorage` and `app.loadLocalStorage` are the same store with the vault's id put in front of each key, which is what keeps them per vault.
- A value written in one vault was read straight away in the other, and both still read it after Obsidian was restarted.
- The other vault's window gets a `storage` event when the value changes, so an open vault can learn about a new colour without polling.

How to build it:

- Each vault writes only its own entry, `plumage-vault-<id>`, holding its colour and when it was last open. Reading means listing the keys that start with `plumage-vault-`. With one key per vault, two vaults saving at once cannot overwrite each other.
- The vault's `data.json` stays the source of truth. The shared entry is a copy, written again each time the vault opens, so losing it costs nothing.
- Saved colours are shared between vaults (see "Saved colours will be shared by all vaults" in `docs/dev/decisions.md`). It is one list that any vault edits, so two edits at the same moment can lose one. Edits are rare and by hand, so last write wins is acceptable.
- Hold only what the feature needs: the colour and a date, not the vault's name or path. Any plugin in any vault can read this store.

Risks and limits:

- Only vaults on this computer, in this copy of Obsidian, are seen. Another computer, another user account, or a separately installed copy (such as Flatpak) has its own store. For telling windows apart that is the right scope.
- A vault that is deleted or moved leaves its entry behind and keeps its colour reserved. Ignore entries not seen for some months, and let the user clear them.
- The vault id comes from Obsidian's vault list, so opening a moved folder afresh gives a new id and a second entry; the stale-entry rule covers it. A copied vault reports the same colour twice, which is harmless.
- Clearing Obsidian's storage, or reinstalling it, empties the store. Each vault writes its entry again the next time it opens.
- This is ordinary browser storage, not a documented Obsidian API for sharing. Obsidian could separate vaults' storage in future, and then each vault would see only itself: random colours would fall back to today's behaviour, with nothing broken.

Community directory review:

- Obsidian's lint rules (`eslint-plugin-obsidianmd`, `no-restricted-globals`) warn on a bare `localStorage` and suggest `app.saveLocalStorage`, which cannot do this job. It is a warning, not an error, and `window.localStorage` is not flagged. Use `window.localStorage` in one adapter file, with a comment saying why the vault-scoped API does not fit.
- No files outside the vault are read, and nothing goes over the network, so none of the directory's disclosure rules apply. The README should still say that Plumage keeps a note of each vault's colour in Obsidian's own storage on this computer, so other vaults can avoid it.
