# Moon Barge Post

A small original turn-based courier challenge. Open play.html offline. No reaction-time test, copied game art, real-world crossing advice, sound or outside assets.

The board is five columns (A–E) and seven rows (1–7). Docks alternate with barge channels. Each valid orthogonal move or Wait uses the pre-bell board to decide landing, then advances one of five phases. Arriving on a barge carries you one column in its direction at that bell. A barge that leaves the screen is not rideable at that moment; new barges enter the opposite edge. Closed docks and absent barges are impassable. Invalid moves do not spend a bell. Stamps are collected on arrival to their marked dock, and the letter is delivered when all stamps have been collected and you reach the goal. Undo restores location, stamps, phase and move history together. Cards have independent histories. The current board and next-barge marker are textual and visual; the five forecasts show final landing or reason for rejection. The optional count shows shortest remaining number of bells, not the solution.

Three generated layouts, using independent exhaustive Python reachability and exact JS reverse search:
- First delivery: 94 reachable states, unique shortest 10 bells.
- A stamp on the way: 182 states, unique shortest 11 bells.
- Across the whole district: 419 states, unique shortest 16 bells.
All reachable states permit a finish, so no irreversible trap. Python enumerates exact shortest route counts and all legal outcomes. Mock UI tests include every reachable state, each action preview, legal move and Undo, invalid action, reset, card isolation, end-of-route focus and replay of minimum-length solutions.

Rebuild and test
1. python oracle.py
2. node test.js (4,219 independent comparisons)
3. python build.py
4. node test-ui.js (118,385 mock assertions, 30,605 forecast comparisons)

No actual Chrome, phone or screen-reader run yet.
