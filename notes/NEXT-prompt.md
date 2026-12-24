# Prompt for the next session

The tunnel test is online and the owner's group is going to play it. **Nothing is planned until the owner says what happened.** Don't start Stage 1.

**Read first:** `CLAUDE.md`, the top entry of `notes/STATUS.md`, `notes/GAME-DIRECTION.md` ("Still open" and "Suggested stages") and `notes/TUNNEL-TEST.md` ("What to watch for").

**State to start from:** check it, don't assume it.
- `gh pr list --repo HKBar1sta/harbour-game --state all`: pull requests 1 (bug fixes) and 2 (`CLAUDE.md` and these files) were both open on 24 December 2026.
- `main` was at `590a929`, the original package. If pull request 1 is merged, check that the live page matches `docs/index.html` on `main`.

**First step:** ask the owner these three questions, if they haven't already answered them:
1. When did you laugh?
2. When did it drag?
3. Did the fourth player have enough to do?

**Then:**
1. Record the answers in `notes/TUNNEL-TEST.md` under "What happened when we played": the date and who sat where, with no names.
2. Suggest changes to `notes/GAME-DIRECTION.md`, and settle its open questions with the owner before any Stage 1 work. Only the owner moves something into "Decided".
3. Raise the open items in `notes/STATUS.md`, including whether the browser tests go in the repo.

**Don't:**
- merge pull requests, or edit `reference/storeys/`
- commit the zip, the private notes file or `reviews/`. They're blocked only in the owner's own copy of the repo, by `.git/info/exclude`, so a new copy has no such block
- put notes or hand-offs in `docs/`, which is the public website
- commit anything personal, or a link to a Claude session

**To test a change to the page** on the owner's computer: `reviews/browser-tests/run.sh docs`. It takes about a minute and needs Firefox as a user Flatpak, which was left installed.
