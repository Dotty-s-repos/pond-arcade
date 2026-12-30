# Counter Relay

A kitchen logic puzzle inspired by the joy of assembling orders, but built around reversible stacks rather than speed. Start with scrambled ingredients; finish with both exact order tickets and an empty pass tray.

One move takes an ingredient from the **top** of a stack and transfers it to the top of the adjacent tray. The left and right trays can only exchange ingredients through the pass. Each tray holds at most three ingredients in First Service or four in Closing Time. Matching duplicate ingredients are indistinguishable. No timer.

- Open `play.html` offline, or run `python relay.py --card 1` / `--card 2`.
- Choose a source tray, then destination. Selecting the same tray cancels; illegal moves leave the state unchanged. Undo, reset, separate card histories, and an optional spoiler-free shortest distance are available.
- Keyboard: navigate the real tray buttons with Tab and activate with Enter or Space. Labels describe each tray and order ticket bottom-to-top, while the on-screen stack places the top ingredient highest.

## Verification

`python check.py` independently checks forward routes, all reachable states and reverse-edge invariants. `python relay.py --report` reproduces report.json. `python build.py` regenerates play.html. `node check-js.js` checks all 26,460 tray pairs (7,776 legal moves) and `node check-ui.js` checks the exact embedded scripts in a mock DOM.

First Service has 240 positions reachable from its goal and exactly one shortest five-move route. Closing Time has 2,700 positions and exactly one shortest 20-move route. Every legal move is reversible, so every position a player can reach from either starting arrangement can return to the goal.

Desktop Chrome play-through and physical phone testing are pending; the current browser board checks are simulated, not a live browser. No external assets or network dependencies. 
