# Prompt for the next session

**The task:** work out with the owner how to take the game towards cooperative chaos, with limited communication and exploration. The first play went well but was "too easy (even on hard mode)", and the owner called that a clear "go" signal for this direction. **Plan first; build nothing until the owner has picked a stage.** The shape isn't settled, so interview the owner with multiple-choice questions, 2 or 3 at a time, then write `notes/SPEC.md` (not `docs/`, which is the public website).

**Read first:** `CLAUDE.md`; `notes/GAME-DIRECTION.md` ("Direction after the first play", "Decided", "Still open"); the top entry of `notes/STATUS.md`; `notes/TUNNEL-TEST.md` ("What happened when we played").

**State to start from:** check it, don't assume it.
- `gh pr list --repo HKBar1sta/harbour-game --state all`: pull requests 1 and 2 were merged on 24 December 2026. Pull request 3 (`stage-0-polish`: new look, two clamps, story, tunnel drawing) was waiting for the owner to play and merge it.
- If it's merged, check that the live page matches `docs/index.html` on `main` and that the font loads.
- The friends played the version before pull request 3.

**First steps**
1. Ask what's still unknown from the play: when did people laugh, when did it drag, did the fourth player have enough to do? If they've played pull request 3 too: did the two clamps make them count down out loud?
2. Look up "Big Walk", the game the owner compared this to. It hasn't been looked up yet. Say what you found and where, then ask which parts of it the owner means.
3. Point out where the new direction meets what's decided, and let the owner choose: calm weekends against chaos during the tunnel job; messages limited only on weekdays and only between shores; no exploring in the plan so far; "Free digging, island conquest" cut from the first version.
4. Put two routes to the owner: a quick chaos round in the tunnel test, to find out what makes people laugh, or straight on to the first-person stage. Recommend one.

**Waiting, smaller**
- "Continue to work on flaws": the flaws and the design reviews not yet run are in the top entry of `notes/STATUS.md`. Ask whether they're still worth doing if the tunnel test is about to change.
- The open items in both 24 December entries of `notes/STATUS.md`, including whether the browser tests go in the repo.

**Don't:**
- merge pull requests unless the owner says so for that one, or edit `reference/storeys/`
- move anything into "Decided" without the owner's word
- commit the zip, the private notes file or `reviews/`. They're blocked only in the owner's own copy of the repo, by `.git/info/exclude`, so a new copy has no such block
- put notes or hand-offs in `docs/`
- commit anything personal, or a link to a Claude session

**To test a change to the page** on the owner's computer: `reviews/browser-tests/run.sh docs`. It takes about two minutes, one run at a time, and needs Firefox as a user Flatpak. If Trivalent alone reports "timed out", look at `blurs` in its `selftest.json`: it sometimes loses focus by itself, which pauses the game.
