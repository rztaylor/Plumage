# Themes

Plumage works with the default theme and with community themes. It has been checked with the 20 most downloaded ones.

## Plumage's colour wins

On every part of the window that Plumage colours, its background and its text replace the theme's. A theme cannot keep its own colour there.

This is on purpose. A part that took the vault colour but kept the theme's text could be unreadable, and a part the theme refused to give up would leave the window half coloured.

Parts that Plumage does not colour are left exactly as the theme made them. So is the tab of the open note, which keeps the theme's colours so it joins the note below it.

## If you prefer the theme's look somewhere

- **For one part of the window:** choose the **Custom** look in [settings](settings.md) and switch that part off. The theme then draws it as usual.
- **For a whole vault:** turn off **Colour this vault**. Your colour is kept for later.

Plumage never changes your theme or its settings. Turning it off puts the window back as it was.

## CSS snippets

A snippet of your own cannot restyle a part that Plumage has coloured, unless its rule uses `!important` and a longer selector than Plumage's. Switching the part off in **Custom** is simpler.
