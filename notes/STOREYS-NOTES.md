# What Storeys could offer

Storeys is an earlier single-player building toy, in `reference/storeys/`. These notes come from reading parts of the code and running it once in Chromium. Read the code yourself before relying on them.

## Useful for this game
- **First-person walking already exists.** Walk mode has movement, jumping, stairs and collisions, in `play.js` (`step`, `floorAt`, `blocked`, `fits`).
- **First-person building already exists too.** Pressing B in Walk mode turns it on (`walkBuild` in `play.js`): click places, right-click erases, R rotates. Found by reading the code, not by playing it.
- **Building on a grid.** The city is 32 × 32 cells and 26 high. A piece is stored as a small record of type, colour and direction (`core.js`).
- **Edits are small and self-contained.** `setCell` records what a cell was and what it became. That could be a starting point for sending edits between players.
- **Loaded data is checked.** `unpack` rejects unknown pieces and out-of-range values. A shared world needs the same checks on the server.
- **Only changed areas are redrawn** (`scene.js`, `refresh`), which helps speed.
- **The look:** sky, sea, ferries, cable pods, far shore, colours and lettering.

## Would need new work
- It has one hillside, not two shores.
- It saves in one browser only (`localStorage`). There's no shared world.
- Sharing uses codes and a `claude-share` button. That button only works inside Claude.
- It loads the 3D library (three.js 0.160.0) and fonts from jsDelivr, an outside file host. Keeping copies in the repo would avoid that.
