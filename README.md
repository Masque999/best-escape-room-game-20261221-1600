[![make.fun · best-escape-room-game-20261221-1600](https://make.fun/badge/best-escape-room-game-20261221-1600.svg)](https://make.fun/bounty/best-escape-room-game-20261221-1600?utm_source=github&utm_medium=readme&utm_campaign=best-escape-room-game-20261221-1600)
[![rank](https://make.fun/badge/best-escape-room-game-20261221-1600/Masque999/best-escape-room-game-20261221-1600/rank.svg)](https://make.fun/bounty/best-escape-room-game-20261221-1600/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-escape-room-game-20261221-1600)
[![reward](https://make.fun/badge/best-escape-room-game-20261221-1600/Masque999/best-escape-room-game-20261221-1600/reward.svg)](https://make.fun/bounty/best-escape-room-game-20261221-1600?utm_source=github&utm_medium=readme&utm_campaign=best-escape-room-game-20261221-1600)

# The Night Archivist

An original escape room game in one moonlit frame, built for the make.fun
"best escape room game" bounty. You are locked in a night archive with three
locks between you and the dawn: a desk drawer, an iron safe with a keypad,
and the great padlocked door.

The chain: a torn note points at the stained-glass window, whose four panes
(crimson, gold, teal, violet) give the order to pull the bookshelf's spines;
a secret compartment yields a silver key; the drawer holds a magnifying
glass; through it, digits scratched into the painting give the safe's code;
the safe holds the iron key to the door. A brass moth coin hides under the
rug for keepers of keepsakes.

## Play

Serve `game/` with any static HTTP server and open `index.html` in desktop
Chrome. No network, no libraries, no build step — the room, the moths and
the foley are all drawn and synthesised in code.

- Click objects to search them; click inventory items to examine them.
- The safe keypad takes mouse clicks or number keys; `Esc` steps back.
- Hints unlock only once the room has stalled for 40 seconds. `M` mutes.
- The HUD tracks the three locks and your time; escaping shows your stats.

## Layout

- `game/index.html` + `game/style.css` — the page shell.
- `game/src/state.js` — puzzle state, the clue chain, hints.
- `game/src/room.js` — the room drawn every frame, hotspots, item icons.
- `game/src/panels.js` — close-ups: note, bookshelf, painting, safe keypad.
- `game/src/audio.js` — synthesised WebAudio foley.
- `game/src/main.js` — input, HUD, inventory, ending.
- `main.ts` — hands the game in: copies `game/` and `screenshots/` to the
  output directory and writes `dossier.json` with `vendor/makefun-game.ts`.
- `screenshots/` — four real renders taken by playing the game.
