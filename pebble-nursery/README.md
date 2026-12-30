# The Pebble Nursery

A tiny fictional habitat toy for the three lantern-friend species Dewcap, Suncurl and Moonroot. Open `play.html` offline. Select a pebble, tend its water and light, and give two consecutive comfortable turns for each new form. All care actions preview their result; no real-time decay, death, storage, sound, or external assets. Inspect four fictional creature features at every stage using ordinary buttons without spending a turn. Each species has its own reversible turn history. "Can I still grow?" gives the exact remaining minimum without revealing a route.

The five actions change (water, light) by (+2,-1), (-1,+2), (+1,-2), (-2,+1), and (0,0), clamped to 0–4. Three stages each occupy a rectangle of preferred meter values, rotated among species. Staying inside the current rectangle for two consecutive action results advances that form. Leaving it clears only the current streak. The final form has no further transitions; Undo restores the preceding state. This is not a real biological model or pet-care advice.

## Reproduce
- `python oracle.py`: independent reverse multi-source graph traversal; 175 states per species including completed coordinates, 5 actions each; all modeled states can finish.
- `node test.js`: compare distances and transitions to Python, traverse each reachable state by simulated button clicks, check inspect-free turns, all action previews, focus on completion, Undo, reset, separate species and shortest completions. Writes sample SVGs of completed pets.
- `python build.py`: inline the dependency-free model and frontend into one HTML file.
- SVG contact sheet was rendered in Inkscape and inspected. Desktop Chrome acceptance of the exact offline page, real touch and assistive technology testing are pending.

Results: 73 reachable states per species; shortest 6, 8, 7 turns respectively, with 1, 18, 3 shortest sequences. The full modeled state graph can reach a completed form from any of its 525 states. Counts are for action sequences; distinct actions with the same result still count separately.
