# Theme check

How Plumage looks with the 20 most downloaded Obsidian themes (PLU-12). Checked on 2026-12-17 with Obsidian 1.15.1 on macOS.

## Result

After the fixes (PLU-14 to PLU-21), checked again on 2026-12-18:

- All 20 themes work. Every look colours what it should, and no text or icon that Plumage colours is below 4.5:1.
- The open note's tab keeps the theme's own colours on all 20 themes. On some themes that tab's own text is below 4.5:1, with or without Plumage.
- Turning Plumage off still puts every theme back as it was.

When first checked, 9 themes worked, 10 had minor issues and 1 (Border) was broken. The tables below keep what was found then, with the ticket that fixed each problem.

## Themes

Download counts come from Obsidian's own [theme list](https://raw.githubusercontent.com/obsidianmd/obsidian-releases/HEAD/community-css-themes.json) and [download figures](https://releases.obsidian.md/stats/theme), taken on 2026-12-17.

- **Works:** every look colours what it should, and text and icons on coloured parts are readable.

| # | Theme | Downloads | Version | Modes | Verdict | What went wrong, now fixed |
|---|---|---|---|---|---|---|
| 1 | Minimal | 2,835,490 | 9.1.4 | Dark, light | Works | |
| 2 | Things | 1,417,594 | 2.2.6 | Dark, light | Works | |
| 3 | AnuPpuccin | 1,311,411 | 1.5.1 | Dark, light | Works | |
| 4 | Blue Topaz | 1,089,123 | 2026120101.0.2 | Dark, light | Works | sidebar buttons, and file names and search hint in coloured sidebars (PLU-17, PLU-19). Open tab's title in dark (PLU-15). Links keep the theme's blue (PLU-21) |
| 5 | Obsidian Nord | 773,700 | 0.2.0 | Dark, light | Works | open tab's title turns red (PLU-15) |
| 6 | Atom | 583,183 | None given | Dark, light | Works | note names in search results and backlinks, in coloured sidebars (PLU-17) |
| 7 | Wasp | 539,136 | 1.0.9 | Dark, light | Works | |
| 8 | Typewriter | 483,417 | 2.3.4 | Dark, light | Works | |
| 9 | ITS Theme | 469,090 | 1.4.35 | Dark, light | Works | sidebar tab icons, and file names in coloured sidebars (PLU-17). Boxes behind backlinks headings stay uncoloured (PLU-19) |
| 10 | Willemstad | 400,179 | 1.11.1 | Dark, light | Works | open tab's title disappears into the title bar (PLU-16) |
| 11 | Obsidian gruvbox | 394,615 | 0.2.1 | Dark, light | Works | open tab's title turns red (PLU-15). Links slightly faint in dark (PLU-21) |
| 12 | Catppuccin | 372,932 | 0.4.52 | Dark, light | Works | icons of the selected sidebar tab and of buttons that are on (PLU-17) |
| 13 | Shimmering Focus | 366,060 | 5.88.0 | Dark, light | Works | file names in solid sidebars, slightly (PLU-19) |
| 14 | Prism | 344,985 | 3.8.0 | Dark, light | Works | open tab's title turns black in dark (PLU-15) |
| 15 | Border | 333,850 | 1.13.10 | Dark, light | Works | title bar and sidebars not coloured (PLU-14). Selected file's name in solid sidebars (PLU-17) |
| 16 | Tokyo Night | 329,251 | 1.1.8 | Dark, light | Works | |
| 17 | Dracula for Obsidian | 310,852 | None given | Dark | Works | |
| 18 | Everforest | 252,946 | None given | Dark, light | Works | |
| 19 | GitHub Theme | 242,188 | 1.1.7 | Dark, light | Works | |
| 20 | Cybertron | 211,450 | 2.3.0 | Dark | Works | file rows show as dark boxes in coloured sidebars (PLU-19) |

Obsidianite (583,842), Primary (391,830) and Sanctum (298,366) have enough downloads to be here, but are no longer in Obsidian's theme list.

## Problems, by cause

| Ticket | Problem | Looks | Themes | Worst contrast, before the fix |
|---|---|---|---|---|
| PLU-14 | The theme forces its own background, and blends the bars with it in dark | All but Halo | Border | 1:1 |
| PLU-15 | The open note's tab title keeps the colour for a tab in use | Frame, Full | Default and 14 themes; hard to read on Blue Topaz, Nord, gruvbox and Prism | 1.29:1 |
| PLU-16 | The open note's tab has no background, so the title bar shows through | Frame, Full | Willemstad | 1.08:1 |
| PLU-17 | The theme sets the colour of some text and icons itself | Frame, Full, Custom | Blue Topaz, Atom, ITS Theme, Catppuccin | 1:1 |
| PLU-18 | Matched words change colour but their highlight does not | Full, Custom | Default and 11 themes | 1.31:1 |
| PLU-19 | The theme sets backgrounds inside the sidebars | Full, Custom | Blue Topaz, ITS Theme, Shimmering Focus, Cybertron | 1.03:1 |
| PLU-20 | A solid vault name takes the sidebar's shade | Custom | All, default included | |
| PLU-21 | Links miss the vault colour, or are faint on the line being edited | Full, Custom | Blue Topaz, gruvbox | 3.09:1 |

Some themes have text below 4.5:1 without Plumage, and that is not listed. Where Plumage makes it worse, it is.

## Should the approach change?

Painting the parts directly works, so keep it. It holds on 19 of 20 themes, and all five looks stay.

Two changes were made after this check:

1. **Text and icon colours are set directly too** (PLU-17, PLU-19). Inside a coloured part, each kind of element takes Plumage's colours, so a theme that colours an element itself no longer leaves it unreadable.
2. **Plumage's colours are forced over the theme's** (PLU-14). Decided on 2026-12-18: see `decisions.md`.

## How it was checked

- Each theme in each mode, with Plumage off and then with Frame, Ribbon, Halo, Full plumage and Custom with every part on and solid sidebars, and Frame with both sidebars closed. Themes were switched without reloading.
- Contrast of text and icons on coloured parts, in every sidebar tab and a popout window, with Canary `#f2b705` and Martin `#2c3f8c`, focused and unfocused. The target is 4.5:1. Failures were measured a second time, more slowly, and compared with Plumage off.
- Screenshots with Peacock `#0f9d8a`, with the pixels compared against the colour each part should have. This is how Border's blending was found: the styles alone look correct.
- Turning off: the styles of every element in the main window compared with before.
- After the fixes: contrast again on all 20 themes in light and dark, with the same looks, colours and focus; the open note's tab title compared with Plumage off; links while editing and in Reading view on Blue Topaz.

## Not checked

- Windows and Linux, phones and tablets, and Obsidian versions other than 1.15.1.
- Theme options, including those set with the Style Settings plugin. Prism shows a message asking for that plugin, and was checked without it.
- The other 22 presets on each theme, and text while the pointer is over it.
- More than one open note, stacked tabs and translucent windows. Shimmering Focus hides its tab bar when one note is open, so its tabs were not seen.
- Links in Reading view, and Plumage's settings page and colour selector in these themes.
- Atom, Dracula and Everforest give no version. They use Obsidian's older theme format, so a small manifest was added by hand to load them.
