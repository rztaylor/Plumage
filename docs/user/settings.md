# Settings

Open Obsidian's settings and choose **Plumage**. Changes show at once, and belong to this vault only, except the saved colours and the order of names in window titles, which every vault on this computer shares.

## Window title

- **Order of names:** the order of the names in each window's title, for every vault on this computer that has Plumage. Choose it in one vault and the others follow at once, open or not. Obsidian's own is **Page - Vault - Version**, such as "Q4 roadmap - Work - Obsidian 1.15.1", and that is the default, which leaves titles alone. **Vault - Page - Version** puts the vault first. **Vault - Page** and **Page - Vault** also leave out Obsidian's version.

Window menus, the Dock and window switchers list each window by its title and cut a long one short, so putting the vault first keeps it in view. On macOS the title does not show in the window itself. The change covers the main window and popout windows, follows you as you switch notes, and works whether or not the vault is coloured. Obsidian's separate Settings window keeps its own title. If another plugin has rewritten a title, Plumage leaves that title alone. Choosing the default gives back Obsidian's titles exactly, in every vault; turning Plumage off does so for that vault. A vault without Plumage keeps Obsidian's titles.

## Colour

- **Colour this vault:** turn it off to go back to the plain theme. Your colour is kept, and choosing a colour turns it on again.
- **Random colours come from:** what **Random** picks from. **Any colour** is the default. **Presets & Saved** keeps to the presets and the colours you saved. Either way, Random keeps clear of the colours your other vaults use, so two vaults do not end up looking alike. The colour a vault gets automatically when it has none does the same. A colour counts as taken when it looks much the same: a light blue and a navy are different, two mid blues are not. Once your vaults have used up every clearly different colour, Random picks the one furthest from them all. A vault that has not been opened for six months is forgotten, so its colour is free again.
- **Vault colour:** choose a preset or saved colour below, click the colour to open the colour selector and pick your own, or press **Random**. The star saves a colour of your own; it is greyed out for a preset or a colour that is already saved. A preset or saved colour that is in use has a border.
- **Presets:** 24 colours named after birds.
- **Saved colours:** colours you kept with the star. Press × to remove one. Every vault on this computer shows the same list: save or remove a colour in one vault and the others follow at once. The first time a vault opens with Plumage 1.1.0 or later, the colours it had saved join the list.

Only vaults on this computer, in the same copy of Obsidian, see each other. The [README](https://github.com/rztaylor/Plumage/blob/main/README.md#what-plumage-stores-on-this-computer) says what is stored for this.

### The colour selector

Drag in the large area, move the bars, or type RGB, HSV or hex values. The **HSV / RGB** switch chooses which three bars you get. Everything stays in step, and the window shows the colour as you go. The pipette picks a colour from anywhere on the screen.

**Done** keeps the colour. **Cancel** or Escape goes back to the one you had.

By keyboard, Tab moves between controls and the arrow keys change a value. Hold Shift in a number field to move by 10.

## Look

| Look | What it colours |
|---|---|
| Halo | A glowing line round the window, and the badge |
| Ribbon | The ribbon, and a badge beside the vault's name |
| Frame | The title bar, ribbon, status bar and badge |
| Full plumage | Nearly everything, with softer sidebars |
| Custom | Your own mix |

If the parts a look colours are hidden, a note under the looks says so.

On Windows, Obsidian offers three window frame styles (Appearance, Window frame style). With Hidden, the default, and Obsidian frame, the title bar takes the vault's colour. With Native frame, Windows draws the title bar itself, so it keeps the Windows colour; the parts below it are still coloured.

## Parts of the window

Shown only while the look is **Custom**. Choose **Custom** to get your own mix, which starts as Frame. The other looks are fixed.

Each part has a card with a small picture of the window showing that part alone. Click a card to step to its next choice, such as Off, Tint, Solid. The dots under the name show how many choices the part has and which one is in use, and a card with a border is switched on. A part that is off is drawn in grey, so you can still see which part the card is for.

## Adjustments

- **Shade of the ribbon, sidebars and status bar:** sets them apart from the title bar. Shown only while a sidebar is coloured.
- **Fade when the window is not in use:** softens the colours while you work in another window.

## New vaults

When Plumage opens in a vault with no colour, it asks you to choose one. **When this vault has no colour** changes that to picking a random colour and telling you which, or doing nothing.

Settings belong to one vault, so a new vault asks whatever you chose elsewhere. To use your own choice, copy `.obsidian/plugins/plumage/data.json` into the new vault and delete its `color` line.

Plumage never changes your notes, your theme or Obsidian's own settings.
