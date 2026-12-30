# Frog Courier

A small programming puzzle about delivering pond mail. Turn the frog left or right, hop forward, collect all the stamps, then finish at the postbox. The same path can be expressed with different-length programs.

## Language

- `F` — hop one square in the direction the frog faces.
- `L` and `R` — turn 90° without moving.
- `2{FL}` — repeat a block twice (repeat counts 2–9; nesting allowed).
- Spaces, tabs and line breaks are ignored. Commands are case-sensitive.
- Maximum six nested repeat levels, 256 expanded actions, 2,048 source characters. Empty repeat blocks are invalid; empty program is a valid zero-action run.
- All stamps are collected automatically when entered. Start facing east. A blocked hop stops the run at the previous valid position; no implicit retry. Reaching the postbox before collecting every stamp isn't a win. The program must end at the postbox with every stamp collected (the finish is not an automatic halt).

The parser returns a zero-based character offset for syntax failures and each expanded action, so a future editor can point back to the repeated instruction. Simulation is pure and deterministic, and every run starts from the same initial state. The engine has no eval, external requests, file operations or hidden game state.

## Two different scores

Expanded actions measure how far the frog travels **including turns**. Source blocks count each command and each repeat node once, not braces or spaces. A program can be shorter to read without moving the frog any faster.

| Board | Fewest expanded actions | Number of shortest flat routes |
|---|---:|---:|
| First Delivery | 7 | 1 |
| Stair Post | 15 | 1 |
| Round the Pond | 23 | 2 |

The independent Python breadth-first search checks shortest action paths using position, facing and the collected-stamp mask; it counts all shortest flat strings, not all equivalent repeat expressions. The JS compressor minimizes AST node cost for a **fixed flat route** subject to the nesting cap, by considering root splits and repeated blocks. It is not a proof of globally smallest source program across all legal routes. For Stair Post, the shortest 15-action route compresses to 8 AST nodes. The fixture sample programs are spoilers.

## Run the checks

```
python oracle.py
node check.cjs
```

The independently computed transition fixture covers all 3,440 legal position/facing/mask combinations (including unreachable masks), 10,320 action transitions and all reachable states for the three maps. Deterministic random nested programs test expansion, source positions, caps and source-block count (4,532 valid, 468 rejected for expansion length). A separate grammar enumerator confirms minimal fixed-route compression over all 3,280 strings of length 0–7. These are terminal engine checks, not desktop browser, phone or screen-reader tests.

Next: make the offline program editor and replay, with separate Run/Step/Reset, a textual map and accessible state, without auto-filling the sample solutions.
