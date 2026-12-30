# Stamped Once
A pocket-sized route puzzle about four postal stations and one-use departure tickets.

Open **play.html** locally in a browser. No server, network, sound, accounts, or extra dependencies are needed. Gold tickets are stamps, earned by *punching*, rather than simply visiting their stations. Punch all marked tickets and return to Lantern. A punch always spends the ticket, even when its destination is the same station. The delivery check gives the exact minimum remaining departures, without spoiling a route; it also detects a dead end. Undo restores the used ticket and prior station. Card changes keep independent progress in the current session.

Three cards have shortest routes of 5, 7 and 9 departures. The first two each have one shortest route; the third has 40 distinct shortest sequences. Longer deliveries also count. All 17,066 reachable states were enumerated; 4,529 are dead positions, which cannot reach a completed delivery; completed deliveries are not counted as dead. The last card's irreversible-looking trap can always be reversed with Undo.

## Reproduce
- `python generate.py`: deterministically create cards.json and the regenerable oracle.json (708 KiB, not distributed in the release).
- `python build.py`: inline the model, cards and UI into play.html.
- `node test.js`: compare the independent JavaScript ordered-used-list recursive planner with the Python mask-based breadth-first oracle; check all 16 ticket decisions in every reachable state and minimum remaining turns. DOM-mock tests exercise each optimum route, a trap on each card, Undo, reset, focus, invalid departures, separate card progress and delivery checks.

Desktop browser, touch and screen-reader acceptance pending an approved preview or publication. The DOM mock is not a live browser test.
