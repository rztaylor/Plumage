# Git

- Remote: `rztaylor/Plumage` on GitHub, public. Default branch `main`; never commit or push to it directly.
- GitHub enforces this with the repository ruleset "Protect main" (PLU-61): changes reach `main` only through a pull request whose `test` check (the job in `ci.yml`) passes; force pushes and deleting `main` are blocked; nobody is exempt, the owner included. No approval is needed, as there is one maintainer, and a branch need not be up to date with `main`. If the `test` job is renamed, change the ruleset too, or no pull request can merge. Tags and other branches, `release-dry-run` included, are not covered.
- Every ticket gets its own branch and pull request. When its work is finished, commit, push and open the pull request without asking again. The user merges.
- Keep the board in step: set the ticket's `branch` and `pr` fields, then move it to review.
- No AI attribution or co-author lines in commits, pull requests, docs or anything else written for the project.
- The repository is public: check commits for private details before pushing.
- Feature branches named for the ticket (`PLU-12-edge-glow`); pull request titles start with the ticket id.
- Never commit `main.js`, `node_modules`, `data.json` or vault `workspace*.json`.
