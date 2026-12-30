# Tea Break Express

A little frog courier has to collect a parcel and carry it to the postbox. The route is not simply the shortest path: a grassy step costs one stamina, a hill costs two, and a tea break at a bench takes one turn to refill stamina. You can pass the postbox before collecting the parcel. Arriving at the postbox with the parcel ends the delivery even with zero stamina remaining.

Open `play.html` offline. Click the direction buttons or use the arrows/WASD. R takes tea, Z undoes. Every button previews the resulting stamina or explains why the action is blocked; illegal actions never spend turns. Stamina is distinct from turn count and parcel progress. Check reports the minimum remaining turns or whether the current position is trapped, without disclosing a route. Undo/reset recover from traps. Three separate session histories, no network, no audio or persistent storage. At narrow widths the map retains symbols and legend; a text map provides row/column and location.

## Verification

| Delivery | Stamina cap | Shortest route | Unique shortest? | No-budget spatial distance | Reachable states | Trapped reachable states |
|---|---:|---:|---|---:|---:|---:|
| First cup | 4 | 9 | yes | 7 | 52 | 14 |
| Across the hills | 5 | 16 | yes | 13 | 92 | 33 |
| Last delivery | 5 | 19 | yes | 13 | 228 | 62 |

The no-budget distances were measured with capacity 50 (large enough for the spatial routes). The Python reference independently constructs the full directed graph (including unreachable initial-state combinations), then reverse-searches from all delivery states to compute exact remaining distances and shortest route counts. JavaScript uses forward search for the check button. Model comparisons: 8,897; mock DOM assertions using actual bundled scripts: 849. The mock solves each delivery, checks previews, undo, reset and independent histories, keyboard dispatch and dead-end recovery. Actual desktop Chrome and touch/screen-reader playtests are pending, not inferred from the mock.

Rebuild: `python reference.py && python build.py && node test.js && node test-ui.js`. `find.py` documents the seeded search that produced these boards. The reference contains solutions, so avoid reading it if you want to play unaided.
