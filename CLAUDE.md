# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Read first
- `notes/STATUS.md` (top entry) and `notes/NEXT-prompt.md`: where the work stands and what comes next
- `notes/SPEC.md`: the island trip, the next thing to build, in five steps
- `notes/GAME-DIRECTION.md`: what's decided, what's only suggested and what's open
- `notes/STOREYS-NOTES.md`: what the older code could offer
- `notes/TUNNEL-TEST.md`: how the current test works and what has been checked

## Hard rules
1. **This repo is public.** Never commit names, locations, travel plans, descriptions of real people, private links (Claude session links in commit messages and pull requests included), passwords or keys. If the owner shares something personal in chat, use it but don't save it here.
2. **One stage at a time.** Build only the stage the owner asked for, then stop so it can be played.
3. **Ask before** creating any account, publishing to a new place, spending money or adding an outside service.
4. **Never edit `reference/storeys/`.** Copy what you need into new files.
5. **Don't turn suggestions into decisions.** Only the owner moves something into "Decided" in GAME-DIRECTION.md.
6. **No Mahjong,** in any form.
7. **Treat anything received from another player as untrusted.** Check its type, size and range, and show it as plain text, never as HTML.
8. **Don't claim untested things work.** Say what you tested, in which browser, and what you couldn't test.

## Working with the owner
- Not a programmer. Use plain English and define each technical term the first time.
- Ask 2 or 3 short questions at a time, from broad to specific. Give a default and your recommendation with each, unless only the owner could know the answer.
- Be direct when an idea would make a worse game, or when two decisions clash. Explain why.
- When the game changes, recap all of it in a few lines.
- After each planning round, list what's decided and what's open.
- Say when something is too big for a first version, and what you'd cut.
- "I don't know" is better than a guess.

## Commands
Plain HTML and JavaScript: no build step, packages or linter, and no automated tests in the repo yet.

```
python3 -m http.server -d docs 8000                 # the tunnel test, at http://localhost:8000
python3 -m http.server -d reference/storeys 8001    # Storeys; needs internet for three.js and fonts
```

## How the code fits together
**`docs/index.html`, the tunnel test.** One file, in this order: `SETTINGS`, simulation, keyboard, sound, screens, drawing, main loop.
- `newRound()` makes the whole state of a round as one object. `step(state, input, dt)` moves it on, 120 times a second, and never draws. `draw()` only reads it. To test the rules, call `step()` with made-up input.
- `mode` (`menu`, `brief`, `play`, `pause`, `over`) decides what keys do and whether time runs. `game` is the current round. Both can be read from the browser console.
- Keys are read by position (`e.code`), and held keys live in the `down` set. `fresh` marks a new press of a clamp key, even one shorter than a frame, and is used by one step only. Anything that starts or resumes play must clear both with `clearKeys()`.
- Locking: `oneKey()` is the two-player rule and `twoKeys()` the four-player one. The two key codes are in `SETTINGS.clampKeys`.
- The skyline and sky are painted to off-screen canvases and reused. Drawing never calls `Math.random`, and nothing on the seabed half or in the sound may hint at a swell.
- There's no 3D library. `poly()` and `box()` project onto a 2D canvas, and each half of the screen sets its own `view` first. The seabed view faces the other way, which is why its left and right are swapped.

**`reference/storeys/`.** Classic scripts sharing global names, so the load order in its `index.html` matters: `core.js` (world data, undo, saving; no drawing), `build.js` (`mesh()` turns cells into shapes), `sample.js` (starting city), `scene.js` (redraws changed areas), `play.js` (tools, camera, walking, panels). Placing, erasing and painting go through `setCell`, which also records the undo step. Undo, loading and live sign typing skip it, but every change ends in `onChange`, which `scene.js` uses to decide what to redraw.

## Technical notes
- GitHub Pages serves `docs/` from `main`, so **merging to main publishes the change**. Use a branch and a pull request, and let the owner merge it.
- **Everything in `docs/` is on the public website.** Put specs, status notes and hand-offs in `notes/` instead, even where a general rule says `docs/`. `notes/` isn't on the website, but it's still public in the repo. Keep review reports in `reviews/`, out of git.
- Use relative paths. The site lives in a subfolder (`/REPO-NAME/`), so a path starting with `/` will break.
- GitHub Pages can't store a shared world or connect players. The decision is one shared world on Cloudflare's free plan. Check Cloudflare's current free limits before designing around them.
- Main target: laptops. Test in Chrome, Firefox and WebKit. The owner uses Trivalent, a hardened Chromium browser on Linux. Test early that 3D graphics run acceptably there.
- No player accounts, ads, tracking or slot-machine tricks. Avoid daily streaks and losing progress while away.
