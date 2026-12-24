# Status

Newest entry first. This file is public: nothing personal goes in it.

## 24 December 2026: planned the island trip

**Asked:** "Next steps/directions?", then a planning interview in four rounds.

**Done**
- `notes/SPEC.md`: a first-person trip to a foggy island for two to four friends, in five steps. Nothing is built.
- `notes/GAME-DIRECTION.md` and `notes/TUNNEL-TEST.md` updated. A shared `.gitignore` added.
- Big Walk looked up: sources are in the spec.

**Decided by the owner:** the list is in `SPEC.md`. In short: first person next, exploring before building, talking only through the game, browser first with a voice test to decide, free plan first. About the tunnel test: "They didn't really laugh, to be honest."

**Checked**
- What Trivalent allows (3D yes, direct connections no, WebAssembly no): details in the spec.
- Cloudflare's pricing and limits pages were read in full.
- The Fable reviewer read the plan, then the fixes. Codex then reviewed it in three passes. Its last three points were wording, fixed by Claude and not reviewed again. What each found and the answers are in `reviews/island/`, on the owner's computer only.

**Not checked:** voice between two real computers, 3D speed, anything on macOS, and whether Cloudflare's tool runs on the owner's computer.

**Open**
- Pull request 3 is still waiting. The tunnel test is parked.
- Everything under "Needed from the owner before step 1" and "Still open" in the spec.

## 24 December 2026: Stage 0, polish round and two clamps

**Asked:** "one more feature/visual polish round and finish the pull requests before I demonstrate the site". Then: "add some story on the purpose of this activity". Then: "the artwork for the tunnel doesn't make it look like it's a tunnel; make the drawing clearer".

**Done**
- Pull requests 1 and 2 merged by Claude, at the owner's choice. The live page then matched `main`.
- Pull request 3 (`stage-0-polish`): title screen over the harbour; new skyline, sky, sea and an evening that darkens as time runs out; the section and seabed drawn as a tunnel with a road through it; two clamps for four players; a short story on the title, win and lose screens; one bundled font. **The owner plays it, then merges it.**

**Decided by the owner**
- "Polish this look", "Two clamps", "Merge 1 and 2, I'll try 3" (options worded by Claude).
- The two clamps are for this test. They aren't in "Decided" in `GAME-DIRECTION.md`.

- After playing the first version with friends: it was "fun, but too easy (even on hard mode)", and the game should go "strongly in the cooperative chaos angle", towards "a Big Walk-type, limited communication and exploration game". Recorded in `GAME-DIRECTION.md`. To be done in a new session.
- "Short route (publish first). Continue to work on flaws, though."

**Checked and not checked:** see `notes/TUNNEL-TEST.md`. Codex reviewed the plan and the code; no High finding is open. The last two small edits (nothing runs in a window under 320 by 200) were tested, not reviewed again. The Fable reviewer read the plan, but not the story or the tunnel drawing, which came later.

**Known flaws and work not done**
- The three design and ease-of-use reviews (a fresh reviewer, Codex on the design, a walk-through) haven't been run, so this design isn't reported as meeting the design standard. No lessons note has been written.
- "Seabed crew" and its clock drop below 3 to 1 contrast for a moment when a rope or a speck passes behind them.
- The first painting of the skyline takes about 0.6 seconds in software drawing, as the briefing opens.
- Clamp state isn't spoken by a screen reader.

**Open**
- The story's wording is Claude's draft. The title story uses only what's in "Decided"; the lines after each round are new.
- Swells are two to four times clearer than in the version that was already too easy, so this one may be easier still. Tunnel fit is also easier to judge.
- AZERTY keyboards, the 13th light, whether the browser tests go in the repo, and what `CLAUDE.md` says about the owner: as in the entry below.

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
