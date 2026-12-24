# Spec: the island trip

Written 24 December 2026 from the owner's answers in a planning interview. This file is public: nothing personal goes in it.

**In one line:** two to four friends take a boat to a small, foggy island, get separated, find a huge tunnel part and carry it back together before the boat leaves at dusk.

## Why this, and not a harder tunnel test
Friends called the tunnel test fun but too easy, and the owner says "They didn't really laugh". By its own yardstick (`TUNNEL-TEST.md`, "What to watch for") it works as a puzzle, not as the weekend game. It's parked: no more polish. The sinking job can come back later inside the 3D world.

The aim is **more going wrong, in ways that are cheap to recover from**. A stricter puzzle would only make people quieter.

## Decided by the owner, 24 December 2026
The options were worded by Claude and the owner accepted them.
- Straight to first person, not another round of the tunnel test.
- What matters most, in order: exploring, awkward communication, then silly objects and clumsiness.
- Exploring comes first. Building is added later.
- The place is an outlying island, reached by boat at weekends, where you look for tunnel parts.
- Players talk only through the game. Voices fade with distance, and there are a few walkie-talkies.
- Trouble comes from fog, dark and dropped objects. Tides may come later. Nothing is lost for good.
- The boat leaves at dusk, after about 30 minutes. Anyone left behind gets a silly rescue, not a punishment.
- The job that needs everyone: carrying one huge, noisy tunnel part back to the boat.
- Browser first. A small voice test decides whether that holds. The owner will use Firefox if Trivalent blocks voice.
- "They didn't really laugh, to be honest. That's why they said the games should be more challenging, so more can go wrong and be eventful." (the owner's words)
- Cloudflare's free plan first, up to about $5 a month if needed. **Still ask before spending anything or creating an account.**

Everything below this line is Claude's proposal, not a decision. Numbers are starting points to change after playing.

## The trip
1. **Land.** Everyone gathers at a pier and presses ready. The clock starts when all are ready. The boat's lamp and horn are the way home, and carry across the whole island.
2. **Search.** The island takes about 3 minutes to cross. There are 5 or 6 odd things to poke at. Each has a light or a sound that carries much further than a person does, so there's always something to walk towards. One of them hides the tunnel part. Its place changes each trip, chosen from a short list.
3. **Get separated.** In fog you can see a person to about 20 metres, hear them to about 35 and see their lamp to about 60. So you often hear someone before you can see them. There are two walkie-talkies: one person talks at a time, and it crackles.
4. **Carry.** The part is long, and moves only when everyone is holding it, with at least two people. Whoever is behind can't see past it.
   - **The hum rises only while it moves, and never hides everything.** You can hear the person beside you but not the far end, so instructions get passed along and garbled. Put it down and everyone can talk.
   - **One hand stays free** for a lamp, a walkie-talkie, waving or pointing.
   - If people pull different ways for more than about half a second it slips, and on a slope it rolls. If it reaches the sea it floats to the nearest beach. The half second is there so that internet delay alone doesn't cause a slip.
5. **Leave.** The light fades through the last 10 minutes. The horn sounds at 5 minutes and at 1 minute. Then the boat goes.

**Ways it ends:** everyone aboard with the part, everyone aboard without it, or someone left behind and fetched in a ridiculous way. All three show a short summary and an "Again" button. There are no points.

**Who counts.** The server keeps each player in one of four states:

| State | When | What it means |
|---|---|---|
| Here | Connected and active | Must hold the part for it to move. Must press ready |
| Away | Tab hidden, or nothing pressed for 60 seconds. The page tells the server when this starts and ends | Not needed for ready or for carrying*. Drops what they hold. Back to "here" at the next key press |
| Reconnecting | Their connection closed, or the server has heard nothing for 20 seconds, whichever comes first | As "away". From that moment their seat and spot are kept for 2 minutes |
| Gone | Left, or 2 minutes have passed | Their seat is free. If they come back, they join as a new player |

*This bends "everyone carries", so it needs the owner's yes before step 3 (open question 3).

**A kept seat counts as taken.** With four seats taken or kept, a newcomer is refused. Someone returning with the ticket for a kept seat always gets it back. If the trip they left has ended, they appear at the pier.

The part always needs at least two people. If only one is left, they can wait for someone or end the trip. Someone who joins during a trip appears at the pier and counts from their first key press.

**If the server restarts,** the trip is lost and everyone returns to the pier. Acceptable for now, because nothing is saved.

**Controls:** WASD to walk, mouse or trackpad to look, E to pick up or let go (the big part first, then whatever is in the free hand), Q to wave, F to point, V to use the walkie-talkie, M to mute. The left and right arrow keys also turn the view, because some laptops ignore the trackpad while keys are held (from memory, not checked).

## Not in this version
Building, saving, weekdays, the weekday message system, technology upgrades, land reclamation, tides, more than one island, more than four players, player accounts, phones, a native app.

## Steps
One at a time. Stop after each so it can be tried. Later steps aren't promised. Everything is plain grey shapes until step 5. **Steps 2 to 5 are outlines: each gets its own short detailed plan before it's built,** using what the step before taught us. Settle there, for step 3, how the server judges whether someone can reach the part and how it times opposing pulls; for step 4, who counts towards the ending, and how "Again" resets everything.

| Step | What gets built | It passes if |
|---|---|---|
| 1. Voice test | Up to four dots on a flat map, moved with the keys. Voices fade as the dots move apart. **It includes the server, the private link and everything in "Safety and privacy"** | From their own homes, each player speaks in turn and all the others hear them, near, far, left and right. It still works after one person leaves and returns, and for 10 minutes of ordinary talk |
| 2. Walk alone | First person: a grey island, fog, dusk, a pier, and two or three odd things. No server | It stays at 30 frames a second or better on the slowest laptop, looking across the foggy island with its objects and lamps in view. The controls are comfortable, and people wander off to look at things without being told |
| 3. Carry together | One clearing, one part. Two players, then four | Everyone sees the same thing when people pull against each other, let go or lose their connection. Then: is it already a bit funny, from the players' real homes? |
| 4. The trip | Everything in "The trip", in grey shapes, with the hum, the fading light and the walkie-talkies | People laugh, and ask for another go without being prompted. They find the part in time and there's room for mistakes on the way back |
| 5. The look | The proper look, from directions the owner has chosen between | It meets the owner's design standard and still passes steps 2 and 4 |

### Step 1 in detail
- **The owner starts in Firefox,** because Trivalent offers no direct connection by default.
- **Order:** two computers in one home, then two homes, then everyone.
- **It must explain a failure.** For each pair, the page shows separately: introduced, connected and how, microphone allowed, sound arriving.
- **Two kinds of fading** to compare: volume only, and volume with left and right. Each dot has an arrow showing which way it faces, so left and right mean something.
- **Headphones are required to play.** Echo without them isn't tested, and the page says so.
- **If a pair can't connect:** (1) swap browsers, Chrome or Firefox; (2) try the relay, with the owner's yes; (3) talk to the owner about a native app made with Godot, before any of the island is built. The same talk follows if step 2 is too slow. Loosening Trivalent's network privacy setting would be another way, but it weakens a protection, so it isn't recommended.

### Needed from the owner before step 1
- A Cloudflare account in the owner's name, on the free plan.
- A yes to publishing the server at a public Cloudflare address, and to the voice test page on the public website. The owner merges the page, as always. Who runs the server's publish command is agreed then.
- A yes to Cloudflare's STUN service, which tells each browser its own internet address so that two of them can connect. It's described as free and unlimited.
- A yes to downloading Wrangler, Cloudflare's tool for testing and publishing servers.
- Which floor of the design standard (`~/Projects/docs/design/STANDARD.md`) this counts under. The standard has no entry for games.

Record the answers, the addresses and the exact tool versions in a `server/README.md`, never the room code.

### Needed later
- Before step 2: ideas for the first two or three odd things.
- Before step 4: the rest of them, and the silly rescue.
- Before step 5: a design brief with directions to choose from.

## How it's built
- **Pages:** plain HTML and JavaScript, no build step. The voice test goes in `docs/voice/`, the island in `docs/island/`. The tunnel test stays where it is.
- **Server:** in `server/`. One Cloudflare Worker that checks who's knocking, and one Durable Object (a small program that holds the shared state while people play). The free plan needs the SQLite-backed kind. The room lives in memory and saves nothing. Suggested files: `docs/voice/index.html`, `server/worker.js`, `server/rules.js`, `server/wrangler.jsonc` and, blocked from git, `server/.dev.vars` with the throwaway code.
- **What goes where:**
  - *Directly between browsers:* voices and positions, up to 15 times a second.
  - *Through the server:* joining, introducing browsers to each other, who counts, each player's last spot (sent with "still here"), and from step 3 the shared objects.
- **Shared objects:** the server alone decides who holds the part and where it is. Players send which way they pull, only while carrying and at most 5 times a second. A pull older than half a second is ignored.
- **Moving off Cloudflare later:** the game's rules go in files that don't mention Cloudflare. A rented server then needs only a new connecting layer.
- **Voice:** WebRTC, six separate connections for four players. Use the standard "perfect negotiation" pattern, which copes with two browsers calling each other at once.
- **Relay, only if needed:** a server in the middle for browsers that can't connect directly. A user reports that Cloudflare asks for a payment card before turning it on; Cloudflare's pages don't say. Its passwords would be short-lived, limited in number and given only to players already in the room; the permanent key stays on the server. Test it with every pair forced through it, and measure how much a session uses.
- **3D:** three.js 0.160.0 as an ordinary script, as in Storeys, with a copy and its licence kept in the repo. Newer versions have dropped that kind of script.
- **No WebAssembly.** It wasn't available in Trivalent when tested. Physics engines often need it, so rolling and carrying are written by hand: simple shapes on a height map.
- **Local tests:** pages on `localhost`, where browsers allow the microphone, and a local copy of the server through Wrangler. Fix the Node and Wrangler versions in `server/`. **Check first that Wrangler runs on the owner's computer.** If it can't, Node can still test the rules but not the live connections, so say that those weren't tested and find another computer for them.

## Safety and privacy
From step 1 onwards.
- **Private link:** one long random room code, kept as a Cloudflare secret and never in the repo. It goes after `#` in the link, so it isn't sent to the web host. The page removes it from the address bar once read and sends it as the first message, over an encrypted connection. Local tests use a different, throwaway code in a file that `.gitignore` blocks.
- **It's a shared password.** Anyone who gets the link can join. The page loads nothing from other sites.
- **Joining:** the server accepts connections only from our own page's address (a first filter, not proof). No valid code within 5 seconds closes the connection. Until then it isn't a player and is told nothing. At most 8 can wait at once, and each may send one small message, which means a stranger could keep friends out for a while; the page then says "Can't join right now, try again". The fifth person is refused.
- **Coming back:** each browser gets a random ticket, never shown to others. It belongs to one seat in one opening of the room, and the server notes which trip the player left. Returning replaces the old connection. The test must show that when the old connection then closes, the returned player still has the seat.
- **One rule ends every call.** Voices go directly between browsers, so the server can't cut them. Instead, each page has a *pass* that lasts 30 seconds, and every "still here?" from the server renews it. **Without a valid pass, the page stops the microphone completely (it releases it, not just mutes it) and closes all its calls.** A page can never renew its own pass.
  - It ends at once when the player leaves, or when the page hears from the server that the room has closed, that they've been removed or that another tab has their seat.
  - If that message never arrives, or the server goes silent, it runs out by itself. **So the longest a call can outlast its permission is 30 seconds.**
  - A page waking from sleep checks its pass before the microphone comes back on. If it has run out, it must join again.
  - When the server says a player has gone, or their seat has moved to a new connection, everyone else closes their call to the old one and ignores its late messages.
- **If the link leaks:** change the secret, which must also close the room. Every pass ends, old links fail and tickets from before are void. Write the steps down for the owner. Someone who has altered their own page could ignore the rule, but the friends' pages will have closed their calls, so there's nobody left to hear.
- **Test with a call running:** the room closing, the secret changing, the server going silent, a tab taking over a seat, and a laptop waking from sleep. Check from the other computer that the sound really stops.
- **Everything received is untrusted,** on the server and in each browser, including positions from other players and the messages that set up voice: check type, size, range and how often it arrives. The server says who a message is from; a sender can't. Names are nicknames, short, and shown as plain text.
- **Everyone can see who is in the room,** and a sound plays when somebody joins.
- **The microphone** starts only after a button press, with a mute key and a clear sign that it's on. It goes silent when the tab is hidden, and a player who had muted themselves stays muted on return. The same button turns the sound on, so if the browser refuses the microphone the player can still listen, wave and point.
- **Say before joining:** other players can learn your internet address; Cloudflare handles the connection; and anyone in the room could technically hear or record you at any distance.
- **Voice set-up messages** go only between current players. Both the page and the server use encrypted addresses (https and wss).
- **Keep out of logs and test reports:** codes, tickets, voice set-up messages, internet addresses and real names.

## Limits and cost
Read on Cloudflare's own pages on 24 December 2026.

| What | Free allowance |
|---|---|
| Durable Object requests | 100,000 a day |
| Running time | 13,000 GB-seconds a day, about 28 hours of one open room |
| Relay | 1,000 GB a month |

**The plan assumes the worst about requests.** On the paid plan 20 incoming live messages count as 1 request. Cloudflare's page doesn't clearly say whether that also holds for the free daily limit, and the dashboard shows raw messages, so it can't settle it. Counting every message in full:

| Per 30-minute trip, four players | Typical: 10 minutes of carrying | Most possible: carrying throughout |
|---|---|---|
| "Still here" replies, one every 10 seconds each | 720 | 720 |
| Pulling, 5 a second each | 12,000 | 36,000 |
| Joining and small events, a guess | 500 | 500 |
| **Total** | **about 13,200** | **about 37,200** |
| **Trips a day** | **about 7** | **2** |

These are estimates. **Step 1 measures its real traffic,** for the Worker and the Durable Object separately, from the dashboard's raw counts during ordinary play. Step 3 does it again with carrying. If two trips a day turns out to be too few, send pulls less often before thinking about paying.

Sending positions through the server as well would have added 108,000 messages a trip, more than a whole day's allowance. That's why they go directly.

- **"Still here":** the server asks every 10 seconds and the page replies. Browsers slow down timers in hidden tabs, so the page doesn't rely on its own.
- **A room closes** after 2 hours, with a warning first, or 5 minutes after the last player leaves. Four people sitting idle for those 2 hours send about 2,900 messages. An empty room stops asking "still here?" and sets one alarm to close itself.
- **If the limit is passed,** the game stops until 00:00 UTC. The page can't be sure of the reason, so it says "Can't reach the game right now" and mentions the daily limit as one possibility.
- **Strangers can still waste the allowance,** because even a refused attempt costs a request. Accepted for now: the worst result is a day without the game.
- **Never flood the live server** in a test, or use up its allowance on purpose.
- **Not clearly stated:** how much processing time each message gets on the free plan. Keep the work small and watch for errors.
- **The $5 plan and the relay each need the owner's yes.** $5 a month is a minimum charge, not a ceiling. Cloudflare describes spending limits; there are separate ones for Workers and Durable Objects. Read how they work, and how quickly they act, and set both first. The relay costs $0.05 a GB past its free allowance.

Sources: [Durable Objects pricing](https://developers.cloudflare.com/durable-objects/platform/pricing/) and [limits](https://developers.cloudflare.com/durable-objects/platform/limits/), [Workers pricing](https://developers.cloudflare.com/workers/platform/pricing/) and [limits](https://developers.cloudflare.com/workers/platform/limits/), [relay](https://developers.cloudflare.com/realtime/turn/), [relay and STUN questions](https://developers.cloudflare.com/realtime/turn/faq/), [relay allowance](https://developers.cloudflare.com/realtime/sfu/platform/pricing/), [card needed for the relay, a user's post](https://community.cloudflare.com/t/no-cc-turn-free-tier/846152). The three.js, hidden-tab and negotiation points came from Codex's review or from memory and weren't checked separately.

## Tested so far
In Trivalent (Chromium 159) on Linux, headless, with a new profile:
- 3D graphics (WebGL 2) are available and use the real graphics chip. Speed wasn't measured.
- By default it offers no direct connection at all. With its network privacy setting loosened it does offer one, but the connection wasn't completed.
- WebAssembly wasn't available.

**Not tested:** any voice or connection between two computers, the relay, 3D speed anywhere, anything on macOS, 3D or the microphone in Firefox, and whether Wrangler runs on the owner's computer. A connection from one page to itself failed in Firefox. The reason wasn't found, and it doesn't show that two computers would fail.

## How each step is checked
Report these three kinds separately.
- **Automatic:** the rules, called with made-up input (opposing pulls, slipping, rolling, dusk, being left behind, the four states). The server, with four pretend players on a local copy: wrong codes, a fifth player, oversized messages, floods, returning while the old connection is still open, delay added on purpose. From step 4, a short clock to reach all three endings, "Again", and a part that gets stuck.
- **By hand on real computers:** microphone refused, unplugged, muted, and tab hidden; trackpads; looking while walking; getting the mouse back with Esc and returning to the game. Another player confirms what can and can't be heard. Name the browser and system each time. WebKit on Linux isn't Safari.
- **By playing:** only a real session can pass a step.

Each step delivers commands that work from a fresh copy of the repo, listed in `CLAUDE.md`, and a table of the browsers really used. The older browser tests are only on the owner's computer.

## Where the idea comes from
The owner compared the game to Big Walk (House House, 2026). Two articles were read in full and one in part: [PlayStation Blog](https://blog.playstation.com/?p=416293), [Game Informer](https://gameinformer.com/review/big-walk/a-walk-to-remember), [PC Gamer](https://www.pcgamer.com/games/puzzle/big-walk-review/) (cut off). It uses fading voices, soundproof glass, a helmet that muffles and blinds, and curiosity about things seen far off. None of the three mentions a timer or punishment. Ours has a dusk deadline because the friends asked for more challenge. Take the ideas, not its puzzles or look.

## Still open
1. What are the 5 or 6 odd things on the island?
2. What is the silly rescue?
3. Is it all right that the part can move without someone who is away? The owner's rule is that everyone carries.
4. With four players, should one be free to walk ahead as a guide while three carry? Try both in step 4.
5. How does this join the weekday game and the tunnel later?
6. What is the game called?
