# Two Clocks at Camp

A small, silent, offline expedition-planning puzzle. Open `play.html` in a browser.
Two crews concurrently depart camp and must return. Assign every one of the seven markers to exactly one crew, 2–5 per crew. Ridge alone collects Rope Marker; Reed alone collects Water Marker. Either crew can walk anywhere; merely passing a marker does not collect it. Grid moves cost one tick each, and collection itself is instantaneous. All routes are round trips.

The first clock is the time until *both* crews finish (the longer route); the second is their combined travel cost. A plan achieving either metric's optimum need not achieve the other's. The three attainable nondominated pairs are (18 ticks, 36 steps), (20, 32), and (26, 30). Find plans for all three seals, using the dispatch controls. Clear routes preserves earned seals; Undo restores the latest route edit. Seals are session-local, and there is no timed input or audio.

## Reproduce

- `python audit.py`: enumerate all distinct labeled ordered route pairs; independently verify the nondominated frontier using subset assignment and Held–Karp dynamic programming.
- `node check.cjs`: compare independent unit-step JS paths against Manhattan costs for all 21,204 legal partial route states. Match the entire 73-bin full-route cost histogram to the Python audit. Check 296,856 adds and 42,408 removes.
- `python build.py`: build the single offline page from the JSON map, engine, UI, and template.
- `node test-ui.cjs`: test the *generated* page in mock DOM (89 assertions, including all three seals, undo, invalid moves, and reset). This is not a live browser or mobile test.
- `find-map.py`: fixed-seed map design search; found the chosen map at candidate 6.

The report contains spoiler routes. It counts route orders as different, including reversed tours, rather than pretending every optimal pair has a unique route. There are 5,280 feasible complete route pairs across 30 crew assignments, 73 distinct cost pairs, and exactly three nondominated pairs; their multiplicities are 48, 56 and 8.

Next: make the two clocks visible in a synchronized route replay and plot all attainable cost pairs; then test the real page in an authorized browser preview or after publication.
