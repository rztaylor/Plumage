# Obsidian frame style's title row (PLU-50)

The fix for bug 2 of the Windows check (`../windows-check/README.md`): with the Obsidian frame style, the row with the window title stayed the theme's grey. Checked on 2026-12-19 on Windows 11, default theme, before and after the fix.

## Versions

| What | Version |
|---|---|
| Windows | Windows 11 Pro 26H2, build 26300.10253 |
| Display | 2560 by 1440, 100% scaling (96 dpi) |
| Obsidian | 1.15.1, installer 1.15.1 |
| Electron | 43.8.9 (Chromium 150.0.7871.250) |
| Node, for the build | 24.24.0 |

## Method

- Before: `main` at `ed268b3`, which has the PLU-51 fix (`:root.plumage… > body` selectors). After: branch `PLU-50-obsidian-frame-titlebar`. Each was built with `npm run build`, and `main.js`, `manifest.json` and `styles.css` were copied into `test-vault/.obsidian/plugins/plumage/`.
- Obsidian was started with `--force-color-profile=srgb`. `test-vault` in Peacock (`#0f9d8a`), main window 1000 by 760. Obsidian was relaunched after each change of Window frame style.
- Captures: Electron's `webContents.capturePage()`, as in PLU-51. With the Hidden and Obsidian frame styles that includes the title bar. The `*-titlebar-crop-*` files are the top 80 px of each 1000 by 760 capture, cut like PLU-48's. The Settings window's crops are its top 30 px, as in PLU-51.
- Light is Obsidian's light scheme and dark its dark scheme, switched with `app.changeTheme`. The look was set with the plugin's own `update({ look })`. Custom is the vault's saved mix, with the title bar solid.
- Unfocused: another vault's window (Work) was given focus with `BrowserWindow.focus()`. Each capture checked `is-focused` on the body first.
- Hover: the mouse was moved onto each button with `webContents.sendInputEvent`, and `:hover` was confirmed on the button. The hover files are 400 by 80 px from the top right corner, shown at twice the size, as in PLU-48.
- Each capture waited at least 1.2 s after the change.
- Each colour was read from the computed styles (`.titlebar`, `.titlebar-inner`, the window buttons and the tab row) as well as from the pixels.

## Results

| Check | Before | After | Screenshots |
|---|---|---|---|
| 1. Obsidian frame style: Frame, Full plumage and Custom with the title bar, light and dark, focused and unfocused (12 cases) | **Bug.** In all 12, `.titlebar` is `#f6f6f6` light and `#282828` dark. Only the window buttons and the tab row are in the vault's colour. | **Fixed.** In all 12, the title row, the window buttons and the tab row are the same colour, in the computed styles and in the pixels: `#0f9d8a` focused, `#6bc1b5` light unfocused and `#196e63` dark unfocused. | `before-{frame,full,custom}-*-obsidian-frame`, `{frame,full,custom}-*-obsidian-frame`, and the `-titlebar-crop-` of each |
| 2a. Title text readable | Theme grey on grey. | Ink colour (`.titlebar-inner`): black focused and light unfocused, white dark unfocused. Obsidian draws the title at 0.85 opacity. At that opacity the contrast is 5.4:1 focused, 8.2:1 light unfocused and 4.9:1 dark unfocused. | the crops |
| 2b. Window buttons readable, and hover | | Icons in the ink colour, 6.2:1 focused. Hover still works: minimise and maximise `#3fb1a1` (the title bar's lighter shade, 8.0:1), close red `#e93147` light (5.0:1) and `#fb464c` dark (6.1:1), as with the Hidden frame style. | `frame-{light,dark}-hover-{minimize,maximize,close}-obsidian-frame` |
| 3a. Hidden frame style unchanged | | **Same as PLU-48.** Frame, light and dark, focused: identical to `../windows-check/frame-*-focused-hidden-frame.png`, pixel for pixel. `.titlebar` there is still `rgba(0, 0, 0, 0)`. | `frame-{light,dark}-focused-hidden-frame` |
| 3b. Native frame style unchanged | | **Same as PLU-48.** Frame, light and dark, focused. The page (984 by 721) was compared with the same area of PLU-48's whole-window capture, which also holds the Windows title bar and a 1 px border (offset 1, 31). Differences: 21 pixels in one column at x = 76, y = 155 to 175. That is the text cursor, which blinks, as PLU-51 also found. There is no `.titlebar` element with this frame style. | `frame-{light,dark}-focused-native-frame` |
| 4. Settings window, Obsidian frame style, Frame plumage, light and dark | | **No colour.** Its html has no class and no `--plumage-*` value. `.titlebar` is `#f6f6f6` light and `#282828` dark all the way across, and the window buttons' container is transparent. | `settings-frame-{light,dark}-obsidian-frame`, and their crops |
| 5. Settings put back | | Done. Window frame style Hidden, dark scheme, Frame look, left sidebar open and right sidebar collapsed, window 1016 by 768 as before. `data.json` matches the backup byte for byte. The vault list and Plumage's keys in Obsidian's storage are as they were. Obsidian rewrote `test-vault/.obsidian/app.json` and `community-plugins.json` with no change in content (PLU-52 stops that), so they were checked out again. | none |

For the regression checks the layout was set to PLU-48's (left sidebar collapsed, right sidebar open on backlinks), then put back.

### Readings, after the fix

| Case | `.titlebar` | Title text | Window buttons | Tab row |
|---|---|---|---|---|
| Light, focused (Frame, Full, Custom) | `rgb(15, 157, 138)` | `rgb(0, 0, 0)` | `rgb(15, 157, 138)`, icons `rgb(0, 0, 0)` | `rgb(15, 157, 138)` |
| Light, unfocused | `rgb(107, 193, 181)` | `rgb(0, 0, 0)` | `rgb(107, 193, 181)` | `rgb(107, 193, 181)` |
| Dark, focused | `rgb(15, 157, 138)` | `rgb(0, 0, 0)` | `rgb(15, 157, 138)` | `rgb(15, 157, 138)` |
| Dark, unfocused | `rgb(25, 110, 99)` | `rgb(255, 255, 255)` | `rgb(25, 110, 99)`, icons `rgb(255, 255, 255)` | `rgb(25, 110, 99)` |

Before the fix, `.titlebar` read `rgb(246, 246, 246)` light and `rgb(40, 40, 40)` dark in every case, with title text `rgb(34, 34, 34)` and `rgb(92, 92, 92)` light (focused and unfocused) and `rgb(218, 218, 218)` and `rgb(179, 179, 179)` dark.

## Not checked

- macOS, with the Obsidian frame style or any other. Please check there.
- Linux.
- Themes other than the default.
- A popout window with the Obsidian frame style. It has its own title row, and the same rule reaches it.
- Hover on the title row's Obsidian icon (left), and on the window buttons while unfocused.
- Halo and Ribbon, and Custom with the title bar off. None of them colours the title bar, so the rule does not apply.
- A maximised window, and display scaling other than 100%.
