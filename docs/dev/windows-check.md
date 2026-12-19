# Windows check

What was checked on Windows, and what was found (PLU-48). Checked on 2026-12-19 with Plumage 1.1.0, Obsidian 1.15.1 and the default theme. The three bugs it found were fixed and checked again on Windows the same day (PLU-49, PLU-50, PLU-51), and a fresh clone was made to work there (PLU-52). The screenshots are on those tickets.

## Result

- Every look works on Windows 11 with the Hidden and Obsidian frame styles: Halo, Ribbon, Frame, Full plumage and Custom, in light and dark, focused and unfocused.
- With the Native frame style, Windows draws the title bar, so it takes the Windows accent colour and Plumage cannot colour it. The parts below it are coloured.
- The title order, the colour selector, sharing between vaults and turning Plumage off all work.
- A popout window keeps its own shade, and the Settings window is left alone.

## Setup

| What | Version |
|---|---|
| Windows | Windows 11 Pro 26H2, build 26300.10253 |
| Display | Two 2560 by 1440 monitors, 100% scaling (96 dpi). Windows in dark mode, accent colour on title bars |
| Obsidian | 1.15.1, installer 1.15.1 |
| Electron | 43.8.9 (Chromium 150.0.7871.250) |
| Node, for the build | 22.24.0 for PLU-48, 24.24.0 afterwards |

- Vaults: `test-vault` in Peacock (`#0f9d8a`) and `media-vaults/Work` in Flamingo (`#e64c88`), each window 1000 by 760.
- Start Obsidian with `--force-color-profile=srgb`. The display is wide-gamut, and without it a capture is colour-managed: `#0f9d8a` comes out as `#51998b`. The switch changes only the capture.
- Capture the page with Chromium (`Page.captureScreenshot`, or Electron's `webContents.capturePage()`); with the Hidden and Obsidian frame styles that includes the title bar. Capture the native title bar and the taskbar with Windows' `PrintWindow` or a screen capture. The `obsidian` command line's `dev:screenshot` can return an old frame when the window is covered.
- Read each colour from Plumage's `--plumage-*` values or the computed styles as well as from the pixels.
- Unfocused means another window had focus. Wait at least 0.6 s after each change before capturing.

## Checks (PLU-48)

| Check | Result |
|---|---|
| Halo, Ribbon, Frame and Full plumage, light and dark, focused and unfocused | Works. Each look colours its parts, and unfocused windows fade. |
| Frame style Hidden (Obsidian's default) | Works. The tab row is the title bar and is coloured. Minimise, maximise and close stay readable, and hover works: a lighter shade, and red on close. |
| Frame style Obsidian frame | The row with the window title stayed the theme's grey. Fixed in PLU-50. |
| Frame style Native frame | As expected: Windows draws the title bar, with the accent colour when focused and grey when not. The parts below it are coloured. |
| Halo at the window edge | Shows on all four edges in every frame style, and on three when maximised. |
| Custom, every part on, sidebars open and collapsed | Works in light and dark, focused and unfocused. |
| Popout window | Often showed the main window's shade. Fixed in PLU-49. |
| Title order, vault first | Works, in the window title and the taskbar thumbnails. |
| Colour selector | Works. Hex, RGB, HSV and the sliders follow each other; Cancel goes back and Done keeps it. Field values were set from the console, not typed. |
| Sharing between two vaults | Works. A colour saved in one vault shows in the other's saved colours, and Random never picked the other vault's colour in 100 tries. |
| Turning Plumage off | Works. With the plugin off, or "Colour this vault" off, the window is identical to the pixel to before, with the same body classes, styles and title. |
| Settings window | Only the strip behind the window buttons was coloured. Fixed in PLU-51. |

## Fixes, checked again on Windows

- **Popout shade (PLU-49) and Settings window (PLU-51).** Obsidian copies the main window's body classes and style into popout and Settings windows, so Plumage now keeps both on each window's html element. The Settings window's title bar is the theme's grey all the way across with Frame and Full, light and dark, Hidden and Obsidian frame styles, and its page has no Plumage class or value. In 4 focus switches in light and 4 in dark, the focused window was full colour and the other faded every time. The main window matched the PLU-48 captures, apart from the blinking text cursor.
- **Obsidian frame title row (PLU-50).** The title row now takes the title bar's colour in Frame, Full and Custom, light and dark, focused and unfocused. The title text is at least 4.9:1 and the window buttons 6.1:1, and hover still works. The Hidden and Native frame styles are identical to before, and the Settings window still gets no colour.
- **A fresh clone (PLU-52).** With Git for Windows' defaults (`core.autocrlf=true`, `core.symlinks=false`), vault files used to check out with CRLF and the plugin links came out as text files. With `.gitattributes` and `npm run vaults`, a fresh clone stays clean after opening all four vaults, and Plumage loads in each. The `obsidian-lint` script was also fixed to run on Windows (PLU-48).

## Not checked

- Windows 10, and Windows in light mode for the native frame.
- Display scaling other than 100%, and a window moved between monitors.
- High contrast themes, and themes other than the default.
- Hover on the native frame's buttons, which Windows draws.
- The colour selector's eyedropper, and typing into it.
- A popout window with the Obsidian frame style, and the Settings window with the Native frame style or unfocused.
- Windows with Developer Mode on (`npm run vaults -- --link`).
- Linux, apart from Git and the files for PLU-52.
