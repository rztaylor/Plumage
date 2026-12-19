# Plumage

![Three Obsidian windows, each framed in its own colour (teal, red and yellow), beside the headline "Every vault in its own colour, from a faint halo to full plumage", 24 colour swatches, and the same window in the four looks: Halo, Ribbon, Frame and Full plumage](https://raw.githubusercontent.com/rztaylor/Plumage/main/docs/media/hero.jpg)

Plumage gives each vault its own colour, so you can tell your windows apart at a glance, even when they all share a theme. Work in teal, home in red, research in yellow: you know which vault you're in before you read a word. Inspired by [Peacock](https://github.com/johnpapa/vscode-peacock) for VS Code.

Pick one of 24 presets named after birds, or any colour you like, then choose how much of the window it colours: a faint halo, the ribbon, the frame or full plumage, or mix your own. It works over the themes you already use, and it never touches your notes, your theme or Obsidian's settings.

To install it, open Settings, Community plugins, search for **Plumage**, then install and enable it. To install by hand instead, see [Manual install](https://github.com/rztaylor/Plumage#manual-install) near the end.

## From a faint halo to full plumage

Four looks, from a glowing line round the window to colour almost everywhere. Frame, the default, colours the title bar, ribbon and status bar, so the colour is always in view without getting in the way of your notes.

![The same Obsidian window in the four looks: Halo in orange, Ribbon in blue, Frame in purple and Full plumage in green](https://raw.githubusercontent.com/rztaylor/Plumage/main/docs/media/listing/slide-2.png)

## Presets and saved colours

24 presets named after birds, from Cardinal to Kingfisher. Found a colour of your own you like? Star it to keep it with your saved colours, which every vault on this computer shares. Undecided? Press **Random**: it keeps clear of the colours your other vaults already use.

![Plumage's settings: the vault colour, the 24 presets and two saved colours](https://raw.githubusercontent.com/rztaylor/Plumage/main/docs/media/listing/captures/settings-colour-dark.jpg)

## Any colour you like

The colour selector picks any colour by eye, as HSV or RGB, or as hex. The window behind it shows the colour as you go, and the pipette picks a colour from anywhere on the screen.

![The colour selector open over an Obsidian window, which already shows the purple being tried](https://raw.githubusercontent.com/rztaylor/Plumage/main/docs/media/listing/captures/work-selector-dark.jpg)

## Or mix your own

Choose **Custom** and colour exactly the parts you want: the edge, title bar, ribbon, sidebars, status bar, the vault's name, the active tab, the dividers and links. Each part has a card with a little picture of what it colours.

![A window with a glowing pink edge, solid title bar and tinted sidebar, beside the settings cards that made that mix](https://raw.githubusercontent.com/rztaylor/Plumage/main/docs/media/listing/slide-3.png)

## Your colour, over any theme

Plumage's colour wins on the parts it colours, so it works with the themes you already use, and text on the coloured parts stays readable. Everything else is left exactly as your theme made it.

![Three windows in the Border, Minimal and Things themes, each still framed in its vault's colour](https://raw.githubusercontent.com/rztaylor/Plumage/main/docs/media/listing/slide-4.png)

## New vaults ask for a colour

Open a vault without a colour and Plumage asks you to choose one. If you'd rather not be asked, it can pick a random colour and tell you which, or do nothing.

![The "Choose a colour for this vault" prompt in a new vault](https://raw.githubusercontent.com/rztaylor/Plumage/main/docs/media/listing/captures/work-prompt-dark.jpg)

## Turn it off, nothing has changed

Turn off **Colour this vault**, or Plumage itself, and the window is exactly as it was. Your colour is kept for when you want it back.

![The same window with its colour off and on](https://raw.githubusercontent.com/rztaylor/Plumage/main/docs/media/listing/slide-5.png)

## Quick start

1. Install and enable Plumage. It asks you to choose a colour for the vault: pick a preset, or press **Random**.
2. To change the colour or the look, open Settings and choose **Plumage**. Changes show at once.
3. Do the same in your other vaults. Each vault keeps its own colour and settings, and **Random** picks a colour your other vaults are not using.

Everything is also in the command palette: type "Plumage" to choose a colour by name or hex, pick a random one, make it lighter or darker, save it, change the look, or turn the colours off. None has a hotkey until you set one.

The user guide has the details: [settings](https://github.com/rztaylor/Plumage/blob/main/docs/user/settings.md), [commands](https://github.com/rztaylor/Plumage/blob/main/docs/user/commands.md) and [themes](https://github.com/rztaylor/Plumage/blob/main/docs/user/themes.md).

## An extra: the vault's name first in the title

Obsidian names every window "note - vault - Obsidian version". Window menus, the Dock and window switchers list windows by that title and cut a long one short, so a long note name can push the vault's name out of sight. Plumage can put the vault first, and leave the version off:

| Order of names | The title |
|---|---|
| Page - Vault - Version (default) | Q4 roadmap - Work - Obsidian 1.15.1 |
| Vault - Page - Version | Work - Q4 roadmap - Obsidian 1.15.1 |
| Vault - Page | Work - Q4 roadmap |
| Page - Vault | Q4 roadmap - Work |

It is the first setting on Plumage's page, and it is off until you choose another order. Choose it once: every vault on this computer that has Plumage follows, so your windows are all listed the same way. It helps most where colour does not: for anyone who finds two colours hard to tell apart, or who uses a screen reader.

![Plumage's settings: Window title, with Order of names set to Vault - Page](https://raw.githubusercontent.com/rztaylor/Plumage/main/docs/media/listing/captures/settings-title-dark.jpg)

## Themes checked

The default theme and the 20 most downloaded community themes, in light and dark where they have both: Minimal, Things, AnuPpuccin, Blue Topaz, Obsidian Nord, Atom, Wasp, Typewriter, ITS Theme, Willemstad, Obsidian gruvbox, Catppuccin, Shimmering Focus, Prism, Border, Tokyo Night, Dracula for Obsidian, Everforest, GitHub Theme and Cybertron. Every look colours what it should on all of them, and text and icons on the coloured parts stay readable. The [theme check](https://github.com/rztaylor/Plumage/blob/main/docs/dev/theme-check.md) has the details.

## Known limits

- **Desktop only.** Plumage has not been tried on phones or tablets yet.
- **Checked on macOS and Windows 11.** On Windows, the native frame style's title bar is drawn by Windows, so Plumage cannot colour it. With the Obsidian frame style, the row with the window title stays grey, and a popout window can show the main window's shade; both are known bugs. Linux has not been checked yet. If something looks wrong, please [open an issue](https://github.com/rztaylor/Plumage/issues) with a screenshot.
- **Needs Obsidian 1.13 or later.**
- **Each vault has its own look.** A new vault doesn't know the look you chose elsewhere. Saved colours and the title order are shared, and Random avoids your other vaults' colours, but only between vaults on the same computer.
- **The title order** changes the main window and popout windows. Obsidian's separate Settings window keeps its own title.
- **CSS snippets** cannot restyle a part Plumage colours unless they use `!important`. Switching that part off in **Custom** is simpler.

Plumage makes no network requests and does not use the clipboard.

## What Plumage stores on this computer

A vault's settings are in the vault, in Plumage's `data.json`. So that your vaults can avoid each other's colours and share saved colours, Plumage also keeps three small notes in Obsidian's own storage on this computer, which all your vaults can read:

- **Each vault's colour and the day it was last open**, so Random in another vault can pick something different. Not the vault's name or where it is.
- **Your saved colours**, so a colour saved in one vault is there in the others.
- **The order of names in window titles**, once you choose one, so every vault uses the same.

These notes are in the Obsidian app's local storage, not in Plumage's plugin data. Plugin data belongs to one vault, so another vault cannot read it; local storage is the one place all your vaults share. The community directory's review of Plumage notes this use of local storage, and this is the reason for it.

Plumage never reads another vault's files, and nothing leaves the computer. Other plugins in your vaults could read these notes, which is why they hold only colours, a date and that one choice. A vault not opened for six months is forgotten: its note is deleted, so a vault you no longer have does not hold on to its colour. If the notes are lost, each vault writes its own again when it next opens.

## Manual install

1. Download `main.js`, `manifest.json` and `styles.css` from the [latest release](https://github.com/rztaylor/Plumage/releases/latest).
2. Put them in a folder called `plumage` inside your vault's `.obsidian/plugins/` folder.
3. Reload Obsidian, then enable Plumage in Settings, Community plugins.

## Contributing

Bug reports and ideas are welcome as [issues](https://github.com/rztaylor/Plumage/issues). To build or test Plumage, see [CONTRIBUTING.md](https://github.com/rztaylor/Plumage/blob/main/CONTRIBUTING.md).

## Licence

[MIT](https://github.com/rztaylor/Plumage/blob/main/LICENSE).
