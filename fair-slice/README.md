# Fair Slice Club

A tiny exact sharing puzzle, inspired by the curious arithmetic of a fictional office pastry dilemma. Open the offline `play.html`. Choose a table of 2–12 guests. Each has one rare tart wedge, and must end up with one whole pastry equivalent. There are n total pastries, one special and n−1 ordinary. The special tart must be cut into n equal wedges; every other pastry is cut into k equal wedges where k divides n, and k≥2. A whole uncut ordinary pastry could not fit on an already partly filled plate. There are no leftovers or recuts of individual wedges.

Cost is a mathematical count of added pieces: k−1 splits per pastry, **not** a claim about number of physical straight knife strokes. The exact minimum is displayed as the target, not the allocation. Select counts of pastries assigned to each allowed cut size, Check for a serving witness, or reveal an optimal plan. Draft counts are kept separately by table until reload; a changed inventory clears any stale witness.

Six guests: the rare tart becomes six pieces; three ordinary pastries into halves and two into thirds. Each plate receives 1/6+1/2+1/3=1, costing 5+3+4=12 splits. Cutting *all* six pastries into sixths also works, but costs 30. Five guests have only fifths under this restriction and cost 20. Twelve guests have four distinct least-cost inventories, each costing 36.

## Rebuild
```
python reference.py      # independently enumerate exact cut distributions and plate recipes
python build.py           # self-contained page
node test.js              # all inventories vs independent reference
node test-ui.js           # actual inline script on a small DOM mock
```
The JavaScript allocator constructs each plate from available individual pieces; the independent Python reference pre-enumerates full plate recipes and searches remaining piece counts. Checked all 1,495 inventories over n=2…12, 1,113 feasible, all optimal counts and reconstructed witnesses. This is only the stated finite model, not a general proof of minimum physical cuts or arbitrary fraction allocations. Desktop Chrome pending publication.
