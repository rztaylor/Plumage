# Changelog

All notable changes are recorded here. Format follows Keep a Changelog.

## [Unreleased]

## [1.1.2] - 2026-12-24

### Fixed

- Pressing Escape in the colour selector's eyedropper no longer shows "Could not pick a colour from the screen." It did when the selector was opened from Plumage's settings or in a note's own window, although nothing had gone wrong.

## [1.1.1] - 2026-12-19

### Fixed

- A note opened in its own window now fades and brightens on its own: full colour while you work in it, faded while you work elsewhere. Before, it could take the main window's shade as you moved between the two.
- Obsidian's Settings window is no longer coloured. Before, on Windows, the strip behind its minimise, maximise and close buttons took the vault's colour while the rest of its title bar stayed grey.
- With Obsidian's own window frame (Appearance, Window frame style: Obsidian frame), the whole top row, window title included, now takes the vault's colour. Before, on Windows, it stayed grey and only the window buttons were coloured.

### Changed

- Plumage is now checked on Windows 11 as well as macOS. Every look works with each window frame style. With the Native frame, Windows draws the title bar itself, so it keeps the Windows colour. Linux has not been checked yet.

## [1.1.0] - 2026-12-18

### Added

- Random colours, and the colour a new vault is given automatically, keep clear of the colours your other vaults on this computer already use. A vault not opened for six months is forgotten, so its colour is free again.
- Saved colours are now one list shared by every vault on this computer. The colours each vault had saved join it the first time the vault opens.
- Order of names, a new first setting: put the vault's name first in each window's title, with or without Obsidian's version, so window menus and switchers show which vault a window is even when the title is cut short. One choice covers every vault on this computer that has Plumage. Off by default.

### Changed

- To do this, Plumage keeps each vault's colour, the day it was last open, your saved colours and your choice of title order in Obsidian's own storage on this computer. No vault names or paths are kept, nothing leaves the computer, and the README says more.

### Fixed

- A theme or snippet that builds its sidebar or note background with a colour mix or an OKLCH colour is now read as its real colour. Before, Plumage took it for Obsidian's default white or dark grey, so tinted sidebars, faded windows and link colours were worked out against the wrong background.

## [1.0.2] - 2026-12-18

### Removed

- The Copy colour command, so Plumage no longer uses the clipboard. To copy the colour as hex, open the colour selector and copy it from the Hex field.

## [1.0.1] - 2026-12-18

### Fixed

- Plumage passes the community directory's release check. Nothing you see changes.

## [1.0.0] - 2026-12-18

The first release. Needs Obsidian 1.13 or later, on desktop. Tested on macOS; Windows and Linux have not been checked yet, so please report anything that looks wrong there.

### Added

- Give a vault its own colour: one of 24 presets named after birds, a colour you pick or type, or a random one. Save colours you like for later.
- Four looks, from Halo to Full plumage, or your own mix with a switch for each part of the window.
- A colour selector with a visual area, bars for HSV or RGB, hex, and a pipette for picking from the screen. The window shows the colour before you keep it.
- A vault without a colour asks you to choose one when it opens. Plumage can pick a random colour or do nothing instead.
- Turn the colours off for a vault without losing the one you chose.
- Commands to choose, randomise, lighten, darken, copy and save the colour, change the look, and turn the colours on or off.
- Works over the default theme and the 20 most downloaded community themes. Plumage's colour wins on the parts it colours, and text, icons, matched words and links there stay readable. The open note's tab keeps the theme's own colours.
- Settings to shade the sidebars differently and to fade the colours when the window is not in use.
