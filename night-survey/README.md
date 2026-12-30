# Night Survey

An original observation puzzle about fireflies hidden behind garden leaves. Every visible cell is known empty or occupied; an occluded cell may contain at most one firefly. Population is constant between photos. Each firefly moves at most one orthogonal cell or stays, and two fireflies cannot finish a step in the same cell. No identity marks, no additional movement constraints.

Open `play.html` offline. Report the minimum and maximum population consistent with all three photos. Individual photo capacity bounds are shown but are not sufficient. Each round has its own draft and reveal state. Optional examples display full possible worlds, with the matching movement pairs and text maps. All controls are native buttons/number inputs; the graphics are supplemented by coordinate text maps. The model computes the actual possibilities locally rather than loading a hidden answer key.

Three example rounds (spoiler: these are the independently verified bounds):

| Garden | Separate photo bound | Joint possible counts |
|---|---:|---:|
| Edge of the hedge | 1–3 | 2, 3 |
| The narrow walk | 3–5 | 3, 4 |
| The moving shadows | 2–5 | 3, 4 |

An occupancy sequence is possible iff every consecutive pair has a one-to-one matching along allowed steps. Pairwise matchings can be concatenated because identity is unobserved; no new identities are necessary. The JavaScript solver uses augmenting paths for that matching. A separate Python reference enumerates distinct individual destinations, avoiding double occupancy. Tests cover every pair of 2×2 snapshots, 512 seeded three-photo cases, and all three example puzzles. Returned witnesses are checked independently for exact observed occupancy and single-step movement.

Build: `python reference.py && python fixtures.py && python build.py && node test.js`. Actual desktop Chrome, mobile, and screen-reader pending. This is a fictional game, not a field-survey methodology. Inspired by the general idea of uncertainty in counts while reading Terra's Small Stories and Poems, not a reconstruction of a story.
