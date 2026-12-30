# The Lamp Ledger

A silent, offline deduction game about toy metamerism. Open `play.html`. A hidden sample has six reflectance values, grouped into three pairs. Each pair sums to 3, so every sample has the same exact neutral-lamp reading (3,3,3). A probe doubles band 1 in its corresponding pair and ignores band 2; the other pairs keep their neutral reading. Each sample then has a characteristic *vector* of three probe readings. RGB swatches are illustrative, not realistic spectral rendering. This is not a pigment recipe, physical measurement or CIE colour model.

Choose a case, observe one of three lamps, and identify the only sample consistent with the collected numerical evidence. Verifying while multiple candidates remain rejects even a correct lucky guess. Text readings, compatible/removed candidates and spectrum pairs are accessible as labels as well as bars. Next sample cycles all case identities, reset preserves current identity, Undo reverses last measurement (or un-verifies a submitted answer). The optional notebook computes worst-case further observations over the compatible candidates; it cannot see the hidden identity.

| Case | Candidates | Optimal adaptive worst case | If first red / green / blue | Best fixed lamp count |
|---|---:|---:|---|---:|
| Ticket drawer |4|1|1 / no distinction / 2|1|
| Parcel cabinet |12|2|3 / 3 / 2|3|
| Museum vault |12|3|3 / 3 / 3|3|

The parcel cabinet is the interesting one: all fixed two-lamp sets leave some ambiguity, yet blue first partitions the cases so a second lamp can be chosen based on its result. Adaptive depth is a worst-case guarantee, not the minimum tests for a particular hidden sample. The included search script found the original candidate sets; order was permuted for display.

## Verification
- `python oracle.py` uses explicit candidate tuples and depth-budget feasibility, independent of the browser model's bitmask minimum recursion. All 8,208 subsets (including empty) agree on adaptive depth, fixed depth and first-lamp worst cases. Digest `9bc144248acd7710f2f4045e9480d7e8509d82b514a84559fd65df0a17cac87e`.
- `node test.js` checks each subset, all 28 hidden identities and all 16 ordered probe histories, response, repeat rejection, undo, verification and guaranteed strategies: 25,396 checks.
- `node test-ui.js` exercises mock DOM rendering, all 28 samples, both correct-but-unproven and contradicted labels, optimal observation strategy, undo/reset/next and focus restoration.
- `python build.py` reproducibly embeds local scripts into the standalone page. Live desktop Chrome is pending; mocked controls are not live screen or phone evidence.
