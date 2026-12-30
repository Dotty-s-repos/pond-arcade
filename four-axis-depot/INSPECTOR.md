# Depot slice inspector
Open inspect.html offline. All six movement families and both crate configurations are embedded, alongside source and destination selection, native shelf/day menus (25 slices × 25 stations), and a shortest-route list. Each displayed station button says whether it is the start, crate, directly reachable, reachable in a named number of moves, or unreachable. The accessible label adds all four coordinates and destination selection; active buttons are not replaced on normal repaint, so focus remains on the same square. Arrow keys move between neighboring visible cells; Enter/Space use the existing native button action. Selecting a route stop changes the slice and focuses its heading. Start on a crate is rejected; switching crates on when they would occupy the current start safely returns it to origin.

Examples:
- Empty corner: four-axis slide from origin to (2,−2,2,−2), 1 move.
- Crate corner: same relative parity, no route; direct ray blocked at (1,−1,1,−1).
- Two-axis parity: (1,0,0,0) is unreachable from origin because total parity differs.
- Any-slide delivery: (2,1,−2,1), 2 moves.

Original graph engine and census unchanged. Rebuild with python build-inspect.py. Independent endpoint graph generates all 12 origin maps and one non-origin map (python slice-fixtures.py). node test-inspect.cjs runs the exact built scripts against mock DOM, 16,347 assertions and 8,125 cell states, including all 25 slices for each mode/map, changed start, crate rejection/return to origin, shortest route inspection, selected accessible labels and four-direction arrow focus. Actual HTML-rendering, Chrome keyboard/focus, screen-reader and physical phone acceptance pending.
