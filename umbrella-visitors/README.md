# Three before closing

An offline, original Pond District routing puzzle, illustrated with the final panel from **The Puddle Umbrella**. Open `play.html` in a browser. No network, sound or dependencies are needed.

The golden and blue shadows alternate after every action. Choose a beetle, move it one orthogonal step into a currently shaded unoccupied tile or wait. A beetle may rest wherever it is. The always-open pond absorbs arrivals. Coordinates use letters for columns and numbers for rows.

| Trail | Beetles | Shortest turns | Shortest routes | Reachable states |
|---|---:|---:|---:|---:|
| Two early visitors | 2 | 7 | 1 | 112 |
| Three before closing | 3 | 13 | 1 | 756 |

All reachable positions are finishable. The remaining-turn checker gives a number, not a route. The shortest routes count action sequences, with indistinguishable beetles and Wait counted as an action. The first move on both shortest routes is Wait.

## Reproduce
Run `python oracle.py` to independently enumerate the tuple-coordinate Python state graph and `python build.py` to embed the source art, levels, model and UI into the offline page. Then run `node test.js` to check every reachable state and transition against the oracle, recompute shortest distances and exercise actual inline UI code with a minimal DOM mock. `oracle.json` contains answers and is a spoiler.

Tests: 868 states, 3,801 legal transitions, 1,747 model assertions and 123 inline mock assertions. Exact public browser and mobile testing pending. The source pond PNG is identical to the original comic's final panel. No real-world claims about beetles or shade.
