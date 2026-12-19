# Windows taskbar colour spike (PLU-9)

**Answer: YES.** A plugin can show the vault's colour on its Windows taskbar button, as a small coloured badge set with `setOverlayIcon`, but only when Windows' "Show badges on taskbar apps" setting is on.

This was a spike. Plumage's code was not changed. Every call was made by hand in Obsidian's developer console.

## Versions

- Windows 11 Pro 26H2, build 26300.10253. Two 2560×1440 screens at 100% scaling.
- Obsidian 1.15.1, installer 1.15.1. Electron 43.8.9 (`process.versions.electron`), Chromium 150.
- Plumage 1.1.0 from `main`.
- Vaults: `test-vault` (Peacock, `#0f9d8a`) and `media-vaults/Work` (Flamingo, `#e64c88`), both open.
- Obsidian was started with `--force-color-profile=srgb`, so screenshots show exact colours on this wide-gamut screen.

## Best method: an overlay badge

Draw a dot in the vault's colour on a canvas and give it to the window as its overlay icon. The second argument is the text Windows reads out for the badge.

```js
const { remote } = require("electron");
const win = remote.getCurrentWindow();

const canvas = document.createElement("canvas");
canvas.width = canvas.height = 32;
const g = canvas.getContext("2d");
g.beginPath();
g.arc(16, 16, 14, 0, Math.PI * 2);
g.fillStyle = color;          // the vault's colour
g.fill();
g.lineWidth = 3;
g.strokeStyle = "#ffffff";    // a white ring keeps the dot visible on any taskbar
g.stroke();

win.setOverlayIcon(remote.nativeImage.createFromDataURL(canvas.toDataURL()), `${vaultName} vault colour`);

// On unload, and when Plumage is turned off:
win.setOverlayIcon(null, "");
```

- `setOverlayIcon` is a public Electron API, Windows only.
- Reaching it is not public. `require("electron").remote` is Electron's old `remote` module. Obsidian still exposes it, but neither Obsidian's plugin API nor Electron promises it will stay.
- Each popout window has its own taskbar button and needs its own call.
- A real version would set the badge again when the colour changes, and after Explorer restarts (see the table). How to notice an Explorer restart was not tried; setting the badge again when the window gains focus would be one way.

## Other methods tried

- **`win.setIcon(image)`** replaces the icon on the taskbar button itself, with a coloured square and the vault's initial. It shows only when buttons are not combined. With "Combine taskbar buttons" set to Always, the group keeps Obsidian's icon. It also hides Obsidian's logo, which makes Obsidian harder to find on the taskbar. Not recommended.
- **`win.setAppDetails({ appId })`** with an app ID per vault (`md.obsidian.plumage.<vault id>`) gives each vault its own taskbar group, even with Always. The group moved to the end of the taskbar. Setting the app ID back to `md.obsidian` (Obsidian's own, read from its Start menu shortcut) put the window back in Obsidian's group. It changes which app Windows thinks the window belongs to, so it is too risky to ship (see Risks).

## Risks

- **Private API.** The badge depends on `require("electron").remote`. If Obsidian drops it, the badge stops working. Calls should be wrapped so a failure does nothing.
- **Community review.** A plugin that calls `require("electron")` is likely to be questioned in the directory's review and scan. This was not checked.
- **Taskbar settings.** With "Show badges on taskbar apps" off, nothing shows. This machine had it off. With "Combine taskbar buttons" set to Always, both vaults share one button, and it shows only the badge set last, not the focused window's. With When full or Never, each window's button shows its own badge.
- **Lost on Explorer restart.** Badges disappear when Explorer restarts, and must be set again.
- **Outlives a reload.** A badge stays after a page reload (Ctrl+R), so Plumage must clear it on unload, or a stale badge stays until Obsidian quits.
- **Windows 10 vs 11.** Only Windows 11 was checked. Windows 10 has overlay icons too, but nothing was tried there.
- **Accessibility.** The badge is a small dot that carries colour only. The description string gives screen readers a name. The white ring keeps it visible on light and dark taskbars.
- **App ID (`setAppDetails`).** Changing it moves the window out of Obsidian's group, and can separate it from a pinned Obsidian, its jump list and its recent files. It must be put back by hand, and a crash before that leaves Windows with a stray app ID. Nothing here is irreversible: quitting Obsidian ends both the badge and the changed app ID.

## Tests

Screenshots: `*-screen.jpg` is the whole screen (half size, other taskbar buttons blanked); `*-taskbar.png` is the Obsidian buttons at 3×.

| Test | Combine | Mode | Result | Screenshots |
| --- | --- | --- | --- | --- |
| Overlay, "Show badges" off | Always | Dark | No badge | `overlay-always-dark-badges-setting-off-taskbar.png` |
| Overlay, both vaults | Always | Dark | One badge on the group: the one set last | `overlay-always-dark-*` |
| Overlay, focus each vault | Always | Dark | Badge does not follow focus | `overlay-always-dark-testvault-focused-taskbar.png`, `overlay-always-dark-work-focused-taskbar.png` |
| Overlay, both vaults | Always | Light | One badge, set last | `overlay-always-light-*` |
| Overlay, both vaults | When full | Dark, light | Each button has its own badge | `overlay-whenfull-*` |
| Overlay, both vaults | Never | Dark, light | Each button has its own badge | `overlay-never-dark-screen.jpg`, `overlay-never-dark-taskbar.png`, `overlay-never-light-*` |
| Minimise, restore | Never | Dark | Badge stays | `overlay-never-dark-testvault-minimised-taskbar.png`, `overlay-never-dark-testvault-restored-taskbar.png` |
| Focus the other vault | Never | Dark | Both badges stay | `overlay-never-dark-work-focused-taskbar.png` |
| Reload (Ctrl+R) | Never | Dark | Badge stays | `overlay-never-dark-testvault-after-reload-taskbar.png` |
| Popout window | Never | Dark | Own button, no badge until set on it | `overlay-never-dark-popout-*` |
| Clear with `setOverlayIcon(null, "")` | Never | Dark | Badge gone, the other vault's stays | `overlay-never-dark-testvault-cleared-taskbar.png` |
| Restart Explorer | Never | Dark | Badges gone; setting them again works | `overlay-never-dark-*-explorer-restart-taskbar.png` |
| Quit and reopen Obsidian | Never | Dark | No badges left | `overlay-never-dark-after-quit-reopen-taskbar.png` |
| `setIcon` | Never | Dark | Button shows the new icon | `seticon-never-dark-*` |
| `setIcon` | Always | Dark | Group keeps Obsidian's icon | `seticon-always-dark-not-shown-taskbar.png` |
| `setAppDetails`, one vault | Never | Dark | Own group at the end of the taskbar | `appid-never-dark-own-group-taskbar.png` |
| `setAppDetails`, both vaults, with badges | Always | Dark, light | Two groups, each with its own badge | `appid-always-*` |
| `setAppDetails` back to `md.obsidian` | Never, Always | Dark | Window back in Obsidian's group | not captured |

## Not checked

- Windows 10.
- A pinned Obsidian. It was not pinned on this machine, so the effect of `setAppDetails` on a pinned button was not seen.
- The jump list and recent vaults after `setAppDetails`. Opening the jump list needs a right-click on the taskbar, which was not available.
- Alt+Tab, Task View and the title bar icon after `setIcon`.
- Taskbar on another edge of the screen, small taskbar icons, and a taskbar on the second screen.
- Display scaling other than 100%.
- High contrast themes.
- A screen reader reading the badge's description.
- Running the badge from inside Plumage, with its unload and setting changes.
- The community directory's scan of a build that calls `require("electron")`.

Windows settings changed for the tests were put back: badges off, combine Always, dark mode.
