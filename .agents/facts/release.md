# Release

- Nothing released. First release: 1.0.0. Semver; the tag equals `manifest.json` `version` with no `v`.
- `minAppVersion` `1.13.0`: the settings page uses the declarative settings API added in 1.13.0. Raise it only for a feature that needs it, and record why in `docs/dev/decisions.md`.
- `versions.json`: one line per released version only.
- Assets: `main.js`, `manifest.json`, `styles.css`, attested by `.github/workflows/release.yml` on a pushed tag. Notes come from `CHANGELOG.md`.
- Rehearse a release without publishing: push the commit to the `release-dry-run` branch (`git push -f origin HEAD:release-dry-run`). The workflow runs every step for `manifest.json`'s version, reports version and changelog problems without stopping, and creates no release. Delete the branch afterwards.
- CI and the release workflow print the release files' SHA-256; compare with a local `npm run build` to confirm the build is reproducible.
- Keep the build reproducible: no dates, absolute paths or random ids in the bundle.
- Release testing for 1.0.0 is on macOS only; release notes say so. Windows and Linux are not checked.
