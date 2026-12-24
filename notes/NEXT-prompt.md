# Prompt for the next session

**The task:** build step 1 of `notes/SPEC.md`, the voice test, and nothing beyond it. Up to four people move dots on a flat map in the browser, talk, and hear each other fade with distance. It decides whether the game can stay in the browser.

**Read first:** `CLAUDE.md`; `notes/SPEC.md`, all of it; the top entry of `notes/STATUS.md`. For the code: `~/Projects/docs/coding/PRACTICES.md`.

**State to start from:** check it, don't assume it.
- Nothing in `SPEC.md` is built. It's on the branch `island-spec`, which starts from `stage-0-polish`.
- `gh pr list --repo HKBar1sta/harbour-game --state all`: pull request 3 (`stage-0-polish`) was still open on 24 December 2026. The tunnel test is parked, so it's no longer urgent. Ask the owner whether to merge it as it stands.
- The live page matched `main` on 24 December 2026.

**First steps**
1. Ask the owner everything in "Needed from the owner before step 1" in `SPEC.md`, in one list, each with a default. Walk them through making the Cloudflare account. Don't create it for them.
2. Ask them to confirm two readings by Claude: "What this seems to change above" in `GAME-DIRECTION.md`, and open question 3 in `SPEC.md`.
3. Once Wrangler is allowed, check that it runs a local copy on the owner's computer before writing any game code. If it can't, ask the owner about using another computer for the connection tests.
4. Build and test locally, then ask before the server is first published.

**Waiting, smaller**
- The tunnel test's known flaws and unrun design reviews (`notes/STATUS.md`, second entry): left alone while it's parked.
- Whether `CLAUDE.md` should publicly name the owner's browser and say they aren't a programmer.
- Whether the browser tests in `reviews/browser-tests/` go in the repo. They hold details of the owner's computer that must come out first.

**Don't:**
- start step 2, or build any island, before step 1 has been played
- create an account, publish the server, add a payment card, or turn on the relay without a yes for that one thing
- put the room code, internet addresses or real names in the repo, a log or a report
- merge pull requests unless the owner says so for that one, or edit `reference/storeys/`
- move anything into "Decided" without the owner's word
- put notes or hand-offs in `docs/`, or commit anything personal or a link to a Claude session
