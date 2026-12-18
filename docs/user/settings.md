# Settings

Open Obsidian's settings and choose **Plumage**. Changes show at once, and belong to this vault only.

## Colour

- **Colour this vault:** turn it off to go back to the plain theme. Your colour is kept, and choosing a colour turns it on again.
- **Random colours come from:** what **Random** picks from: any colour (the default), the presets, or your saved colours. Use the star to save randomly generated or manually entered colours that you like, then choose **Saved colours** to pick only from those. With none saved, the presets are used.
- **Vault colour:** type a hex colour and press Enter, press the round button to open the colour selector, or press **Random**. The star keeps the colour in your saved colours.
- **Presets:** 24 colours named after birds.
- **Saved colours:** colours you kept with the star. Press × to remove one.

### The colour selector

Drag in the large area, move the sliders, or type RGB, HSV or hex values. Everything stays in step, and the window shows the colour as you go. The pipette picks a colour from anywhere on the screen.

**Done** keeps the colour. **Cancel** or Escape goes back to the one you had.

By keyboard, Tab moves between controls and the arrow keys change a value. Hold Shift in a number field to move by 10.

## Look

| Look | What it colours |
|---|---|
| Ribbon | The ribbon, and a badge beside the vault's name |
| Halo | A glowing line round the window, and the badge |
| Frame | The title bar, ribbon, status bar and badge |
| Full plumage | Nearly everything, with softer sidebars |
| Custom | Your own mix |

If the parts a look colours are hidden, a note under the looks says so.

## Parts of the window

Change any part and the look becomes **Custom**. This starts from the look you were using and replaces your previous custom mix.

## Adjustments

- **Shade of the ribbon, sidebars and status bar:** sets them apart from the title bar. Shown only while a sidebar is coloured.
- **Fade when the window is not in use:** softens the colours while you work in another window.

## New vaults

When Plumage opens in a vault with no colour, it picks a random one and tells you which. **When this vault has no colour** changes that to asking you, or doing nothing.

Settings belong to one vault, so a new vault starts with a random colour whatever you chose elsewhere. To use your own choice, copy `.obsidian/plugins/plumage/data.json` into the new vault and delete its `color` line.

Plumage never changes your notes, your theme or Obsidian's own settings.
