# Parked at the Gate

An abstract, independent study of incremental time-loop recordings. It was inspired by a playtest of a gate puzzle where a short recording was temporarily parked in a gate and a longer echo had already released the switch. This is **not** the original game's code, map, or exact simulation.

## Rules

Each actor has a fixed script of symbols, the position it occupies at each beat. A dot is neutral, `pA` holds plate A, and `gA` occupies gate A (likewise B and C). All scripts start neutral. There is no geometry, collision, key, or energy mechanic. Scripts start at their first symbol at beat zero. An editing state stores how many steps of each script have been recorded. Each actor stays on its last recorded symbol after its prefix ends. A candidate edit appends one known next step to one actor and replays all parked prefixes up to the longest recorded beat. It is rejected if any occupied gate has no corresponding held plate, with the earliest failure's beat, actor, and gate. All supplied full scripts are legal.

A **safe order** is an append-only interleaving of the fixed scripts which never violates this rule; it is not a search over alternative movement scripts. A dead end is a reachable, valid prefix with no safe append-only path to the final recording. Undo can recover from dead ends. The common-prefix rule (checking only time through the shortest recorded script) would pass all intermediate edits here, because the full scripts are legal, but would not guarantee the currently parked recordings can safely replay.

## Results

| Scenario | Total append orders | Safe orders | Minimum editor switches | Valid reachable prefixes | Append-only dead ends |
|---|---:|---:|---:|---:|---:|
| Single Sentry | 4 | 2 | 1 | 6 | 0 |
| Twin Signals | 1,716 | 115 | 3 | 33 | 6 |
| Braided Relay | 9,465,511,770 | 323,267,009 | 5 | 376 | 134 |

Counts are exact labeled interleavings; they are not empirical player odds. In Twin Signals, a valid prefix where the plate actor's whole six steps are recorded and the gate actor has only one step cannot be extended: entering gate A at beat 2 would leave that shorter actor parked there at beat 4 when the other leaves plate A. Park the plate actor on A first, move the gate actor fully past A, then extend the plate actor to B. The final script is identical; only the order of edits differs. The three-actor case has 134 reachable valid prefixes that cannot finish by appending alone. All are recoverable by undoing recorded steps, potentially more than one.

## Evidence

`python audit.py` computes exact forward counts and memoized backward continuation/switch-cost results. `node check.cjs` compares an independent JS forward-minimum-switch solver and reverse path-count solver with every Python fixture prefix: 793 states, 5,594 timeline frames and 1,720 explicitly enumerated complete edit orders for the small scenarios, 8,094 checks. BigInt preserves exact counts. Witness orders from both methods were replayed and checked. Rebuild the fixtures deterministically with `python audit.py`.

Next: make a playable offline timeline desk with Append/Undo per actor, a readable parked-tail replay, exact remaining completion count, and a diagnostic of the next rejected edit. Keep the model separate from the external game.
