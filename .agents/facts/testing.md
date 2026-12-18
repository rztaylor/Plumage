# Testing

- Default validation: `npm test`, `npm run build`, `node scripts/obsidian-lint.mjs` (installs its tools in a temporary folder).
- Unit tests in `test/*.test.ts` cover `src/core/` only.
- Effects are checked by hand in Obsidian: light and dark, window focused and unfocused, sidebars open and collapsed, a popout window. No test vault exists yet.
- CI: `.github/workflows/ci.yml` runs the default validation.
