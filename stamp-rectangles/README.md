# Never the Largest Stamp

Three small original ticket tilings. Open `play.html` offline. Choose two corners of a rectangle (the same cell twice is valid); stamp covers all its cells exactly once. Blank cells and overlap are invalid. All stamps are axis-aligned and occupy a grid rectangle; no rotation distinction for a rectangle with the same coverage. Undo or reset, and try to reach the stated optimal count. Every tile is a native focusable button, arrows move focus and Space/Enter activate. The text list identifies each placed rectangle's endpoints and area, and the no-route-reveal hint reports the minimum additional rectangle count.

The "mark largest" mode outlines one of the currently largest rectangles and reports the *best* attainable number of additional stamps if you always pick a largest rectangle (allowing the most favorable tie choices). It does not place anything. In all three cards even the best largest-first sequence is worse than an unrestricted optimum:
* Stepped Slip: 6 cells, unique two-stamp cover vs three largest-first.
* Spool Ticket: 12 cells, unique three-stamp cover vs five largest-first.
* Forked Window: 11 cells, unique four-stamp cover vs six largest-first.

Each partition is counted without ordering its stamps. The 4×4 board has 100 possible grid rectangles. Independent Python first-uncovered-cell DP and JS last-uncovered-cell DP agreed on all 65,536 cell masks, including optimum, count of optimal partitions, and best largest-first stamp count. 2,236 shapes defeated all largest-first tie choices; of these 1,226 had a unique optimal partition. This enumeration includes disconnected and empty shapes. `python build.py`, `node test.js`, `node test-ui.js`: 197,397 model assertions and 162 simulated UI checks. Actual Chrome pending. No external assets or network access.

Inspired by the public area decomposition workbench; independent shape puzzles, implementation and artwork.
