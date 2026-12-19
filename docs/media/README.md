# Media

Pictures of Plumage for the README and the community directory listing. All are real captures of the current build, retaken when the plugin changes.

## How they are made

- **Vaults:** `media-vaults/Work`, `Personal` and `Research`, with made-up notes. Before the first capture, link the plugin into each, as in `test-vault`: in `<vault>/.obsidian/plugins/plumage/`, links to the repository's `main.js`, `manifest.json` and `styles.css`. Then `npm run build` and open each folder as a vault.
- **Colours:** Work is Peacock (`#0f9d8a`), Personal is Cardinal (`#96202f`), Research is Canary (`#f2b705`). The Frame look unless the table says otherwise.
- **Window:** 1000 by 760 at 2x (a Retina display), captured with Electron's `capturePage` through the `obsidian` command line, for example `obsidian vault=Work eval code="…"`. That capture leaves out the macOS window buttons, so each page draws them in its own styles.
- **Fading:** "Fade when the window is not in use" is turned off while capturing, so each window looks as it does in use, then turned back on. Only the custom parts capture shows the setting, and it shows it on.
- **Files:** scaled to 1400 wide, JPEG at quality 86, progressive, with libjpeg-turbo's `cjpeg`, which writes no metadata. Each is under 300 KB.
- **Composites:** `node scripts/render-media.mjs` renders the listing slides from `listing/slides.html`, then the hero from `hero.html`, which lays out the pictures and words of slides 1 and 2 in three columns.

## Captures

In `listing/captures/`. Default theme unless the table says otherwise.

| File | Shows | Vault and setup | Mode |
|---|---|---|---|
| `work-frame-dark.jpg` | Frame, the default look | Work, Q1 planning | Dark |
| `personal-frame-dark.jpg` | Frame | Personal, Garden plan | Dark |
| `research-frame-dark.jpg` | Frame | Research, Structural colour in feathers | Dark |
| `work-halo-dark.jpg` | Halo look | Work | Dark |
| `work-ribbon-dark.jpg` | Ribbon look | Work | Dark |
| `work-full-dark.jpg` | Full plumage look | Work | Dark |
| `work-prompt-light.jpg` | The "Choose a colour for this vault" prompt on first open | Work, no colour yet | Light |
| `work-prompt-dark.jpg` | The same prompt | Work, no colour yet | Dark |
| `work-selector-dark.jpg` | The colour selector, with `#6a4cff` (not a preset) being tried in the window behind | Work | Dark |
| `settings-title-dark.jpg` | Settings cut to the Window title section, Order of names set to Vault - Page. README only, on no slide | `test-vault`'s settings window at twice the size, cropped; the choice is for every vault, so put it back to the default afterwards | Dark |
| `settings-colour-dark.jpg` | Settings: colour, presets and two saved colours (`#6a4cff`, `#e0a458`) | Work's settings window | Dark |
| `work-halo-oriole-dark.jpg` | Halo look in Oriole (`#ec7416`) | Work | Dark |
| `work-ribbon-kingfisher-dark.jpg` | Ribbon look in Kingfisher (`#1296d4`) | Work | Dark |
| `work-frame-starling-dark.jpg` | Frame look in Starling (`#7448e0`) | Work | Dark |
| `work-full-quetzal-dark.jpg` | Full plumage look in Quetzal (`#14804a`) | Work | Dark |
| `work-custom-flamingo-dark.jpg` | The custom mix below, in Flamingo (`#e64c88`) | Work, Custom look | Dark |
| `settings-looks-parts-dark.jpg` | Settings cut to the Look and Parts sections, for that mix | Work's settings window, cropped | Dark |
| `settings-parts-dark.jpg` | Settings: looks and the custom parts cards | Work, Custom look: glowing edge, solid title bar, ribbon and status bar, tinted left sidebar, badge, links | Dark |
| `work-border-dark.jpg` | Frame over a community theme | Work, Border theme | Dark |
| `personal-minimal-dark.jpg` | Frame over a community theme | Personal, Minimal theme | Dark |
| `research-things-dark.jpg` | Frame over a community theme | Research, Things theme | Dark |
| `personal-on-light.jpg` | Colours on | Personal | Light |
| `personal-off-light.jpg` | The same window with "Colour this vault" off | Personal | Light |

## Composites

| File | Shows | Made from |
|---|---|---|
| `hero.jpg` | The README's hero, 1800 by 600, in three columns: three vaults each in its own colour; one headline joining slides 1 and 2, with the 24 presets; the four looks | `hero.html`, from the three `*-frame-dark.jpg` and the four look captures of slide 2 |

Not checked: Linux. These media were captured on macOS. Windows is checked separately, in `docs/dev/evidence/windows-check/` (PLU-48).

## Listing slides

`listing/slides.html`, rendered to `listing/slide-1.png` to `slide-5.png` (1200 by 800, the size Obsidian asks for desktop images, up to five) by `node scripts/render-media.mjs`. Open the HTML in a browser to see them all, shrunk to fit the window; `?slide=3` shows one at full size.

| Slide | Headline | Captures |
|---|---|---|
| 1 | Every vault in its own colour | The three `*-frame-dark.jpg`, and the 24 presets drawn as swatches |
| 2 | From a faint halo to full plumage | `work-halo-oriole`, `work-ribbon-kingfisher`, `work-frame-starling`, `work-full-quetzal` |
| 3 | Or mix your own | `work-custom-flamingo`, `settings-looks-parts` |
| 4 | Your colour, over any theme | `work-border`, `personal-minimal`, `research-things` |
| 5 | Turn it off, nothing has changed | `personal-off-light.jpg`, `personal-on-light.jpg` |

The tile on slide 1 and the hero is the listing icon: the Lucide feather on purple (PLU-27, `docs/dev/listing.md`).
