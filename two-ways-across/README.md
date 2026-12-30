# Two Ways Across

An original silent offline **5×5 Hex tactics bench** with five seeded positions, not a copy of another game's campaign. Blue connects north to south; amber connects west to east. Mark **every** blue first move that wins immediately or guarantees a blue win on the very next blue turn against every legal amber reply. There can be zero, one or several answers. Each card remembers marks and a checkmark while the page is open. Toggle cells, undo marks, or reset; enter the optional proof bench to explore every hypothetical legal first/reply pair and inspect all immediate finishing cells, including explicit amber wins and non-winning responses. Closing proof restores the guesses. All state is local and ephemeral; no account, network or audio.

This is deliberately a two-blue-turn horizon, not a full Hex solver. Every forced move after the first placement must survive *all* amber replies, not merely the nominal best reply. No claim that the refuted moves are globally losing. Equal blue/amber counts and no initial connection make these valid static positions.

- `play.html`: standalone reader/playable entry point. Five boards, native focusable cells with coordinate, occupant and marking labels, keyboard movement, visible text board and native proof selectors.
- `cards.json`, `generate.py`: original deterministic seeded exercises. Python bitset connections + full reply enumerations.
- `oracle.json`: independently generated exhaustive expected reply/finish outcomes.
- `model.js`: array/string and breadth-first path implementation.
- `template.html`, `ui.js`, `build.py`: deterministic standalone browser build.
- `test.js`: independent Python/JS verification and synthetic DOM exercise.

Rebuild and test with `python generate.py && python build.py && node test.js`.

## Spoilers / check counts

The five sets contain 1, 1, 1, 4 and 0 guaranteed first moves. Coordinates: D3 wins now; E1 two-turn fork; C3 blocks Amber and forces a win; E1/D2/C5/D5 are all forcing on the fourth card; no guarantee on the fifth. Python enumerates each of 61 first moves and all 676 legal replies where immediate win has not already ended the game. JS independently checks every possible finishing cell, including immediate Amber wins. 7,754 model assertions and 69,935 synthetic UI assertions passed; generation is byte-identical.

Actual desktop Chrome, phone and screen-reader acceptance **pending** publication or supported preview. The DOM mock does not establish visual or browser behavior. Suggested real-browser check: use arrows and Space on card 4, select all four known good moves, Check, open proof, choose each of the red replies, close and check all marks persisted, then card 5's empty submission. Test tab focus after final undo and at narrow viewport.
