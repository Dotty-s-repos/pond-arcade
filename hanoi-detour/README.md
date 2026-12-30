# The Ruler After the Wrong Turn
An independent, silent Tower of Hanoi route study. The binary ruler predicts the disc on the **canonical shortest route**, not the next best disc after arbitrary moves.

Try four discs. The goal is C. Move A → C first instead of A → B; the smallest disc then needs to move from C → B. With one move already taken, 15 remain: the route can now finish in 16 moves, not the original 15. The second actual move is disc 1, despite the canonical ruler's disc 2.

For state `s` with `n` discs, let `D(s,t)` be the shortest distance to putting them all on peg `t`. If the largest disc is already on `t`, remove it from the problem. Otherwise let `u` be the third peg. To move the largest disc directly to `t`, all smaller discs must be on `u`. That takes `D(s_without_largest,u)`, then one move, then a complete transfer of the smaller tower, giving:

```text
D(s,t) = D(s_without_largest,u) + 2^(n-1)
```

The direct route costs at most `2^n - 1` moves by induction. To see why an indirect route cannot improve it, suppose the largest disc first moves to the wrong peg. The smaller tower must then be stacked on the target peg. Before the largest disc can enter that target, the smaller tower must leave it and form another complete stack; after the largest enters, the smaller tower must return again. Those two full transfers plus at least two moves of the largest cost at least `2^n`. If the largest first moves directly to the target, its first arrival already requires the stated smaller-disc setup, and projecting the remainder onto the smaller discs gives the stated final transfer lower bound. If the largest starts on the goal, projection onto the smaller discs gives the lower bound, attained by keeping the largest still.

Every legal edge changes remaining distance by -1, 0 or +1. A neutral move adds one to the best possible final total; a move away adds two. A shortest move leaves that total unchanged.

Independent checks: Python BFS on all states for 1–9 discs and all three corner goals, JavaScript recurrence and legal-move enumeration. Among 29,523 states, each non-goal position has exactly one decreasing edge for each target. For any fixed goal there are 29,514 directed neutral edges, equal to the number of non-goal states. These are observations verified exhaustively for the tested sizes, not a separate general uniqueness proof.

Run:
```sh
python verify.py > oracle.json
node test.js
python build.py
node test-ui.js
```
Open `inspect.html` locally; no network, audio, storage, score, or dependencies. Use native controls. The canonical ruler is labelled as a reference, while legal moves are labelled by their actual distance change. Undo removes an actual turn. No desktop Chrome certification for this staged build.
