# A fresh clone on Windows (PLU-52)

Checked on 2026-12-19, Windows 11, with Git's default settings on Windows. A fresh clone of `main` was compared with a fresh clone of the `PLU-52-windows-clone` branch.

## Versions

| What | Version |
|---|---|
| Windows | Windows 11 Pro 26H2, build 26300.10253 |
| Git | 2.56.1.windows.2. `core.autocrlf=true` and `core.symlinks=false`, both from Git for Windows' own `C:/Program Files/Git/etc/gitconfig` (the installer's defaults) |
| Obsidian | 1.15.1, installer 1.15.1, started with `--force-color-profile=srgb` |
| Node | 24.24.0 on Windows. 24.12.0 for the Linux check |
| Linux check | Ubuntu on WSL 2, Git 2.43.0, `core.autocrlf=false`, symbolic links on. This stands in for macOS, which was not checked |

## Commands

```
git clone --branch main https://github.com/rztaylor/Plumage.git before
git clone --branch PLU-52-windows-clone https://github.com/rztaylor/Plumage.git after
cd after
npm ci
npm test
npm run build
npm run vaults
node scripts/obsidian-lint.mjs
```

Each vault was then opened in Obsidian. Plumage asked for a colour in each, and got Peacock for test-vault and Work, Cardinal for Personal and Canary for Research, as `docs/media/README.md` gives them. Obsidian opened Work and Personal in Restricted mode, with its "Do you trust the author of this vault?" prompt. Plugins were turned on there, as for any vault that comes with plugins.

## Results

| Check | main | Branch |
|---|---|---|
| Line endings after checkout, in `test-vault` and `media-vaults/Work` | 21 files CRLF | All LF. The demo vaults' third-party themes are checked out byte for byte as committed (`-text`) |
| `git status` after opening each vault and letting Obsidian save | `M` on Work's `app.json`, `appearance.json`, `core-plugins.json` and `workspace.json`. The contents are the same; only the line endings changed | Clean. Obsidian rewrote `community-plugins.json` in all four vaults (plugin turned off and on again) and the other `.obsidian` files on reload; no changes |
| Plumage in the media vaults | Not found. `.obsidian/plugins/plumage/manifest.json` is a 28-byte text file holding `../../../../../manifest.json` | Loaded in all four vaults, colouring the window |
| `git add --renormalize .` | | No change to any committed file |
| `npm test` | | 87 of 87 pass, on Windows and Linux |
| `npm run build` | | Passes |
| `node scripts/obsidian-lint.mjs` | | Passes |

The first clean check of the branch found one more change: Obsidian writes `test-vault/.obsidian/app.json` as `{}` with no final newline, and the repository had one. It is now committed as Obsidian writes it, and so are the four `community-plugins.json`, which Obsidian pretty-prints. After that the clone was pulled and checked again: clean.

`media-vaults/*/.obsidian/workspace.json` is committed. It records the open notes, so opening a note changes it on any system. That is not a line ending problem and is left as it was.

### Colours in the screenshots

Read from each capture's pixels, and from the computed styles of the tab row, left ribbon and status bar.

| File | Vault | Colour | Tab row and ribbon pixels |
|---|---|---|---|
| `test-vault-frame.png` | test-vault | Peacock `#0f9d8a` | `#0f9d8a` |
| `work-frame.png` | Work | Peacock `#0f9d8a` | `#0f9d8a` |
| `personal-frame.png` | Personal | Cardinal `#96202f` | `#96202f` |
| `research-frame.png` | Research | Canary `#f2b705` | `#f2b705` |
| `before-main-work-no-plugin.png` | Work, from `main` | none | `#282828`, the theme's grey |

Each was taken with Electron's `capturePage` while the window had focus, at 1000 by 760, dark mode, default theme, Frame look. Read afterwards, with the windows no longer focused, each vault's computed styles gave its faded shade on all three surfaces (for example `rgb(25, 110, 99)` for Peacock), and `<html>` had the classes `plumage plumage-title-bar plumage-ribbon plumage-status-bar plumage-vault-badge`.

### macOS and Linux (`linux-check.log`)

1. A clone of `main`, set up as `docs/media/README.md` used to say: the committed links, plus `main.js` linked by hand into each media vault and all three files linked into test-vault.
2. `git checkout PLU-52-windows-clone` removes the two committed links in each media vault. The links made by hand stay. `git status` is clean.
3. `npm run vaults` makes `main.js`, `manifest.json` and `styles.css` links in every vault. They are the same relative links that were committed (`../../../../../manifest.json`). Running it again changes nothing.
4. A fresh clone of the branch: `npm run vaults` links all four vaults, `git status` is clean and `npm test` passes.
5. Plain files where the links should be, as a stale checkout would leave them, are replaced by links, with no temporary files left over.

### Windows only

- `npm run vaults -- --link` without Developer Mode stops with a message and leaves the copies as they were. A first version deleted `main.js` before failing; that was fixed and checked again.
- `npm run vaults -- --watch` copied `styles.css` into the vaults again after it changed, and once more after it was put back.

## Not checked

- macOS itself. The Linux check covers the links and Git's behaviour, but not Obsidian on macOS.
- Obsidian on Linux. The Linux check covered the files only.
- Windows with Developer Mode on (`--link` making real links).
- A clone with `core.autocrlf=false` on Windows.
- `npm run dev` together with `--watch` in a long session.
- Updating a Windows clone made before `.gitattributes`. CONTRIBUTING says to clone again.
