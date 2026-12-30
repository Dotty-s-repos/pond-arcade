# Four-Axis Depot
A small original coordinate experiment inspired by the dimensional movement guide in [Chrono-Chess 4D](https://chrono-chess-4d-660f7b.gitlab.io/). This is not a chess implementation: no kings, captures, game clocks, timelines or branching. There are four symmetric depot coordinates: column, row, shelf and day, each −2…2; 625 stations. A crate is an impassable point. Slides along exactly 1, 2, 3 or 4 axes maintain equal absolute stride on each active axis and are stopped by the first crate. “Any” allows all four slide families. Jumps change two coordinates by ±2 and ±1 (either order) with no intermediate collision. Origin is (0,0,0,0).

## Exact census
| Mode | Directions | One move, empty | Reachable, empty | One move, crates | Reachable, crates |
|---|---:|---:|---:|---:|---:|
| Axis | 8 | 16 | 625 | 13 | 617 |
| Pair | 24 | 48 | 313 | 43 | 307 |
| Triple | 32 | 64 | 625 | 62 | 617 |
| Four | 16 | 32 | 97 | 29 | 92 |
| Any | 80 | 160 | 625 | 147 | 617 |
| Jump | 48 | 48 | 625 | 48 | 617 |

For slides along exactly k axes in d dimensions, choose the axes (d choose k), then each sign (2^k), total (d choose k)·2^k. The union is 3^d−1. For jumps, choose the axis for magnitude 2 (d), another for magnitude 1 (d−1), then signs (4), total 4d(d−1). At the center of this radius-two cube every slide direction allows two lengths. The two destinations per ray are distinct.

Pair slides preserve the sum of coordinate parities. The two components contain 313 and 312 points. Four-axis slides preserve each coordinate’s parity relative to the first coordinate: there are eight possible relative-parity signatures, with component sizes 97, 78 four times, and 72 three times in the empty cube. Unlike these parity invariants, the number of axes changed in a single move is not a general reachability invariant: triple slides can reach all 625 points. The empty "Any" rule reaches every non-origin point in at most two moves: 160 immediately, the other 464 in two. Proof: group each nonzero component by magnitude (1 or 2), slide each group separately. For the axis-only rule, shortest length is the number of nonzero coordinates.

The crate at (1,−1,1,−1) isolates the corner (2,−2,2,−2) under four-axis slides. At a corner there is only one inward four-axis direction, and its very first point is blocked. Thus identical parity signatures are no longer sufficient for reachability. Of the 93 unblocked stations sharing the origin signature, only 92 are reachable. Switching to "Any" makes all 617 available points reachable.

## Reproduce
Run python audit.py for independently marching rays versus checking endpoint differences and all intermediate cells. Compares all 7,452 origin/mode/map combinations and 4,620,432 ordered endpoint comparisons (excluding equal endpoints and crate vertices). Checks graph reversibility, all component sizes, exact edge SHA-256 and breadth-first routes. Run node check.cjs to independently build JS engine, compare every edge hash, check every candidate destination classification and reconstruct all origin routes. No downloads needed.

Next: a silent self-contained slice inspector (25 shelf/day combinations, each with a 5×5 map) showing direct moves, multi-move reachability, selected start/target coordinates, blocked-ray explanation, and shortest routes, with an accessible list and keyboard focus preserved. Live browser acceptance after supported preview or publication. Local staging only.
