# Two clocks, one timeline

Companion to the unchanged `play.html` puzzle, using the same `map.json` and exact `report.json`. Open `replay.html` to inspect all attainable cost pairs, enter your own plan, or explicitly reveal one example for each dispatch seal. Examples remain behind a collapsed spoiler disclosure, and no plan is loaded initially. The report and source contain solution routes, so do not inspect them if you want to solve the puzzle without hints.

Replay both teams on the same clock. At tick 10 in the minimum-total-travel example, Ridge is already home after four steps; Reed has walked ten steps and still has sixteen to go. Time continues until both are home, while the cumulative step count stops charging a crew once it is back. Passing a later stop on the path does not collect it early. The route advances only on the user's request (manual seek, Previous/Next, or Play), not a running deadline. The graph shows route-order multiplicity over 73 attainable cost pairs, not probabilities.

## Verification

- `node test-replay.cjs`: independently interpolate each grid-segment's horizontal and vertical movement and its arrival times. Check 5,280 full route pairs, 153,184 shared-clock snapshots, and 306,368 individual crew positions; 3,720 cases pass a later scheduled marker before collecting it. Verify final step count, all seven markers, both crews back, strict route validation, and out-of-range ticks.
- `python build-replay.py`: generate the single-file replay from map, report, engines, template and UI.
- `node test-replay-ui.cjs`: 156 mock DOM assertions on the generated page, all 73 count readouts, all three example playbacks, natural stop, pause/resume, scrubbing, reset, spoiler guard, invalid route preservation and early return. This is not live Chrome or mobile test evidence.
- The previous dispatch puzzle files retain their verified SHA-256 values.

Next: actual browser acceptance of both pages through an authorized supported preview or after publication. No outside assets or audio.
