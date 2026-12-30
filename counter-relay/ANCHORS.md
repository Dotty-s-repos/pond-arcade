# The two anchors

For three trays of capacity **c >= 2** and exactly **2c ingredients**, the same inventory and the same two outer-bottom ingredients are necessary and sufficient for one arrangement to reach another. If an outer tray is empty, read its anchor from the top of the middle pass.

## Necessity

The only way to remove the last ingredient from an outer tray is to transfer it to the pass. But now the other two trays together contain all 2c ingredients, so both must be full. The empty outer can receive an ingredient only from the pass, and the full pass can move an ingredient only to that empty tray. The next legal move must return the same ingredient. The anchor never changes.

## Sufficiency

From any arrangement, empty the pass onto the outer trays. Their total spare space equals the pass's current number of ingredients, and each transfer is legal until both outer trays are full.

With the pass empty, the two outer anchors stay at the bottom. Every other ingredient can be freely permuted:

- To swap the two outer top ingredients, move both onto the pass (left first, then right), then move the pass's top back to the left and its next ingredient back to the right.
- To swap an adjacent pair of non-anchor ingredients within one tray, park any k ingredients lying above that pair in the pass. There can be at most c−3 of those. Let x be the exposed top, y the next ingredient, and r the other outer tray's top. Move r, x, y to the pass in that order; move y to the other tray's freed space, move x back to the original tray, move y via the pass to the original tray, and return r to the other tray. Finally unpark the k ingredients in reverse order. The pass never exceeds k+3 <= c ingredients. The result swaps only x and y.

These adjacent transpositions form a chain between all non-anchor positions (left bottom-to-top above anchor, then right top-to-bottom above anchor), hence generate every permutation of them. Duplicate ingredients only identify some permutations; they never obstruct the moves. Drain both states to an empty pass, permute the non-anchors, reverse the second drain. This gives a constructive route between all arrangements with matching anchors.

## Counting

There are (c+2 choose 2) possible tray-length triples: count the empty slots in each tray, which sum to c. For each such triple and fixed ordered anchors, the remaining 2c−2 ingredients can fill the remaining ordered slots in (2c−2)! / product(m_i!) ways, where m_i are remaining multiplicities. If one outer tray is empty, its anchor is at the top of the pass. Thus the component size is the product of these two terms.

## Checks

Run `python anchors.py` for an exhaustive independent census of 144, 7,200, 1,800 and 37,800 configurations. It checks that each legal edge preserves the anchors, that exactly one connected component corresponds to each possible ordered anchor pair and that the formula predicts its size. `python check-construction.py` also exercises every possible swap depth with capacity 2–12; `node check-custom.js` tests the custom HTML script in a mock DOM.

Open `custom.html` for a playable custom order editor. It rejects inventory mismatches or incompatible anchors before replacing a game; the shortest distance for compatible cards is separately computed by graph search. Recheck whenever input changes. Actual desktop browser testing remains pending. The original two-card `play.html` remains unchanged.
