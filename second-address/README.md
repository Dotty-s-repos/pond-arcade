# The Second Address

A miniature logic-puzzle study about delivering one letter per desk when each individual address fragment points to at least two possible destinations.

**The catch:** with equal numbers of envelopes and desks, if the only clues are separate sets of candidate desks and each envelope has at least two candidates, there is no unique complete assignment. There might be no assignment at all. But if one perfect matching exists, designate its assigned desk for every envelope; for each envelope draw an arrow to the envelope that owns any other candidate desk. Every envelope has at least one outgoing arrow. In a finite directed graph, following arrows must eventually reach a directed cycle. Rotate the desks on this cycle, leaving every other assignment untouched. Every moved desk is allowed, and each desk still receives exactly one envelope. This constructs a second matching.

More generally, given any perfect matching, a directed cycle of these alternate edges exists exactly when another matching exists: any other matching permutes the same desks, and some nontrivial permutation cycle gives a cycle of alternate edges. A unique matching therefore has some envelope with just one possible desk, and recursively peeling that envelope/desk must finish. Conversely, if peeling all forced singleton rows finishes, the matching is unique. Getting stuck by itself does **not** distinguish multiple solutions from impossible cases.

## Exact census

| Size | Candidate matrices | Unique | Every row has 2+ candidates | Of those, no matching | Of those, unique |
|---|---:|---:|---:|---:|---:|
| 1 | 2 | 1 | 0 | 0 | 0 |
| 2 | 16 | 6 | 1 | 0 | 0 |
| 3 | 512 | 150 | 64 | 3 | 0 |
| 4 | 65,536 | 13,032 | 14,641 | 1,114 | 0 |

Counts include empty candidate rows and count labeled binary matrices, not unlabeled isomorphism classes or human puzzle difficulty.

## Make the clues interact

Three original challenges preserve multiple local candidates yet add **relational** clues:
- Four-way Loop: two global arrangements before one comparison.
- Three Pairs: eight before three relations; each relation removed leaves two.
- Five Desks: thirteen before three relations; omitting any one leaves 2, 4, or 4 arrangements.

All have exactly one full matching after the added clues. A parity comparison is invariant under switching between zero-based engine desk indexes and human-visible desk numbers 1–n. The exact clue cards and solution data are in cards.json; don't pre-fill the answers in a future play desk.

Run `python audit.py` and `node check.cjs`. The Python enumerator counts perfect matchings via every desk permutation independent of the JS DFS. JS checks every graph size 1–4, singleton-peel classification, and every perfect matching's alternating-cycle witness: 66,066 matrices, 13,189 unique; 14,706 every-row-ambiguous matrices, zero unique; 85,508 verified alternate-matching witnesses, 880,556 assertions. All card clue subsets were compared separately. This is terminal model verification only. Next make a small offline desk that lets players assign desks, reveal relational clues, and optionally watch an alternating cycle flip.
