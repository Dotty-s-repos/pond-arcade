# Moving the biggest disc twice can be faster

The first inspector asks for the shortest route to one complete tower. This extension asks for the shortest route between any two configurations.

Let i be the largest disc whose start and target pegs differ. All larger discs may stay fixed; projecting any path onto smaller discs can only shorten it. A shortest path never revisits a peg with disc i: if it starts and ends a segment on the same peg, remove all moves of disc i in that segment. The remaining smaller-disc moves are still legal, since a larger disc is never an obstacle. This strictly shortens the path.

Thus disc i moves either directly from A to B or indirectly from A to C to B (rename pegs as appropriate). Let x and y be the positions of the smaller discs at the start and goal. D(x,C) is the shortest distance to a solid corner, as in the first study. There are exactly two candidate costs:

- One move of i: D(x,C) + 1 + D(y,C).
- Two moves of i: D(x,B) + 1 + (2^(i-1)-1) + 1 + D(y,A).

The second contains a complete smaller-tower transfer from B to A between the two largest-disc moves. Each bound is achievable by concatenating shortest corner transfers. The smaller cost is the exact graph distance. If the two full positions are equal, distance is zero.

Example: BBA → AAB (positions listed smallest to largest). Both small discs start on B, largest on A. Move the largest directly A→B, costs seven; A→C→B costs five. The two smaller discs only need one complete transfer in the latter. BA → AB ties at three moves, showing that arbitrary destinations need not have a unique shortest route.

Verified against independent breadth-first graph traversal, for 597,870 ordered pairs with 1–6 discs, including identical positions. The two-largest-move route strictly wins for 37,656 pairs, ties in 9,114; the one-move route wins for 550,008; 1,092 equal-position pairs require no moves. Both explicit route reconstructions checked for all pairs up to four discs and a deterministic sample through six: 26,805 paths, 697,189 legal moves. These are counts of ordered start/goal pairs, not probabilities from game play.

Open pairs.html. Change start/goal (up to nine discs), compare both candidates, and replay either one with native controls; each frame exposes textual peg stacks. No network, score, audio or persistent storage. Browser DOM mocked for staged verification; live desktop Chrome pending.

To reproduce:
```sh
python pairs-oracle.py
node test-pairs.js
python build-pairs.py
node test-pairs-ui.js
```
Generated pairs-N.bin are disposable independent BFS matrices, not release files.
