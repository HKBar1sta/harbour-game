# The tunnel test

`docs/index.html` tests one question: is it funny when two crews who see different things have to lower a tunnel section together? It's throwaway code. Don't build the full game on top of it.

## How it works
- One laptop, split screen, with a folder held along the middle. Two or four players.
- **Boat crew (left half):** see the ropes and incoming swells. They never see the section or the slot.
- **Seabed crew (right half):** see the section, slot and rocks. They never see swells coming. They face the boat, so left and right are reversed. The section and the seabed are drawn cut open, so the road shows the gap being filled.
- **Controls:** W/S and Up/Down raise and lower each end. A/D and Left/Right pull sideways. Two players: hold Space to lock. Four players: one seabed player holds Space, the other Enter. Both must press within a second of each other and keep holding. A clamp held alone for longer springs open and must be pressed again. Esc pauses and M turns sound on or off.
- A round lasts 3 minutes. Nothing is destroyed and there are no points.
- A failed lock costs 3 seconds. Without this, the seabed crew could hold Space and never ask about swells.
- Easy adds matching rope colours and depth dials.

The evening darkens as time runs out. That's only for looks: it doesn't change the difficulty.

It's one page plus one font, both on our own site, with no outside downloads. The font is Bodoni Moda (SIL Open Font License, in `docs/fonts/`). The difficulty numbers are in the block marked `SETTINGS`, near the top of the script. The movement rules are in `step()` and don't depend on the drawing.

## Checked on 24 December 2026
| What | Result |
|---|---|
| Chromium, headless on Linux | Controls, both player modes, pause, win, lose and retry worked |
| Trivalent (Chromium 159), headless on Linux | The same worked, using simulated key presses. Not tested with real keys |
| Firefox 162, headless on Linux | The same worked, including W, A, Up, Left and Space held at once. Pressing Space or Enter on a focused button couldn't be tested |
| WebKit (WebKitGTK 2.54), on Linux | The same worked, including those five keys held at once |
| Google Chrome itself | Not tested |
| Safari on a Mac | Not tested |
| A real laptop keyboard | Not tested. The tests sent key presses by software, so they can't show whether a keyboard drops keys |
| Real people | Not tested |

Three keyboard bugs were found and fixed on the same day. Arrow keys used in the keyboard check could change a choice made with the mouse. Tapping Space during the countdown counted as a failed lock. Pressing Space and Esc together could do the same after a pause.

The polish round and the two clamps were checked the same way in Firefox, WebKit and Trivalent, including a full four-player win with both clamps. The two-player rules gave the same result as before at every step of 24 simulated rounds. A simulated crew of four won as often with two clamps as with one: 40, 40 and 19 rounds of 40 on Easy, Normal and Hard. Not tested: how the clamp sounds sound, and six keys held on a real keyboard.

**Simulated crews**, first version, 150 rounds for each setting:

| Level | Wins, 0.6 s reactions | Wins, 1.5 s reactions |
|---|---|---|
| Easy | 100% | 59% |
| Normal | 100% | 67% |
| Hard | 53% | 34% |

These show that each level can be won. They don't predict how people will do. Easy and Normal were about equally hard for the slow crew, so the levels may need adjusting.

## What to watch for
- **Pass:** people laugh and ask for another go without being prompted.
- **Fail:** quiet concentration. It works as a puzzle but not as the weekend game.
- **Fourth player:** each seabed player now has a clamp. Do they count down out loud, or does one person end up pressing both keys?
- **Swells:** they're easier to see than in the first version. Is the boat crew's job now too easy?
- **Keyboard:** some laptops ignore keys when too many are held. The menu has a check for this.

## What happened when we played
**24 December 2026, the first version** (one clamp, the old look), on the live site. The owner's words: "They said it was fun, but too easy (even on hard mode). There needs to be some elements of chaos for it to be fun."

Asked later that day when people laughed, the owner said: "They didn't really laugh, to be honest. That's why they said the games should be more challenging, so more can go wrong and be eventful." By the list above, that's closer to a fail than a pass. The test is parked and the next work is the island trip (`SPEC.md`).

Not known: which levels were played and how often, who sat where, when it dragged, and whether the fourth player had enough to do. The version with two clamps hasn't been played.
