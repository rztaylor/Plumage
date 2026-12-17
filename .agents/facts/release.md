# Release

- Nothing released. Semver; the tag equals `manifest.json` `version` with no `v`.
- `minAppVersion` `1.13.0` is provisional, matching Patchwork. Decision needed before the first release.
- `versions.json`: one line per released version only.
- Assets: `main.js`, `manifest.json`, `styles.css`, attested by `.github/workflows/release.yml` on a pushed tag. Notes come from `CHANGELOG.md`.
- Keep the build reproducible: no dates, absolute paths or random ids in the bundle.
- Decision needed: GitHub repository name and visibility, and first version number.
