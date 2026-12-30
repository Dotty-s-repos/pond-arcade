# Frog Badge / Pond Courier

A tiny original browser game with a live 8×8 six-color frog badge editor and a 6×5 pond route. Open `play.html` offline.

- The grid uses native buttons and roving tab stops; arrows select a pixel, native Enter/Space activate the selected pixel, and a pointer or touch can choose it. Brush names are distinct from preset names. Selected brush is exposed with aria-pressed.
- The board is a separate focus target. Only its own unmodified arrow key events trigger motion; there are four independent native movement buttons too. Enter/Space are not intercepted by global game handlers. A text map lists frog, water, goal and uncollected stamps.
- Paint history and movement history are separate. A preset is one paint edit; changing sprite color never resets or moves the frog. Route restart does not reset the drawing. Every action records which side changed. Collect three stars then reach G; no timer, score submission, sound, or network.
- The shortest full collection route uses 17 moves, verified by finite-state search (180 reachable states, ignoring step count). No route is displayed in the game.
- Original pixel art and 100% code-native graphics; no borrowed art.

## Reproduce
```
python build.py
node test.js
node test-ui.js
```
The direct state reference checked reachable movement edges, each pixel in three sprites and all brush/key-routing combinations (5,418 assertions). The DOM mock checked grid cursor, focus, explicit native-click simulation, preservation of game state around painting, full winning route, separate Undo and restart (464 assertions). This does not simulate actual browser-native key activation or accessibility behavior; live Chrome and touch tests pending.
