# Settings window fix, checked on Windows (PLU-51)

Branch `PLU-51-settings-window` at `63dd3af`, which holds both fixes: popouts (#58) and the Settings window (#59). Checked on 2026-12-19 with the default theme.

## Versions

| What | Version |
|---|---|
| Windows | Windows 11 Pro 26H2, build 26300 |
| Display | 2560 by 1440, 100% scaling (96 dpi) |
| Obsidian | 1.15.1, installer 1.15.1 |
| Electron | 43.8.9 (Chromium 150.0.7871.250) |
| Node, for the build | 22.24.0 |

## Method

- `npm ci`, `npm test` (87 passed, 0 failed), `npm run build` (no errors) and `node scripts/obsidian-lint.mjs` (no findings, exit code 0).
- `main.js`, `manifest.json` and `styles.css` copied into `test-vault/.obsidian/plugins/plumage/`, as in the PLU-48 check.
- Obsidian started with `--force-color-profile=srgb`. `test-vault` in Peacock (`#0f9d8a`), main window 1000 by 760, Window frame style Hidden unless a row says otherwise.
- Each window's page was captured with Electron's `webContents.capturePage()`, which, like `Page.captureScreenshot` in PLU-48, captures what Chromium draws. With the Hidden and Obsidian frame styles that includes the title bar.
- Light is Obsidian's light scheme and dark its dark scheme, switched from the console. Look cards were clicked in Settings.
- Unfocused: in check 5 the main window was blurred with `BrowserWindow.blur()`. In check 6, focus moved between the two windows with `BrowserWindow.focus()`.
- Each capture waited at least 1.2 s after the change.
- Each colour was also read from the page, either Plumage's `--plumage-*` values or computed styles, so the results do not rest on pixels alone.

## Results

| Check | Result | Screenshots |
|---|---|---|
| 1. Settings window, Frame, Hidden frame style, light and dark | **Passes.** Nothing in the Settings window is coloured. Its title bar is the theme's grey all the way across, including behind minimise, maximise and close: `#282828` dark, `#f6f6f6` light (the `.titlebar` computed background). Before the fix, the strip behind the buttons was in the vault colour (`#9a3e62` in Work's Flamingo, faded). | `settings-frame-light-hidden-frame`, `settings-frame-dark-hidden-frame`, `settings-frame-*-titlebar-crop-hidden-frame`; before the fix: `before-fix-settings-frame-dark-titlebar-crop-hidden-frame` |
| 2. Settings window, Full plumage, Hidden frame style, light and dark | **Passes.** Same as check 1: `#282828` dark, `#f6f6f6` light, no colour anywhere in the window. | `settings-full-light-hidden-frame`, `settings-full-dark-hidden-frame`, `settings-full-*-titlebar-crop-hidden-frame` |
| 3. Settings window, Frame, Obsidian frame style, dark, after relaunching | **Passes.** The title bar, with the Obsidian icon, is `#282828` all the way across. The window buttons' container is transparent. | `settings-frame-dark-obsidian-frame`, `settings-frame-dark-titlebar-crop-obsidian-frame` |
| 4. Classes and values, from the console | **Passes.** No `plumage` class and no `--plumage-*` value on the Settings window's html or body. In the main window, all `plumage` classes and `--plumage-*` values are on html, and none are on the body. See the readings below. | none |
| 5. Main window, Frame, Hidden frame style, light and dark, focused and unfocused | **Passes.** Unfocused captures are identical, pixel for pixel, to PLU-48's `frame-*-unfocused-hidden-frame.png`. Each focused capture differs from PLU-48's in 21 pixels, all in one column at x = 76, y = 155 to 175: the text cursor at the start of the first line, which blinks. Title bar `#0f9d8a` focused, `#196e63` dark and `#6bc1b5` light unfocused. | `frame-light-focused-hidden-frame`, `frame-light-unfocused-hidden-frame`, `frame-dark-focused-hidden-frame`, `frame-dark-unfocused-hidden-frame` |
| 6. Popout, 4 switches between the windows, light and dark | **Passes (bug 1 is fixed).** All 8 times, the focused window was full colour (`#0f9d8a`) and the other was faded (`#196e63` dark, `#6bc1b5` light). The values read from each window's html matched the title bar pixels in each capture. No popout body had a `plumage` class or a `--plumage-*` value. | `popout-{light,dark}-{1..4}-popout-*-hidden-frame`, `popout-{light,dark}-{1..4}-main-*-hidden-frame` |
| 7. Settings put back | Done. Dark scheme, Window frame style Hidden, Frame look, left sidebar open and right sidebar collapsed, popout closed. `data.json` matches the backup byte for byte. Obsidian rewrote some of the vault's tracked files with LF line endings and its own JSON layout, with no change in content, so they were checked out again. | none |

Old screenshot to compare against: `../windows-check/settings-window-titlebar-dark.png`. That capture is the whole 900 by 700 Settings window, taken in Work (Flamingo). The `*-titlebar-crop-*` files are its top 30 px, the height of `.titlebar`, cut the same way from each new 900 by 700 capture, so they line up.

### Popout readings

`--plumage-title-bar-bg` on each window's html element, and the colour in its capture:

| Scheme | Switch | Focused | Main window | Popout |
|---|---|---|---|---|
| Dark | 1 | Popout | `#196e63` | `#0f9d8a` |
| Dark | 2 | Main | `#0f9d8a` | `#196e63` |
| Dark | 3 | Popout | `#196e63` | `#0f9d8a` |
| Dark | 4 | Main | `#0f9d8a` | `#196e63` |
| Light | 1 | Popout | `#6bc1b5` | `#0f9d8a` |
| Light | 2 | Main | `#0f9d8a` | `#6bc1b5` |
| Light | 3 | Popout | `#6bc1b5` | `#0f9d8a` |
| Light | 4 | Main | `#0f9d8a` | `#6bc1b5` |

## Console readings (check 4)

Frame look, dark, Hidden frame style, Settings window open and focused.

Settings window document:

```
html class:  (empty)
html style:  font-size: 15px;
body class:  theme-dark mod-windows is-frameless is-hidden-frameless obsidian-app styled-scrollbars
             show-inline-title is-floating-nav auto-full-screen show-ribbon show-view-header
             is-popout-window is-popout-modal is-focused
body style:  --zoom-factor: 1; --font-text-size: 16px; --indent-size: 4;
plumage classes on html or body: none
--plumage-* properties on html: 0, on body: 0
```

Main window document (unfocused, since Settings had focus):

```
html class:  plumage plumage-title-bar plumage-ribbon plumage-status-bar plumage-vault-badge
body class:  theme-dark mod-windows is-frameless is-hidden-frameless obsidian-app styled-scrollbars
             show-inline-title is-floating-nav auto-full-screen show-ribbon show-view-header
body style:  --zoom-factor: 1; --font-text-size: 16px; --indent-size: 4;
plumage classes on body: none
--plumage-* properties on body: none
--plumage-* properties on html:
  --plumage-plain: #196e63
  --plumage-accent: #24a693
  --plumage-accent-ink: #000000
  --plumage-title-bar-bg: #196e63
  --plumage-title-bar-ink: #ffffff
  --plumage-title-bar-muted: #d1e2e0
  --plumage-title-bar-hover: #14584f
  --plumage-ribbon-bg: #196e63
  --plumage-ribbon-ink: #ffffff
  --plumage-ribbon-muted: #d1e2e0
  --plumage-ribbon-hover: #14584f
  --plumage-status-bar-bg: #196e63
  --plumage-status-bar-ink: #ffffff
  --plumage-status-bar-muted: #d1e2e0
  --plumage-status-bar-hover: #14584f
```

Checks 1 to 3 read the same in the Settings window each time, in light, in dark, with Full plumage and with the Obsidian frame style: an empty html class, and no `plumage` class or `--plumage-*` value.

## Not checked

- Focus was moved by Electron's `focus()` and `blur()`, not by clicking with the mouse. Both fire the same window focus events, which are what Plumage follows.
- In PLU-48 an unfocused main window meant the Work vault's window had focus. Here only test-vault was open, and the window was blurred instead. The captures still matched PLU-48's to the pixel.
- The Settings window with the Native frame style, and with Halo, Ribbon or Custom.
- The Settings window unfocused.
- A second vault open at the same time.
- Themes other than the default, Windows 10, display scaling other than 100%, and Linux.
- Bug 2 (the title row with the Obsidian frame style in the main window) is not part of this fix and was not checked again.
- Obsidian now stores `"frame": "hidden"` in its own `obsidian.json`, where before there was no entry. Hidden is the default, so nothing looks different.
