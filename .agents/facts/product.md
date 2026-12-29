# Product

- Name: Plumage. Plugin id `plumage`; permanent, since 1.0.0 is released. Not used in the community plugin list on 2026-12-17.
- Shape: Obsidian community plugin, desktop only. Licence MIT.
- Audience: people with several vaults open at once, often on the same theme.
- Must do: assign a preset, chosen or random colour to a vault; colour a user-selected set of UI elements, from subtle to strong; optionally vary the colour per element; optionally assign a colour automatically to a vault without one.
- Closest existing plugin: Vanity Windows (`vanity-windows`): eight fixed themes, title bar only, no custom colour, every vault starts on the same one (checked in its source, 2026-12-17).

## Direction

Released: 1.0.x and 1.1.x, desktop only, checked on macOS and Windows 11 (see `.agents/facts/release.md`). Listed in the community directory since 2026-12-18 (PLU-30). Built as the spec describes: presets, saved and random colours, the colour selector, the looks Halo, Ribbon, Frame (the default) and Full plumage, and a custom mix. Spec: `docs/dev/specs/Specification.md`.

Built for 1.1.0 (PLU-32): random colours avoid the colours of other vaults on the same computer, and saved colours are shared between them. Also for 1.1.0 (PLU-42): an option to put the vault's name first in window titles, an extra that stays off the listing's slides.

Checked on Windows 11 (PLU-48): works with every frame style. The Obsidian frame style's title row stayed grey until PLU-50 fixed it; on macOS that fix was checked only with the default Hidden frame style, which it leaves unchanged, not with the Obsidian frame style. Next: checking Linux. Phones and tablets come later, after a check on a real device.
