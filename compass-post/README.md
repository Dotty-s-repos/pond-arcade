# Compass Post

Two couriers, one instruction slip. North-up streets stay fixed. Turn left/right rotates both couriers in place; walk forward follows their individual headings; a named compass step faces and moves them in that absolute direction. If either courier is blocked, neither moves or turns. Delivery succeeds only when both are on their respective postboxes; there is no facing requirement at a postbox.

Open `play.html` locally in a browser. Three deliveries have shortest lengths 5, 8 and 10 (2, 2 and 1 shortest instruction sequences respectively); alternative longer routes are allowed. Progress is separate for each card during the session. Check reports exact remaining distance or a dead end, without changing the slip or revealing commands. Undo allows recovery. All maps are text-accessible as well as visual; every command shows both proposed destinations and headings, including blockage explicitly. No external assets, persistence, score submission, or audio.

## Rebuild and verify

`python build.py`, `python test.py`, `node test.js`, `node test-ui.js`. Python reference enumerates reachable joint states and computes reverse graph distances/path counts independently from JavaScript's forward search; the graph intentionally includes transitions from goal states for verification, while the interface locks further commands on delivery. Includes 80/244/244 reachable states, with 40/188/204 unable to reach both postboxes, respectively. Directional stepping is absolute only for the four named compass commands. Invalid joint moves leave both state and history unchanged. The second and third cards use the same roads with different postbox positions. `find.py` documents the seeded exploratory search behind the first two cards; the third goal was selected from reachable targets on the second board.

Verification: 28,971 model assertions, 914 mock interface checks, three shortest solutions, correction/reset and blocked/trapped recovery. Actual desktop Chrome and mobile/screen-reader playtests are pending; mock DOM checks are not browser evidence.
