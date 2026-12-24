# Instructions for Claude Code

## Read first
- `notes/GAME-DIRECTION.md`: what's decided, what's only suggested and what's open
- `notes/STOREYS-NOTES.md`: what the older code could offer
- `notes/TUNNEL-TEST.md`: how the current test works and what has been checked

## Hard rules
1. **This repo is public.** Never commit names, locations, travel plans, descriptions of real people, private links, passwords or keys. If the owner shares something personal in chat, use it but don't save it here.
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

## Technical notes
- GitHub Pages serves `docs/` from `main`, so **merging to main publishes the change**. Use a branch and a pull request.
- Use relative paths. The site lives in a subfolder (`/REPO-NAME/`), so a path starting with `/` will break.
- GitHub Pages can't store a shared world or connect players. The decision is one shared world on Cloudflare's free plan. Check Cloudflare's current free limits before designing around them.
- Main target: laptops. Test in Chrome, Firefox and WebKit. The owner uses Trivalent, a hardened Chromium browser on Linux. Test early that 3D graphics run acceptably there.
- No player accounts, ads, tracking or slot-machine tricks. Avoid daily streaks and losing progress while away.
