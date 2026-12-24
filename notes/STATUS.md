# Status

Newest entry first. This file is public: nothing personal goes in it.

## 24 December 2026: Stage 0, the tunnel test is online

**Asked:** "Get the tunnel test in docs/index.html safely online", for Stage 0 only: "Don't redesign it. Fix only real bugs". Then `/init`, to improve `CLAUDE.md`.

**Done**
- Repo created and GitHub Pages turned on, serving `main` and `/docs`: https://hkbar1sta.github.io/harbour-game/. The live page was identical to `docs/index.html` on `main` when checked.
- Pull request 1 (`stage-0-fixes`): three keyboard bugs fixed in `docs/index.html`, and the test results added to `notes/TUNNEL-TEST.md`. **Not merged, so the live site still has the bugs.**
- Pull request 2 (`update-claude-md`): commands and a code overview in `CLAUDE.md`, plus these hand-off files. Not merged.

**Decided by the owner**
- Public repo, named `harbour-game`: "Yes, as harbour-game (Recommended)".
- "Don't start Stage 1. My friends and I will play the test first, and what happens may change the plan."

**Checked, on the pull request 1 version**
- Firefox 162: 44 of 44 checks. WebKitGTK 2.54: 43 of 43. Trivalent (Chromium 159): 26 of 26, with simulated key presses only. All include W, A, Up, Left and Space held at once, and a full winning round.
- The live site was opened in Firefox and a round started.
- Codex reviewed the code twice. No High or Medium finding is open except the AZERTY one below.

**Not checked:** Google Chrome itself, Safari on a Mac (sound especially), a real laptop keyboard, Space or Enter on a selected button in Firefox, and real people.

**Open**
- The owner merges, or doesn't merge, pull requests 1 and 2.
- On AZERTY (French) keyboards the W and A labels don't match the keys. Left unfixed unless one of the players uses one.
- A 13th section laid in one sitting adds no light, though the message says it does. Left, because this is a throwaway test.
- Should the browser tests go in the repo? They're on the owner's computer only, in `reviews/browser-tests/`, and hold details of that computer that must come out first. Recommended before Stage 1.
- `CLAUDE.md` publicly says the owner isn't a programmer and which browser they use. The owner hasn't said whether to change that.
