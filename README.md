# Plumage

An Obsidian plugin that gives each vault its own colour, so you can tell your windows apart even when they share a theme. Inspired by [Peacock](https://github.com/johnpapa/vscode-peacock) for VS Code.

**Status: in development, not released yet.** Choosing a colour and a look works; see the guides to [settings](docs/user/settings.md), [commands](docs/user/commands.md) and [themes](docs/user/themes.md).

## Themes

Checked with the default theme and the 20 most downloaded community themes. Frame, the default look, colours the window on all of them. Plumage's colours replace the theme's on the parts it colours. Some themes have text or icons that are hard to read with some colours. The [theme check](docs/dev/theme-check.md) lists them.

## Development

Needs Node.js 24 or later.

```bash
npm ci
npm test
npm run build
```

Licence: [MIT](LICENSE).
