# Release

- Released: 1.0.0, 1.0.1 and 1.0.2 on 2026-12-18 (Obsidian 1.13.0 and later, desktop). The directory scans each version once, so a fix needs a new version, never a retag of one already scanned. 1.0.1 was the first to pass its check; 1.0.2 removed Copy colour so the review no longer discloses clipboard use. Semver; the tag equals `manifest.json` `version` with no `v`.
- Community directory: listed at https://community.obsidian.md/plugins/plumage since 2026-12-18 (PLU-30). Scorecard for 1.0.2: Health Excellent; Review Satisfactory, with the attestation, network, dependency and obfuscation checks passed and `main.js` reproduced byte for byte. Its 24 warnings are all "Avoid !important" in `styles.css`; that is deliberate, so Plumage's colour wins over any theme, and is kept unless the user decides otherwise. What the listing says is in `docs/dev/listing.md`.
- After each release: download the three files, `gh attestation verify <file> --repo rztaylor/Plumage`, compare `main.js` with a local build of the tag, and install into a clean vault.
- `minAppVersion` `1.13.0`: the settings page uses the declarative settings API added in 1.13.0. Raise it only for a feature that needs it, and record why in `docs/dev/decisions.md`.
- `versions.json`: one line per released version only.
- Assets: `main.js`, `manifest.json`, `styles.css`, attested by `.github/workflows/release.yml` on a pushed tag. Notes come from `CHANGELOG.md`.
- The release workflow has two jobs. `check` runs the tests and lint with read-only permissions. `release` needs it, and alone can sign and publish; it runs only the project's scripts, `npm ci` and the build. Never add lint, or any tool that is not in the root `package-lock.json`, to `release`. Actions are pinned to a commit in both workflows; Dependabot moves the pins.
- Rehearse a release without publishing: push the commit to the `release-dry-run` branch (`git push -f origin HEAD:release-dry-run`). The workflow runs every step for `manifest.json`'s version, reports version and changelog problems without stopping, and creates no release. Delete the branch afterwards.
- CI and the release workflow print the release files' SHA-256; compare with a local `npm run build` to confirm the build is reproducible.
- Keep the build reproducible: no dates, absolute paths or random ids in the bundle.
- Release testing for 1.0.0 was on macOS only; the release notes say so. Windows and Linux are not checked.
