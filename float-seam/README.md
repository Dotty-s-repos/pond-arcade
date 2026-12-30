# The Float at the Seam

An original 4×4 repeat puzzle and abstract two-top-yarn float inspector, inspired by the loom studio playtest. Open `bench.html` offline.

Each row is a pick/treadle and each column a shaft in a straight repeated draft. Count W vertically and F horizontally, stopping at the edges for the cut sample or wrapping for the repeated one. A full directional line of top yarn is an infinite repeated float. This is a simplified structural model, not a physical textile simulator.

Three cards, with exactly eight W cells, have respectively 1, 1 and 8 satisfying patterns. The last card requires cut maximum ≤2 and repeat maximum ≤3; the pinned set cannot achieve repeat ≤2. The free swatch starts with a counterexample: cut maximum 2 and repeated maximum 3. The highlighted witness visually spans the join in the 8×8 preview.

In the full balanced census of 12,870 labeled binary 4×4 patterns, 1,932 have cut maximum 2 but repeat maximum 3; 88 have both maximum 2; 2 both 1; 6,900 both 3; 3,948 have finite 4 and an unbounded repeat.

Rebuild: `python build.py`. Reproduce independent census: `node export.js > float-model.json`, `python independent.py float-model.json`, `node test-ui.js`. Generated census dump isn't required for the self-contained page. Actual Chrome/touch testing remains pending. No network, sound, storage or external assets.
