# Windows check (PLU-48)

Plumage 1.1.0 on Windows 11, checked on 2026-12-19 with the default theme.

## Versions

| What | Version |
|---|---|
| Windows | Windows 11 Pro 26H2, build 26300.10253 |
| Display | Two 2560 by 1440 monitors, 100% scaling (96 dpi). Windows in dark mode, accent colour on title bars. |
| Obsidian | 1.15.1, installer 1.15.1 |
| Electron | 43.8.9 (Chromium 150.0.7871.250) |
| Node, for the build | 22.24.0 |

## Method

- Vaults: `test-vault` in Peacock (`#0f9d8a`) and `media-vaults/Work` in Flamingo (`#e64c88`), both open, each window 1000 by 760.
- Screenshots of the page: Chromium's own capture (`Page.captureScreenshot`) through the `obsidian` command line. Native title bars and the taskbar: Windows' `PrintWindow` and a screen capture.
- Obsidian was started with `--force-color-profile=srgb`. This display is wide-gamut, and without it a capture is colour-managed: `#0f9d8a` comes out as `#51998b`. The switch changes only the capture, for that run.
- Unfocused means the other vault's window had focus. A capture waited at least 0.6 s after each change.
- Each colour was also read from Plumage's CSS properties, so the table does not rest on pixels alone.

## Results

| Check | Result | Screenshots |
|---|---|---|
| 1. Halo, Ribbon, Frame and Full plumage, light and dark, focused and unfocused | Works. Each look colours its parts, and unfocused windows fade. | `halo-*`, `ribbon-*`, `frame-*`, `full-*` with `-hidden-frame` |
| 2a. Frame style Hidden (Obsidian's default) | Works. The tab row is the title bar and is coloured. Minimise, maximise and close stay readable, and hover works: a lighter shade, and red on close. | `frame-*-hidden-frame`, `frame-*-hover-*` |
| 2b. Frame style Obsidian frame | **Bug 2.** The top row, with the window title, stays the theme's grey (`#f6f6f6` light, `#282828` dark). The tab row and the window buttons are coloured. | `frame-*-obsidian-frame`, `frame-*-titlebar-crop-obsidian-frame` |
| 2c. Frame style Native frame | As expected. Windows draws the title bar, so it takes the Windows accent colour when focused and grey when not. Plumage cannot colour it. The parts below it are coloured. | `frame-*-native-frame` |
| 2d. Halo at the window edge | Shows on all four edges in every frame style, and on three edges when maximised (the top edge is off screen). | `halo-*`, `halo-dark-focused-maximised-native-frame` |
| 3. Custom, every part on, sidebars open and collapsed | Works in light and dark, focused and unfocused. | `custom-all-*` |
| 4. Popout window | **Bug 1.** The popout is coloured, but often shows the main window's shade instead of its own: dimmed while it has focus, or full while it does not. | `popout-*` |
| 5. Title order, vault first | Works. The window title and the taskbar thumbnails read "test-vault - Kitchen refit - Obsidian 1.15.1". The default order is back to "note - vault". | `title-vault-first-taskbar-hover`, `title-default-taskbar-hover` |
| 6. Colour selector | Works. Hex, the RGB and HSV fields and the sliders all follow each other, the window shows each colour as it changes, Cancel goes back and Done keeps it. | `selector-*` |
| 7. Sharing between the two vaults | Works. A colour saved in test-vault shows in Work's saved colours. Random in Work did not pick test-vault's colour in 100 tries, from any colour or from presets and saved colours. | `sharing-saved-colour-in-work-settings-dark` |
| 8. Turning Plumage off | Works. With the plugin off, the window is identical to the pixel to how it was, with the same body classes, styles and title. With "Colour this vault" off it is identical too; only Plumage's stylesheet stays loaded, doing nothing. | `off-*` |
| Settings window | **Bug 3.** Only the strip behind the window buttons is coloured; the rest of its title bar stays grey. | `settings-window-titlebar-dark` |

The selector checks set field values from the console and fired their events, rather than typing.

## Proposed bug tickets

### 1. A popout window shows the main window's shade

- Steps: open a note in a new window. Click between the main window and the popout a few times.
- Expected: each window is full colour while it has focus and faded while it does not.
- Actual: the popout often has the main window's shade. In 4 tries, the focused popout was faded 3 times.
- Cause: Obsidian copies the main window's `body` style attribute into popouts whenever it changes. Plumage keeps its `--plumage-*` values there, so the main window's values overwrite the popout's. Setting any property on the main window's body shows it straight away in the popout. This is not specific to Windows.
- Screenshots: `popout-light-focused-hidden-frame.png`, `popout-dark-focused-wrong-colour-hidden-frame.png`.

### 2. With the Obsidian frame style, the title row stays grey on Windows

- Steps: Settings, Appearance, Window frame style: Obsidian frame. Relaunch. Use Frame or Full plumage.
- Expected: the title bar is in the vault's colour.
- Actual: the row with the window title (`.titlebar`) keeps the theme's colour. Only the window buttons and the tab row below are coloured, so the buttons sit in a coloured block on a grey row.
- Screenshots: `frame-dark-titlebar-crop-obsidian-frame.png`, `frame-light-titlebar-crop-obsidian-frame.png`.

### 3. The Settings window's title bar is half coloured on Windows

- Steps: open Settings (Obsidian 1.15 opens it in its own window) with Frame or Full plumage.
- Expected: the Settings window is left alone, or coloured all the way across.
- Actual: only the strip behind minimise, maximise and close (`.titlebar-button-container.mod-right`) is coloured. The rest of its title bar stays grey.
- Cause: Obsidian copies the main window's body classes and styles into the Settings window, so Plumage's rule for the window buttons reaches it, but nothing colours its `.titlebar`. Same root as bug 1, and likely the same fix as bug 2.
- Screenshot: `settings-window-titlebar-dark.png`.

## Also found

- `node scripts/obsidian-lint.mjs` failed on Windows before linting anything: Node will not start `npm.cmd` without a shell, and `node_modules/.bin/eslint` is a shell script. Fixed on this branch.
- With `core.autocrlf` on, Git checks out the vaults' files with CRLF and Obsidian saves them back with LF, so they show as changed. A `.gitattributes` with `eol=lf` would stop that.
- Symbolic links need Developer Mode or an administrator, so the plugin was copied into each vault rather than linked. Copy again after each build.
- The media vaults' committed links to `manifest.json` and `styles.css` are symbolic links. With `core.symlinks` off, Windows' default, Git checks them out as small text files holding the link's path, so Obsidian cannot load the plugin from them.
- The `obsidian` command line's `dev:screenshot` can return an old frame when the window is covered. `Page.captureScreenshot` does not.

## Not checked

- Windows 10, and a Windows display in light mode for the native frame.
- Display scaling other than 100%, and a window moved between the two monitors.
- High contrast themes, and themes other than the default.
- Linux.
- Hover on the native frame's buttons, which Windows draws.
- The colour selector's eyedropper button, and typing into it with the keyboard.
